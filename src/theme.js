import { createTheme, alpha } from '@mui/material/styles';

const primary = '#5CE1C0';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: primary, contrastText: '#062019' },
    secondary: { main: '#9FB4FF' },
    error: { main: '#FF8A80' },
    background: { default: '#0B0E13', paper: '#141922' },
    divider: 'rgba(255,255,255,0.08)',
    text: { primary: '#EEF2F6', secondary: 'rgba(238,242,246,0.64)' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "'Inter Variable', system-ui, -apple-system, 'Segoe UI', sans-serif",
    h6: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, letterSpacing: '0.01em' },
    overline: { fontWeight: 600, letterSpacing: '0.1em', fontSize: '0.7rem' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        'html, body, #root': { height: '100%', backgroundColor: '#000' },
        body: { overscrollBehavior: 'none', WebkitTapHighlightColor: 'transparent' },
        '::selection': { background: alpha(primary, 0.35) },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 18 } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          '&.Mui-selected': { backgroundColor: alpha(primary, 0.16), color: primary },
        },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true, enterDelay: 400 },
      styleOverrides: { tooltip: { fontSize: '0.75rem', fontWeight: 500, backgroundColor: '#2A313C' }, arrow: { color: '#2A313C' } },
    },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 48 } } },
    MuiMenu: { styleOverrides: { paper: { backgroundColor: '#1B212C', border: '1px solid rgba(255,255,255,0.06)' } } },
    MuiDialog: { styleOverrides: { paper: { backgroundColor: '#141922' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiSlider: {
      styleOverrides: {
        thumb: { width: 18, height: 18, '&:hover, &.Mui-focusVisible': { boxShadow: `0 0 0 8px ${alpha(primary, 0.16)}` } },
        rail: { opacity: 0.24 },
      },
    },
  },
});
