import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BACKGROUNDS, DEFAULT_FACE, DEFAULT_PREFS, FONTS } from './constants';
import { LOCAL_TZ, cityName } from './time';

const KEY = 'watchfaces.v2';
const LEGACY_KEY = 'clockSettings';

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const createFace = (overrides = {}) => ({ ...DEFAULT_FACE, ...overrides, id: uid() });

/** Keep only known keys with valid values, so bad or old data can't break rendering. */
function sanitizeFace(f) {
  const face = { ...DEFAULT_FACE, ...f, id: f?.id || uid() };
  if (!FONTS.some((x) => x.id === face.font)) face.font = DEFAULT_FACE.font;
  if (!BACKGROUNDS.some((x) => x.id === face.background)) face.background = DEFAULT_FACE.background;
  for (const k of ['timeSize', 'dateSize', 'overlay', 'timeWeight']) {
    if (!Number.isFinite(face[k])) face[k] = DEFAULT_FACE[k];
  }
  return face;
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
      const faces = Array.isArray(s.faces) && s.faces.length ? s.faces.map(sanitizeFace) : null;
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
    duplicateFace,
    removeFace,
    moveFace,
    resetFace,
    setActive,
    step,
    setPrefs,
  };
}
