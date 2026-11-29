import starfield from '../assets/backgrounds/starfield.jpg';
import nebula from '../assets/backgrounds/nebula.jpg';
import galaxy from '../assets/backgrounds/galaxy.jpg';

export const FONTS = [
  { id: 'inter', label: 'Inter', family: "'Inter Variable', sans-serif" },
  { id: 'roboto', label: 'Roboto', family: "'Roboto Variable', sans-serif" },
  { id: 'open-sans', label: 'Open Sans', family: "'Open Sans Variable', sans-serif" },
  { id: 'lato', label: 'Lato', family: "'Lato', sans-serif" },
  { id: 'montserrat', label: 'Montserrat', family: "'Montserrat Variable', sans-serif" },
  { id: 'outfit', label: 'Outfit', family: "'Outfit Variable', sans-serif" },
  { id: 'space-grotesk', label: 'Space Grotesk', family: "'Space Grotesk Variable', sans-serif" },
  { id: 'elms-sans', label: 'Elms Sans', family: "'Elms Sans Variable', sans-serif" },
  { id: 'orbitron', label: 'Orbitron', family: "'Orbitron Variable', sans-serif" },
  { id: 'roboto-mono', label: 'Roboto Mono', family: "'Roboto Mono Variable', monospace" },
  { id: 'jetbrains-mono', label: 'JetBrains Mono', family: "'JetBrains Mono Variable', monospace" },
];

export const fontById = (id) => FONTS.find((f) => f.id === id) ?? FONTS[0];

export const DATE_FORMATS = [
  { label: 'Weekday, month day, year', value: 'EEEE, MMMM d, yyyy' },
  { label: 'Abbreviated', value: 'EEE, MMM d, yyyy' },
  { label: 'Weekday, month day', value: 'EEEE, MMMM d' },
  { label: 'Ordinal', value: 'EEEE, MMMM do' },
  { label: 'ISO 8601', value: 'yyyy-MM-dd' },
  { label: 'US short', value: 'MM/dd/yyyy' },
  { label: 'EU short', value: 'dd/MM/yyyy' },
  { label: 'Day month year', value: 'd MMMM yyyy' },
  { label: 'Month & year', value: 'MMMM yyyy' },
  { label: 'Weekday only', value: 'EEEE' },
  { label: 'ISO week', value: "RRRR-'W'II" },
];

export const BACKGROUNDS = [
  { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg, #1a1a2e 0%, #2f2f4f 100%)' },
  { id: 'black', label: 'Pure black', css: '#000' },
  {
    id: 'aurora',
    label: 'Aurora',
    css: 'radial-gradient(120% 90% at 10% 0%, #0f5f57 0%, transparent 55%), radial-gradient(90% 80% at 100% 100%, #3b1d6e 0%, transparent 60%), #070b14',
  },
  {
    id: 'dusk',
    label: 'Dusk',
    css: 'linear-gradient(160deg, #2b1a3d 0%, #6b2f4f 55%, #c0674a 100%)',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    css: 'linear-gradient(180deg, #021b2e 0%, #0a3d62 60%, #0f6a8b 100%)',
  },
  {
    id: 'graphite',
    label: 'Graphite',
    css: 'radial-gradient(100% 100% at 50% 0%, #2a2f36 0%, #111418 70%)',
  },
  { id: 'starfield', label: 'Starfield', image: starfield },
  { id: 'nebula', label: 'Nebula', image: nebula },
  { id: 'galaxy', label: 'Galaxy', image: galaxy },
];

export const backgroundById = (id) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];

export const backgroundCss = (bg) =>
  bg.image ? `center / cover no-repeat url(${bg.image}), #000` : bg.css;

export const TEXT_COLORS = [
  { label: 'White', value: '#FFFFFF' },
  { label: 'Mint', value: '#00FFAA' },
  { label: 'Sky', value: '#7DD3FC' },
  { label: 'Amber', value: '#FFC857' },
  { label: 'Rose', value: '#FF8FAB' },
  { label: 'Lavender', value: '#C4B5FD' },
];

export const SIZE_LIMITS = {
  time: { min: 2, max: 40, step: 0.5, hardMax: 100 },
  date: { min: 0.5, max: 12, step: 0.1, hardMax: 100 },
};

export const DEFAULT_FACE = {
  name: 'Local time',
  timeZone: 'local',
  hour24: true,
  leadingZero: true,
  showSeconds: true,
  timeSize: 18,
  timeWeight: 600,
  showDate: true,
  dateFormat: DATE_FORMATS[0].value,
  dateSize: 3,
  showZoneLabel: false,
  font: 'inter',
  color: '#FFFFFF',
  glow: true,
  background: 'midnight',
  overlay: 25,
};

export const DEFAULT_PREFS = {
  keepAwake: false,
  autoHideControls: true,
};
