import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Switch from '@mui/material/Switch';
import Slider from '@mui/material/Slider';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ButtonBase from '@mui/material/ButtonBase';
import Menu from '@mui/material/Menu';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import CloseRounded from '@mui/icons-material/CloseRounded';
import MoreVertRounded from '@mui/icons-material/MoreVertRounded';
import ContentCopyRounded from '@mui/icons-material/ContentCopyRounded';
import FileDownloadRounded from '@mui/icons-material/FileDownloadRounded';
import RestartAltRounded from '@mui/icons-material/RestartAltRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ColorizeRounded from '@mui/icons-material/ColorizeRounded';
import TimezonePicker from './TimezonePicker';
import SizeControl from './SizeControl';
import {
  BACKGROUNDS,
  DATE_FORMATS,
  FONTS,
  SIZE_LIMITS,
  TEXT_COLORS,
  backgroundCss,
} from '../lib/constants';
import { formatDate } from '../lib/time';

function Row({ label, description, children }) {
  return (
    <Stack component="label" direction="row" spacing={2} sx={{ cursor: 'pointer', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {label}
        </Typography>
        {description && (
          <Typography variant="caption" color="text.secondary" component="div">
            {description}
          </Typography>
        )}
      </Box>
      {children}
    </Stack>
  );
}

function Section({ title, children }) {
  return (
    <Box>
      <Typography variant="overline" color="text.secondary" component="h3" sx={{ display: 'block', mb: 1 }}>
        {title}
      </Typography>
      <Stack spacing={2}>{children}</Stack>
    </Box>
  );
}

const selectedRing = (theme, selected) => ({
  outline: selected ? `2px solid ${theme.palette.primary.main}` : '1px solid rgba(255,255,255,0.1)',
  outlineOffset: selected ? 2 : 0,
});

export default function SettingsPanel({ face, now, onChange, onClose, onDuplicate, onExport, onReset, onDelete, canDelete }) {
  const [tab, setTab] = useState(0);
  const [menuEl, setMenuEl] = useState(null);
  const set = (patch) => onChange(face.id, patch);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Header */}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', px: 2.5, pt: 2, pb: 1 }}>
        <Typography variant="h6" sx={{ flex: 1 }}>
          Customize
        </Typography>
        <Tooltip title="More actions">
          <IconButton onClick={(e) => setMenuEl(e.currentTarget)} aria-label="More actions">
            <MoreVertRounded />
          </IconButton>
        </Tooltip>
        <Tooltip title="Done">
          <IconButton onClick={onClose} aria-label="Close settings">
            <CloseRounded />
          </IconButton>
        </Tooltip>
        <Menu anchorEl={menuEl} open={!!menuEl} onClose={() => setMenuEl(null)}>
          <MenuItem onClick={() => (setMenuEl(null), onDuplicate(face.id))}>
            <ListItemIcon>
              <ContentCopyRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Duplicate watchface</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => (setMenuEl(null), onExport([face.id]))}>
            <ListItemIcon>
              <FileDownloadRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Export as JSON</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => (setMenuEl(null), onReset(face.id))}>
            <ListItemIcon>
              <RestartAltRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Reset style to defaults</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => (setMenuEl(null), onDelete(face.id))} disabled={!canDelete} sx={{ color: 'error.main' }}>
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteOutlineRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Delete watchface</ListItemText>
          </MenuItem>
        </Menu>
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
      <Stack spacing={2.5} sx={{ px: 2.5, pt: 1, pb: 1 }}>
        <TextField
          label="Watchface name"
          value={face.name}
          onChange={(e) => set({ name: e.target.value })}
          onBlur={(e) => !e.target.value.trim() && set({ name: 'Untitled' })}
          slotProps={{ htmlInput: { maxLength: 40 } }}
        />
        <TimezonePicker value={face.timeZone} onChange={(timeZone) => set({ timeZone })} />
      </Stack>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: 'divider', position: 'sticky', top: 0, zIndex: 2, bgcolor: 'background.paper' }}
      >
        <Tab label="Time" />
        <Tab label="Date" />
        <Tab label="Style" />
      </Tabs>

      <Box sx={{ px: 2.5, py: 2.5 }}>
        {tab === 0 && (
          <Stack spacing={3}>
            <Section title="Format">
              <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={face.hour24 ? '24' : '12'}
                onChange={(_, v) => v && set({ hour24: v === '24' })}
              >
                <ToggleButton value="12">12-hour</ToggleButton>
                <ToggleButton value="24">24-hour</ToggleButton>
              </ToggleButtonGroup>
              <Row label="Leading zero" description={face.hour24 ? '03:24 instead of 3:24' : '03:24 PM instead of 3:24 PM'}>
                <Switch checked={face.leadingZero} onChange={(e) => set({ leadingZero: e.target.checked })} />
              </Row>
              <Row label="Show seconds">
                <Switch checked={face.showSeconds} onChange={(e) => set({ showSeconds: e.target.checked })} />
              </Row>
            </Section>
            <Section title="Size & weight">
              <SizeControl
                label="Time size"
                helper="% of screen width — type any value"
                value={face.timeSize}
                limits={SIZE_LIMITS.time}
                onChange={(timeSize) => set({ timeSize })}
              />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Weight
                </Typography>
                <Slider
                  value={face.timeWeight}
                  min={100}
                  max={900}
                  step={100}
                  marks
                  valueLabelDisplay="auto"
                  onChange={(_, v) => set({ timeWeight: v })}
                  aria-label="Font weight"
                />
              </Box>
            </Section>
          </Stack>
        )}

        {tab === 1 && (
          <Stack spacing={3}>
            <Section title="Date">
              <Row label="Show date">
                <Switch checked={face.showDate} onChange={(e) => set({ showDate: e.target.checked })} />
              </Row>
              <FormControl fullWidth disabled={!face.showDate}>
                <InputLabel id="date-format">Date format</InputLabel>
                <Select
                  labelId="date-format"
                  label="Date format"
                  value={face.dateFormat}
                  onChange={(e) => set({ dateFormat: e.target.value })}
                  renderValue={(v) => formatDate(now, face.timeZone, v)}
                  MenuProps={{ slotProps: { paper: { sx: { maxHeight: 420 } } } }}
                >
                  {DATE_FORMATS.map((f) => (
                    <MenuItem key={f.value} value={f.value}>
                      <ListItemText
                        primary={formatDate(now, face.timeZone, f.value)}
                        secondary={f.label}
                        slotProps={{ secondary: { variant: 'caption' } }}
                      />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <SizeControl
                label="Date size"
                helper="% of screen width — type any value"
                value={face.dateSize}
                limits={SIZE_LIMITS.date}
                onChange={(dateSize) => set({ dateSize })}
              />
            </Section>
            <Section title="Location label">
              <Row label="Show city & UTC offset" description="Helpful when you keep several time zones">
                <Switch checked={face.showZoneLabel} onChange={(e) => set({ showZoneLabel: e.target.checked })} />
              </Row>
            </Section>
          </Stack>
        )}

        {tab === 2 && (
          <Stack spacing={3}>
            <Section title="Typeface">
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 1 }}>
                {FONTS.map((f) => {
                  const selected = f.id === face.font;
                  return (
                    <ButtonBase
                      key={f.id}
                      onClick={() => set({ font: f.id })}
                      aria-pressed={selected}
                      sx={(t) => ({
                        flexDirection: 'column',
                        py: 1.25,
                        borderRadius: 2,
                        bgcolor: selected ? alpha(t.palette.primary.main, 0.1) : 'rgba(255,255,255,0.03)',
                        ...selectedRing(t, selected),
                      })}
                    >
                      <Box sx={{ fontFamily: f.family, fontSize: 22, fontWeight: 600, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
                        12:45
                      </Box>
                      <Typography variant="caption" color={selected ? 'primary' : 'text.secondary'} noWrap>
                        {f.label}
                      </Typography>
                    </ButtonBase>
                  );
                })}
              </Box>
            </Section>

            <Section title="Color">
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.25, alignItems: 'center' }}>
                {TEXT_COLORS.map((c) => {
                  const selected = c.value.toLowerCase() === face.color.toLowerCase();
                  return (
                    <Tooltip key={c.value} title={c.label}>
                      <ButtonBase
                        onClick={() => set({ color: c.value })}
                        aria-label={c.label}
                        aria-pressed={selected}
                        sx={(t) => ({
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: c.value,
                          color: '#0B0E13',
                          ...selectedRing(t, selected),
                        })}
                      >
                        {selected && <CheckRounded fontSize="small" />}
                      </ButtonBase>
                    </Tooltip>
                  );
                })}
                <Tooltip title="Custom color">
                  <ButtonBase
                    component="label"
                    sx={(t) => {
                      const custom = !TEXT_COLORS.some((c) => c.value.toLowerCase() === face.color.toLowerCase());
                      return {
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: custom
                          ? face.color
                          : 'conic-gradient(#ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c77dff, #ff6b6b)',
                        ...selectedRing(t, custom),
                      };
                    }}
                  >
                    <ColorizeRounded fontSize="small" sx={{ color: '#fff', filter: 'drop-shadow(0 0 2px rgba(0,0,0,.6))' }} />
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(face.color) ? face.color : '#ffffff'}
                      onChange={(e) => set({ color: e.target.value.toUpperCase() })}
                      style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                    />
                  </ButtonBase>
                </Tooltip>
              </Stack>
              <Row label="Soft glow">
                <Switch checked={face.glow} onChange={(e) => set({ glow: e.target.checked })} />
              </Row>
            </Section>

            <Section title="Background">
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 1.25 }}>
                {BACKGROUNDS.map((b) => {
                  const selected = b.id === face.background;
                  return (
                    <ButtonBase
                      key={b.id}
                      onClick={() => set({ background: b.id })}
                      aria-pressed={selected}
                      aria-label={b.label}
                      sx={(t) => ({
                        position: 'relative',
                        aspectRatio: '16 / 10',
                        borderRadius: 2,
                        overflow: 'hidden',
                        background: backgroundCss(b),
                        alignItems: 'flex-end',
                        justifyContent: 'flex-start',
                        ...selectedRing(t, selected),
                      })}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          px: 1,
                          py: 0.5,
                          width: '100%',
                          textAlign: 'left',
                          fontWeight: 600,
                          background: 'linear-gradient(transparent, rgba(0,0,0,.6))',
                        }}
                      >
                        {b.label}
                      </Typography>
                      {selected && (
                        <CheckRounded
                          fontSize="small"
                          sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: '50%', p: '2px' }}
                        />
                      )}
                    </ButtonBase>
                  );
                })}
              </Box>
              <Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Dim background
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {face.overlay}%
                  </Typography>
                </Stack>
                <Slider value={face.overlay} min={0} max={90} onChange={(_, v) => set({ overlay: v })} aria-label="Dim background" />
              </Box>
            </Section>
          </Stack>
        )}
      </Box>
      </Box>
    </Box>
  );
}
