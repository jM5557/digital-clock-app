import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Slider from '@mui/material/Slider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import AddRounded from '@mui/icons-material/AddRounded';

const round = (n) => Math.round(n * 10) / 10;

/**
 * Slider for the common range plus a number field that accepts any size,
 * from barely visible to filling the screen.
 */
export default function SizeControl({ label, value, onChange, limits, helper }) {
  const { min, max, step, hardMax } = limits;
  const hardMin = 0.2;
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = (n) => {
    if (!Number.isFinite(n)) return setText(String(value));
    onChange(round(Math.min(hardMax, Math.max(hardMin, n))));
  };

  const nudge = (dir) => commit(value + dir * (value >= 10 ? 1 : step));

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {label}
          </Typography>
          {helper && (
            <Typography variant="caption" color="text.secondary">
              {helper}
            </Typography>
          )}
        </Box>
        <TextField
          size="small"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const n = parseFloat(e.target.value);
            if (Number.isFinite(n) && n >= hardMin && n <= hardMax) onChange(round(n));
          }}
          onBlur={() => commit(parseFloat(text))}
          onKeyDown={(e) => e.key === 'Enter' && commit(parseFloat(text))}
          slotProps={{
            htmlInput: {
              inputMode: 'decimal',
              'aria-label': `${label} value`,
              style: { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
            },
          }}
          sx={{ width: 76 }}
        />
      </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <IconButton size="small" onClick={() => nudge(-1)} aria-label={`Decrease ${label}`} disabled={value <= hardMin}>
          <RemoveRounded fontSize="small" />
        </IconButton>
        <Slider
          value={Math.min(value, Math.max(max, value))}
          min={Math.min(min, value)}
          max={Math.max(max, value)}
          step={step}
          onChange={(_, v) => onChange(round(v))}
          aria-label={label}
          sx={{ mx: 1 }}
        />
        <IconButton size="small" onClick={() => nudge(1)} aria-label={`Increase ${label}`} disabled={value >= hardMax}>
          <AddRounded fontSize="small" />
        </IconButton>
      </Stack>
    </Box>
  );
}
