import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { TZDate } from '@date-fns/tz';

export const LOCAL_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export const resolveZone = (tz) => (!tz || tz === 'local' ? LOCAL_TZ : tz);

let zoneList;
/** All IANA time zones the browser knows, with a fallback for older engines. */
export function allTimeZones() {
  if (zoneList) return zoneList;
  try {
    zoneList = Intl.supportedValuesOf('timeZone');
  } catch {
    zoneList = [];
  }
  if (!zoneList.includes('UTC')) zoneList = ['UTC', ...zoneList];
  if (!zoneList.includes(LOCAL_TZ)) zoneList = [...zoneList, LOCAL_TZ];
  return zoneList;
}

export const cityName = (tz) => {
  const z = resolveZone(tz);
  return z.split('/').pop().replace(/_/g, ' ');
};

export const regionName = (tz) => {
  const parts = resolveZone(tz).split('/');
  return parts.length > 1 ? parts.slice(0, -1).join(' / ').replace(/_/g, ' ') : '';
};

const fmtCache = new Map();
function formatter(key, opts) {
  let f = fmtCache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', opts);
    fmtCache.set(key, f);
  }
  return f;
}

/** "GMT+9", "GMT-3:30", "GMT" */
export function offsetLabel(tz, date = new Date()) {
  const zone = resolveZone(tz);
  try {
    const part = formatter(`off|${zone}`, { timeZone: zone, timeZoneName: 'shortOffset' })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName');
    return part?.value ?? '';
  } catch {
    return '';
  }
}

/** Offset in minutes, used for sorting. */
export function offsetMinutes(tz, date = new Date()) {
  const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(offsetLabel(tz, date));
  if (!m) return 0;
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** Split time into parts so AM/PM can be styled separately. */
export function timeParts(date, tz, { hour24, showSeconds, leadingZero }) {
  const zone = resolveZone(tz);
  const key = `t|${zone}|${hour24}|${showSeconds}`;
  const parts = formatter(key, {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hourCycle: hour24 ? 'h23' : 'h12',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  let hour = get('hour');
  if (hour?.length === 1 && leadingZero) hour = `0${hour}`;
  if (!leadingZero && hour?.length === 2 && hour.startsWith('0')) hour = hour.slice(1);
  const time = [hour, get('minute'), showSeconds ? get('second') : null].filter(Boolean).join(':');
  return { time, period: hour24 ? '' : get('dayPeriod') ?? '' };
}

export function formatDate(date, tz, pattern) {
  try {
    return format(new TZDate(date.getTime(), resolveZone(tz)), pattern);
  } catch {
    return '';
  }
}

export function shortTime(date, tz) {
  return formatter(`s|${resolveZone(tz)}`, {
    timeZone: resolveZone(tz),
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** One shared ticking clock, aligned to the start of each second. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const tick = () => {
      const d = new Date();
      setNow(d);
      timer = setTimeout(tick, 1000 - d.getMilliseconds() + 5);
    };
    timer = setTimeout(tick, 1000 - new Date().getMilliseconds() + 5);
    return () => clearTimeout(timer);
  }, []);
  return now;
}
