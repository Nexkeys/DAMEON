const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function redisCommand(command, ...args) {
  const baseUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!baseUrl || !token) {
    const error = new Error('Waitlist storage is not configured.');
    error.code = 'WAITLIST_NOT_CONFIGURED';
    throw error;
  }

  const path = [command, ...args].map((part) => encodeURIComponent(String(part))).join('/');
  const response = await fetch(`${baseUrl}/${path}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) {
    throw new Error('Waitlist storage request failed.');
  }
  return payload.result;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); }
    catch { return send(res, 400, { error: 'Please submit a valid form.' }); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return send(res, 400, { error: 'Please submit a valid form.' });
  }

  if (typeof body.website === 'string' && body.website.trim()) {
    return send(res, 202, { ok: true });
  }

  const email = String(body.email || '').trim().toLowerCase();
  const interest = String(body.interest || 'Personal').trim().slice(0, 40);
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return send(res, 422, { error: 'Enter a valid email address.' });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const ip = String(forwardedFor || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const rateKey = `dameon:waitlist:rate:${ip}`;

  try {
    const attempts = Number(await redisCommand('INCR', rateKey));
    if (attempts === 1) await redisCommand('EXPIRE', rateKey, 3600);
    if (attempts > 8) return send(res, 429, { error: 'Too many attempts. Please try again later.' });

    const record = {
      email,
      interest,
      createdAt: new Date().toISOString(),
      source: 'dameon-landing-page'
    };
    const key = `dameon:waitlist:entry:${email}`;
    const stored = await redisCommand('SET', key, JSON.stringify(record), 'NX');
    if (stored !== 'OK') return send(res, 200, { ok: true, duplicate: true });

    await redisCommand('SADD', 'dameon:waitlist:emails', email);
    return send(res, 201, { ok: true, duplicate: false });
  } catch (error) {
    if (error.code === 'WAITLIST_NOT_CONFIGURED') {
      return send(res, 503, { error: 'The waitlist is not configured yet. Please try again later.' });
    }
    console.error('Waitlist storage request failed.');
    return send(res, 500, { error: 'We could not save your request. Please try again.' });
  }
}
