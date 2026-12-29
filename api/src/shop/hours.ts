type Hours = { opensAt: number; closesAt: number };

const beirut = new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Beirut' });

// The time in Lebanon decides, wherever the server is. Summer time is included
export function isOpen({ opensAt, closesAt }: Hours, now = new Date()) {
  const hour = Number(beirut.format(now));
  if (opensAt < closesAt) return hour >= opensAt && hour < closesAt;
  // For example 17 to 2: open in the evening and after midnight
  return hour >= opensAt || hour < closesAt;
}
