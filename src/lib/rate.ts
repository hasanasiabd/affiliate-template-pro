
const buckets = new Map<string, {count:number; reset:number}>();
export function rateLimit(key: string, max: number, windowMs = 60000): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) { buckets.set(key, { count: 1, reset: now + windowMs }); return true; }
  if (b.count >= max) return false;
  b.count += 1; return true;
}
export function clientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
}
