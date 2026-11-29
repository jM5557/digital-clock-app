import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Drawer from '@mui/material/Drawer';
import Fade from '@mui/material/Fade';
import Snackbar from '@mui/material/Snackbar';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Switch from '@mui/material/Switch';
import useMediaQuery from '@mui/material/useMediaQuery';
import GridViewRounded from '@mui/icons-material/GridViewRounded';
import TuneRounded from '@mui/icons-material/TuneRounded';
import FullscreenRounded from '@mui/icons-material/FullscreenRounded';
import FullscreenExitRounded from '@mui/icons-material/FullscreenExitRounded';
import MoreVertRounded from '@mui/icons-material/MoreVertRounded';
import ChevronLeftRounded from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import LightModeRounded from '@mui/icons-material/LightModeRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import WatchfaceView from './components/WatchfaceView';
import SettingsPanel from './components/SettingsPanel';
import Gallery from './components/Gallery';
import NewWatchfaceDialog from './components/NewWatchfaceDialog';
import { exportDocument, parseImport, useWatchfaceStore } from './lib/store';
import { downloadJson, pickJsonFile, safeFilename } from './lib/files';
import { cityName, offsetLabel, useNow } from './lib/time';

const DRAWER_W = 400;
const SHEET_VH = 62;
const IDLE_MS = 3500;

const glass = {
  bgcolor: 'rgba(12,15,20,0.42)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#fff',
  '&:hover': { bgcolor: 'rgba(12,15,20,0.62)' },
};

function GlassButton({ title, onClick, children, ...rest }) {
  return (
    <Tooltip title={title}>
      <IconButton onClick={onClick} aria-label={title} sx={glass} {...rest}>
        {children}
      </IconButton>
    </Tooltip>
  );
}

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    const on = () => setVp(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

function useFullscreen() {
  const supported = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  const [active, setActive] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const on = () => setActive(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const toggle = useCallback(() => {
    if (!supported) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, [supported]);
  return { supported, active, toggle };
}

function useWakeLock(enabled) {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  useEffect(() => {
    if (!enabled || !supported) return;
    let lock;
    let cancelled = false;
    const acquire = async () => {
      try {
        if (document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen');
        if (cancelled) lock?.release();
      } catch {
        /* denied or unavailable */
      }
    };
    acquire();
    const onVis = () => document.visibilityState === 'visible' && acquire();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      lock?.release().catch(() => {});
    };
  }, [enabled, supported]);
  return supported;
}

export default function App() {
  const store = useWatchfaceStore();
  const { faces, active, prefs } = store;
  const now = useNow();
  const vp = useViewport();
  const desktop = useMediaQuery('(min-width: 900px)');
  const fullscreen = useFullscreen();
  const wakeSupported = useWakeLock(prefs.keepAwake);

  const [view, setView] = useState('clock'); // 'clock' | 'gallery'
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [moreEl, setMoreEl] = useState(null);
  const [toast, setToast] = useState(null); // { message, undo? }
  const [controls, setControls] = useState(true);
  const [pokeId, setPokeId] = useState(0);
  const pointer = useRef(null);

  const index = faces.findIndex((f) => f.id === active.id);
  const busy = settingsOpen || view !== 'clock' || newOpen || !!moreEl;

  const poke = useCallback(() => {
    setControls(true);
    setPokeId((n) => n + 1);
  }, []);

  // Auto-hide controls after a short idle period.
  useEffect(() => {
    if (!controls || busy || !prefs.autoHideControls) return;
    const t = setTimeout(() => setControls(false), IDLE_MS);
    return () => clearTimeout(t);
  }, [controls, busy, pokeId, prefs.autoHideControls]);

  useEffect(() => {
    document.title = `${active.name} · Watchface`;
  }, [active.name]);

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      if (view !== 'clock' || newOpen) return;
      if (e.key === 'ArrowRight' && !settingsOpen) store.step(1);
      else if (e.key === 'ArrowLeft' && !settingsOpen) store.step(-1);
      else if (e.key === 'f' || e.key === 'F') fullscreen.toggle();
      else if ((e.key === 'c' || e.key === 'C') && !settingsOpen) setSettingsOpen(true);
      else if (e.key === 'g' || e.key === 'G') setView('gallery');
      else return;
      poke();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, newOpen, settingsOpen, store, fullscreen, poke]);

  // Swipe between watchfaces; tap toggles controls on touch.
  const onPointerDown = (e) => {
    pointer.current = { x: e.clientX, y: e.clientY, type: e.pointerType };
  };
  const onPointerUp = (e) => {
    const p = pointer.current;
    pointer.current = null;
    if (!p || settingsOpen) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && faces.length > 1) {
      store.step(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      if (p.type === 'mouse') poke();
      else if (controls) setControls(false);
      else poke();
    }
  };
  const lastMove = useRef(0);
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = performance.now();
    if (t - lastMove.current > 250) {
      lastMove.current = t;
      poke();
    }
  };

  const remove = (id) => {
    const face = faces.find((f) => f.id === id);
    const undo = store.removeFace(id);
    setToast({ message: `“${face?.name ?? 'Watchface'}” deleted`, undo });
    if (id === active.id) setSettingsOpen(false);
  };

  const reset = (id) => {
    const prev = faces.find((f) => f.id === id);
    store.resetFace(id);
    setToast({ message: 'Style reset to defaults', undo: () => store.updateFace(id, prev) });
  };

  const exportFaces = (ids) => {
    const list = faces.filter((f) => ids.includes(f.id));
    if (!list.length) return;
    const name = list.length === 1 ? safeFilename(list[0].name) : 'watchfaces';
    try {
      downloadJson(`${name}.watchface.json`, exportDocument(list));
      setToast({ message: list.length === 1 ? `Exported “${list[0].name}”` : `Exported ${list.length} watchfaces` });
    } catch {
      setToast({ message: 'Export failed in this browser' });
    }
  };

  const importFromFile = async () => {
    try {
      const text = await pickJsonFile();
      if (text == null) return;
      const imported = parseImport(text);
      store.importFaces(imported);
      setToast({
        message: imported.length === 1 ? `Imported “${imported[0].name}”` : `Imported ${imported.length} watchfaces`,
      });
    } catch (e) {
      setToast({ message: e?.message || 'Could not import that file' });
    }
  };

  const duplicate = (id) => {
    store.duplicateFace(id);
    setToast({ message: 'Watchface duplicated — now editing the copy' });
  };

  const create = ({ timeZone, name, copyStyle }) => {
    // eslint-disable-next-line no-unused-vars
    const { id, ...style } = active;
    store.addFace(copyStyle ? { ...style, name, timeZone } : { name, timeZone });
    setNewOpen(false);
    setView('clock');
    poke();
  };

  // Stage geometry: while customizing, the watchface stays visible as a live preview.
  const previewDesktop = settingsOpen && desktop;
  const previewMobile = settingsOpen && !desktop;
  const scale = previewDesktop ? Math.max(0.3, (vp.w - DRAWER_W - 48) / vp.w) : 1;
  const aspect = Math.min(2.4, Math.max(0.45, vp.w / vp.h));

  return (
    <Box sx={{ position: 'fixed', inset: 0, bgcolor: '#000', overflow: 'hidden' }}>
      {/* Stage */}
      <Box
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerMove={onPointerMove}
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100vw',
          height: previewMobile ? `${100 - SHEET_VH}dvh` : '100dvh',
          transform: previewDesktop ? `translateX(24px) scale(${scale})` : 'none',
          transformOrigin: 'left center',
          borderRadius: previewDesktop ? `${16 / scale}px` : 0,
          overflow: 'hidden',
          boxShadow: previewDesktop ? '0 30px 80px rgba(0,0,0,.6)' : 'none',
          transition: 'transform .35s cubic-bezier(.2,.8,.2,1), height .35s cubic-bezier(.2,.8,.2,1), border-radius .35s',
          cursor: !controls && !busy ? 'none' : 'default',
          touchAction: 'pan-y',
        }}
      >
        <WatchfaceView
          key={active.id}
          face={active}
          now={now}
          sx={{ position: 'absolute', inset: 0, animation: 'wf-fade .45s ease' }}
        />
      </Box>

      {/* Top controls */}
      <Fade in={controls && !settingsOpen && view === 'clock'}>
        <Stack
          direction="row"
         
          spacing={1}
          sx={{ alignItems: 'flex-start',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            px: { xs: 1.5, sm: 2.5 },
            pt: 'max(12px, env(safe-area-inset-top))',
            pb: 6,
            background: 'linear-gradient(rgba(0,0,0,.45), transparent)',
            pointerEvents: 'none',
            '& > *': { pointerEvents: 'auto' },
            zIndex: 2,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0, pt: 0.25, pointerEvents: 'none !important', textShadow: '0 1px 8px rgba(0,0,0,.5)' }}>
            <Typography variant="subtitle1" noWrap sx={{ color: '#fff', lineHeight: 1.3 }}>
              {active.name}
            </Typography>
            <Typography variant="caption" noWrap component="div" sx={{ color: 'rgba(255,255,255,.7)' }}>
              {cityName(active.timeZone)} · {offsetLabel(active.timeZone, now)}
              {faces.length > 1 && ` · ${index + 1} of ${faces.length}`}
            </Typography>
          </Box>
          <GlassButton title="Watchfaces (G)" onClick={() => setView('gallery')}>
            <GridViewRounded />
          </GlassButton>
          <GlassButton title="Customize (C)" onClick={() => setSettingsOpen(true)}>
            <TuneRounded />
          </GlassButton>
          {fullscreen.supported && (
            <GlassButton title={fullscreen.active ? 'Exit full screen (F)' : 'Full screen (F)'} onClick={fullscreen.toggle}>
              {fullscreen.active ? <FullscreenExitRounded /> : <FullscreenRounded />}
            </GlassButton>
          )}
          <GlassButton title="More" onClick={(e) => setMoreEl(e.currentTarget)}>
            <MoreVertRounded />
          </GlassButton>
        </Stack>
      </Fade>

      {/* Pager */}
      <Fade in={controls && !settingsOpen && view === 'clock' && faces.length > 1}>
        <Stack
          direction="row"
         
          spacing={0.5}
          sx={{ alignItems: 'center',
            ...glass,
            '&:hover': {},
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            bottom: 'max(20px, env(safe-area-inset-bottom))',
            borderRadius: 999,
            px: 0.5,
            py: 0.5,
            zIndex: 2,
          }}
        >
          <IconButton size="small" onClick={() => (store.step(-1), poke())} aria-label="Previous watchface" sx={{ color: '#fff' }}>
            <ChevronLeftRounded />
          </IconButton>
          <Stack direction="row" spacing={0.25} sx={{ px: 0.5 }}>
            {faces.map((f, i) => (
              <Tooltip key={f.id} title={f.name}>
                <Box
                  component="button"
                  onClick={() => (store.setActive(f.id), poke())}
                  aria-label={`Show ${f.name}`}
                  aria-current={i === index}
                  sx={{
                    all: 'unset',
                    cursor: 'pointer',
                    p: '6px',
                    display: 'grid',
                    placeItems: 'center',
                    '&::after': {
                      content: '""',
                      width: i === index ? 18 : 7,
                      height: 7,
                      borderRadius: 4,
                      bgcolor: i === index ? 'primary.main' : 'rgba(255,255,255,.45)',
                      transition: 'all .25s',
                    },
                    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', borderRadius: 2 },
                  }}
                />
              </Tooltip>
            ))}
          </Stack>
          <IconButton size="small" onClick={() => (store.step(1), poke())} aria-label="Next watchface" sx={{ color: '#fff' }}>
            <ChevronRightRounded />
          </IconButton>
        </Stack>
      </Fade>

      {/* More menu */}
      <Menu
        anchorEl={moreEl}
        open={!!moreEl}
        onClose={() => setMoreEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => store.setPrefs({ keepAwake: !prefs.keepAwake })} disabled={!wakeSupported}>
          <ListItemIcon>
            <LightModeRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Keep screen awake" secondary={wakeSupported ? null : 'Not supported in this browser'} />
          <Switch edge="end" size="small" checked={prefs.keepAwake && wakeSupported} tabIndex={-1} sx={{ ml: 2 }} />
        </MenuItem>
        <MenuItem onClick={() => store.setPrefs({ autoHideControls: !prefs.autoHideControls })}>
          <ListItemIcon>
            <VisibilityOffRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Auto-hide controls" />
          <Switch edge="end" size="small" checked={prefs.autoHideControls} tabIndex={-1} sx={{ ml: 2 }} />
        </MenuItem>
      </Menu>

      {/* Customize */}
      <Drawer
        anchor={desktop ? 'right' : 'bottom'}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        slotProps={{
          backdrop: { invisible: true },
          paper: {
            sx: desktop
              ? { width: DRAWER_W, borderLeft: 1, borderColor: 'divider' }
              : {
                  height: `${SHEET_VH}dvh`,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  pb: 'env(safe-area-inset-bottom)',
                  '&::before': {
                    content: '""',
                    display: 'block',
                    width: 36,
                    height: 4,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,.2)',
                    mx: 'auto',
                    mt: 1,
                  },
                },
          },
        }}
      >
        <SettingsPanel
          face={active}
          now={now}
          onChange={store.updateFace}
          onClose={() => setSettingsOpen(false)}
          onDuplicate={duplicate}
          onExport={exportFaces}
          onReset={reset}
          onDelete={remove}
          canDelete={faces.length > 1}
        />
      </Drawer>

      {/* Collection */}
      <Fade in={view === 'gallery'} mountOnEnter unmountOnExit>
        <Box sx={{ position: 'absolute', inset: 0, zIndex: 1200 }}>
          <Gallery
            store={store}
            now={now}
            aspect={aspect}
            onClose={() => (setView('clock'), poke())}
            onOpen={(id) => (store.setActive(id), setView('clock'), poke())}
            onCustomize={(id) => (store.setActive(id), setView('clock'), setSettingsOpen(true))}
            onNew={() => setNewOpen(true)}
            onDelete={remove}
            onExport={exportFaces}
            onImport={importFromFile}
          />
        </Box>
      </Fade>

      <NewWatchfaceDialog open={newOpen} onClose={() => setNewOpen(false)} onCreate={create} />

      <Snackbar
        open={!!toast}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== 'clickaway' && setToast(null)}
        message={toast?.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ zIndex: 1500 }}
        action={
          toast?.undo && (
            <Button color="primary" size="small" onClick={() => (toast.undo(), setToast(null))}>
              Undo
            </Button>
          )
        }
      />
    </Box>
  );
}
