import { memo } from 'react';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import { backgroundById, backgroundCss, fontById } from '../lib/constants';
import { cityName, formatDate, offsetLabel, timeParts } from '../lib/time';

/**
 * Renders one watchface filling its parent. Text sizes use container-width
 * units (cqw), so a small thumbnail is an exact scaled copy of the full screen.
 */
function WatchfaceView({ face, now, sx }) {
  const bg = backgroundById(face.background);
  const font = fontById(face.font);
  const { time, period } = timeParts(now, face.timeZone, face);
  const date = face.showDate ? formatDate(now, face.timeZone, face.dateFormat) : '';
  let glowColor;
  try {
    glowColor = alpha(face.color, 0.35);
  } catch {
    glowColor = 'rgba(255,255,255,0.3)';
  }
  const labelSize = Math.max(face.dateSize * 0.62, 0.9);

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        containerType: 'inline-size',
        background: backgroundCss(bg),
        color: face.color,
        fontFamily: font.family,
        userSelect: 'none',
        ...sx,
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          bgcolor: `rgba(0,0,0,${face.overlay / 100})`,
          transition: 'background-color .3s ease',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          px: '2cqw',
        }}
      >
        <Box
          role="timer"
          aria-label={`${time} ${period}`.trim()}
          sx={{
            fontSize: `${face.timeSize}cqw`,
            fontWeight: face.timeWeight,
            lineHeight: 1,
            letterSpacing: '0.01em',
            fontVariantNumeric: 'tabular-nums',
            fontFeatureSettings: '"tnum"',
            whiteSpace: 'nowrap',
            textShadow: face.glow ? `0 0 0.3em ${glowColor}` : 'none',
          }}
        >
          {time}
          {period && (
            <Box
              component="span"
              sx={{ fontSize: '0.3em', fontWeight: 500, ml: '0.25em', letterSpacing: '0.06em', verticalAlign: '0.15em' }}
            >
              {period}
            </Box>
          )}
        </Box>
        {face.showDate && date && (
          <Box
            sx={{
              mt: `${Math.max(face.timeSize * 0.06, 0.5)}cqw`,
              fontSize: `${face.dateSize}cqw`,
              fontWeight: 400,
              lineHeight: 1.25,
              opacity: 0.88,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {date}
          </Box>
        )}
        {face.showZoneLabel && (
          <Box
            sx={{
              mt: `${labelSize * 0.6}cqw`,
              fontSize: `${labelSize}cqw`,
              fontWeight: 500,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              opacity: 0.6,
            }}
          >
            {cityName(face.timeZone)} · {offsetLabel(face.timeZone, now)}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default memo(WatchfaceView);
