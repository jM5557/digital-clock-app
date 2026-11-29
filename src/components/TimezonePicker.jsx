import { useMemo } from 'react';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import PublicRounded from '@mui/icons-material/PublicRounded';
import MyLocationRounded from '@mui/icons-material/MyLocationRounded';
import { LOCAL_TZ, allTimeZones, cityName, offsetLabel, offsetMinutes, regionName, shortTime } from '../lib/time';

const label = (tz) =>
  tz === 'local' ? `Local time (${cityName(LOCAL_TZ)})` : [cityName(tz), regionName(tz)].filter(Boolean).join(', ');

export default function TimezonePicker({ value, onChange, autoFocus, size = 'medium' }) {
  const now = useMemo(() => new Date(), []);
  const { options, filter } = useMemo(() => {
    const zones = allTimeZones()
      .map((tz) => ({ tz, off: offsetMinutes(tz, now) }))
      .sort((a, b) => a.off - b.off || a.tz.localeCompare(b.tz))
      .map((z) => z.tz);
    const opts = ['local', ...zones];
    const filterFn = createFilterOptions({
      stringify: (tz) => `${label(tz)} ${tz} ${offsetLabel(tz, now)} ${tz === 'local' ? 'local my current' : ''}`,
      limit: 200,
    });
    return { options: opts, filter: filterFn };
  }, [now]);

  return (
    <Autocomplete
      value={value || 'local'}
      onChange={(_, v) => v && onChange(v)}
      options={options}
      filterOptions={filter}
      getOptionLabel={label}
      disableClearable
      autoHighlight
      size={size}
      renderOption={(props, tz) => {
        const { key, ...rest } = props;
        return (
          <Box component="li" key={key} {...rest} sx={{ gap: 1.5, py: '8px !important' }}>
            {tz === 'local' ? (
              <MyLocationRounded fontSize="small" color="primary" />
            ) : (
              <PublicRounded fontSize="small" sx={{ opacity: 0.45 }} />
            )}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                {tz === 'local' ? 'Local time' : cityName(tz)}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {tz === 'local' ? `Follows this device · ${cityName(LOCAL_TZ)}` : regionName(tz) || 'Coordinated'} ·{' '}
                {offsetLabel(tz, now)}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {shortTime(now, tz)}
            </Typography>
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Time zone"
          autoFocus={autoFocus}
          placeholder="Search city or GMT offset"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.InputProps,
              ...params.slotProps?.input,
              startAdornment: (
                <InputAdornment position="start">
                  <PublicRounded fontSize="small" sx={{ opacity: 0.6 }} />
                </InputAdornment>
              ),
            },
          }}
          helperText={`${offsetLabel(value, now)} · currently ${shortTime(now, value)}`}
        />
      )}
    />
  );
}
