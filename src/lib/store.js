import { format } from 'date-fns';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BACKGROUNDS, DATE_FORMATS, DEFAULT_FACE, DEFAULT_PREFS, FONTS, SIZE_LIMITS } from './constants';
import { LOCAL_TZ, cityName } from './time';

const KEY = 'watchfaces.v2';
const LEGACY_KEY = 'clockSettings';

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const createFace = (overrides = {}) => ({ ...DEFAULT_FACE, ...overrides, id: uid() });

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function validZone(tz) {
  if (tz === 'local') return true;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Build a clean watchface from untrusted data (storage or an imported file):
 * only known keys, each with the right type and a sensible range.
 */
export function sanitizeFace(f, { newId = false } = {}) {
  const src = f && typeof f === 'object' ? f : {};
  const face = { ...DEFAULT_FACE };
  for (const k of Object.keys(DEFAULT_FACE)) {
    if (typeof src[k] === typeof DEFAULT_FACE[k]) face[k] = src[k];
  }
  face.id = !newId && typeof src.id === 'string' && src.id ? src.id : uid();
  // Faces saved before this option existed keep their look: 24-hour padded, 12-hour not.
  if (typeof src.leadingZero !== 'boolean') face.leadingZero = face.hour24;
  face.name = face.name.trim().slice(0, 40) || 'Untitled';
  if (!validZone(face.timeZone)) face.timeZone = 'local';
  if (!FONTS.some((x) => x.id === face.font)) face.font = DEFAULT_FACE.font;
  if (!BACKGROUNDS.some((x) => x.id === face.background)) face.background = DEFAULT_FACE.background;
  if (!DATE_FORMATS.some((x) => x.value === face.dateFormat)) {
    // Allow custom patterns (e.g. from the original app) as long as date-fns can render them.
    try {
      if (face.dateFormat.length > 60) throw new Error();
      format(new Date(), face.dateFormat);
    } catch {
      face.dateFormat = DEFAULT_FACE.dateFormat;
    }
  }
  if (!HEX.test(face.color)) face.color = DEFAULT_FACE.color;
  const num = (k, lo, hi) => {
    face[k] = Number.isFinite(face[k]) ? clamp(face[k], lo, hi) : DEFAULT_FACE[k];
  };
  num('timeSize', 0.2, SIZE_LIMITS.time.hardMax);
  num('dateSize', 0.2, SIZE_LIMITS.date.hardMax);
  num('overlay', 0, 90);
  num('timeWeight', 100, 900);
  return face;
}

const FILE_TYPE = 'watchface';
const FILE_VERSION = 2;

/** JSON document for one or more watchfaces (ids are left out). */
export function exportDocument(faces) {
  const strip = ({ id, ...rest }) => rest; // eslint-disable-line no-unused-vars
  return {
    type: FILE_TYPE,
    version: FILE_VERSION,
    exportedAt: new Date().toISOString(),
    watchfaces: faces.map(strip),
  };
}

/** Accepts our export format, a bare watchface object, or an array of them. */
export function parseImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  let list;
  if (Array.isArray(data)) list = data;
  else if (data && Array.isArray(data.watchfaces)) list = data.watchfaces;
  else if (data && data.watchface && typeof data.watchface === 'object') list = [data.watchface];
  else if (data && typeof data === 'object' && ('timeSize' in data || 'timeZone' in data || 'font' in data)) list = [data];
  else throw new Error("No watchfaces found in that file.");
  const faces = list.filter((f) => f && typeof f === 'object').slice(0, 100).map((f) => sanitizeFace(f, { newId: true }));
  if (!faces.length) throw new Error('No watchfaces found in that file.');
  return faces;
}

/** Import settings from the original single-clock app (v1), minus uploaded images. */
function migrateLegacy() {
  let raw;
  try {
    raw = localStorage.getItem(LEGACY_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    const fontMap = { inter: 'inter', roboto: 'roboto', 'open-sans': 'open-sans', lato: 'lato', montserrat: 'montserrat', 'elms sans': 'elms-sans' };
    const sizeMap = { sm: 11, md: 14, lg: 16, xl: 19 };
    const bg = String(s.bg ?? '');
    const background = bg.includes('bg1') ? 'starfield' : bg.includes('bg2') ? 'nebula' : bg.includes('bg3') ? 'galaxy' : 'midnight';
    return sanitizeFace({
      name: 'My clock',
      hour24: s.is24Hour ?? true,
      font: fontMap[s.font] ?? 'inter',
      timeSize: sizeMap[s.fontSize] ?? DEFAULT_FACE.timeSize,
      overlay: s.overlayOpacity ?? 25,
      dateFormat: (s.dateFormat || DEFAULT_FACE.dateFormat).replace("'W'ww", "'W'II"),
      color: '#00FFAA',
      background,
    });
  } catch {
    return null;
  } finally {
    // The old key may hold a multi-megabyte data-URL image; free that space.
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* ignore */
    }
  }
}

function initialState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const faces = Array.isArray(s.faces) && s.faces.length ? s.faces.map((f) => sanitizeFace(f)) : null;
      if (faces) {
        return {
          faces,
          activeId: faces.some((f) => f.id === s.activeId) ? s.activeId : faces[0].id,
          prefs: { ...DEFAULT_PREFS, ...s.prefs },
        };
      }
    }
  } catch {
    /* fall through to defaults */
  }
  const legacy = migrateLegacy();
  const first = legacy ?? createFace({ name: cityName(LOCAL_TZ) });
  return { faces: [first], activeId: first.id, prefs: { ...DEFAULT_PREFS } };
}

export function useWatchfaceStore() {
  const [state, setState] = useState(initialState);
  const saveTimer = useRef();

  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ version: 2, ...state }));
      } catch (e) {
        console.warn('Could not save watchfaces', e);
      }
    }, 150);
    return () => clearTimeout(saveTimer.current);
  }, [state]);

  const updateFace = useCallback((id, patch) => {
    setState((s) => ({ ...s, faces: s.faces.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));
  }, []);

  const addFace = useCallback((overrides) => {
    const face = createFace(overrides);
    setState((s) => ({ ...s, faces: [...s.faces, face], activeId: face.id }));
    return face;
  }, []);

  /** Adds already-sanitized faces and shows the first one. */
  const importFaces = useCallback((list) => {
    if (!list.length) return;
    setState((s) => ({ ...s, faces: [...s.faces, ...list], activeId: list[0].id }));
  }, []);

  const duplicateFace = useCallback((id) => {
    let copy;
    setState((s) => {
      const i = s.faces.findIndex((f) => f.id === id);
      if (i < 0) return s;
      copy = { ...s.faces[i], id: uid(), name: `${s.faces[i].name} copy` };
      const faces = [...s.faces];
      faces.splice(i + 1, 0, copy);
      return { ...s, faces, activeId: copy.id };
    });
    return copy;
  }, []);

  /** Returns a function that undoes the removal. */
  const removeFace = useCallback((id) => {
    let snapshot;
    setState((s) => {
      snapshot = s;
      const i = s.faces.findIndex((f) => f.id === id);
      if (i < 0) return s;
      let faces = s.faces.filter((f) => f.id !== id);
      if (!faces.length) faces = [createFace({ name: cityName(LOCAL_TZ) })];
      const activeId = s.activeId === id ? faces[Math.min(i, faces.length - 1)].id : s.activeId;
      return { ...s, faces, activeId };
    });
    return () => snapshot && setState(snapshot);
  }, []);

  const moveFace = useCallback((id, delta) => {
    setState((s) => {
      const i = s.faces.findIndex((f) => f.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= s.faces.length) return s;
      const faces = [...s.faces];
      [faces[i], faces[j]] = [faces[j], faces[i]];
      return { ...s, faces };
    });
  }, []);

  const resetFace = useCallback((id) => {
    setState((s) => ({
      ...s,
      faces: s.faces.map((f) => (f.id === id ? { ...DEFAULT_FACE, id, name: f.name, timeZone: f.timeZone } : f)),
    }));
  }, []);

  const setActive = useCallback((id) => setState((s) => ({ ...s, activeId: id })), []);

  const step = useCallback((delta) => {
    setState((s) => {
      const i = s.faces.findIndex((f) => f.id === s.activeId);
      const n = s.faces.length;
      return { ...s, activeId: s.faces[(i + delta + n) % n].id };
    });
  }, []);

  const setPrefs = useCallback((patch) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })), []);

  const active = useMemo(
    () => state.faces.find((f) => f.id === state.activeId) ?? state.faces[0],
    [state.faces, state.activeId],
  );

  return {
    ...state,
    active,
    updateFace,
    addFace,
    importFaces,
    duplicateFace,
    removeFace,
    moveFace,
    resetFace,
    setActive,
    step,
    setPrefs,
  };
}
