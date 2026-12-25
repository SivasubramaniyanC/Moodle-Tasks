// Relays the planner's requests to one Moodle site only. Nothing is logged or stored.
const MOODLE = 'http://moodle.tsm.ac.in';
const PATHS = { token: '/login/token.php', rest: '/webservice/rest/server.php' };
// Read-only functions; anything else is refused.
const ALLOWED = ['core_webservice_get_site_info', 'mod_assign_get_assignments', 'mod_assign_get_submission_status'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const path = PATHS[req.query.p];
  if (req.method !== 'POST' || !path) return res.status(404).json({ error: 'Not found' });
  const body = new URLSearchParams(req.body || {});
  if (req.query.p === 'rest' && !ALLOWED.includes(body.get('wsfunction')))
    return res.status(403).json({ error: 'Function not allowed' });
  // Optional: set ALLOWED_USER in Vercel so only your username can log in here.
  const only = process.env.ALLOWED_USER;
  if (req.query.p === 'token' && only && (body.get('username') || '').toLowerCase() !== only.toLowerCase())
    return res.status(403).json({ error: 'This planner is private.' });
  try {
    const r = await fetch(MOODLE + path, { method: 'POST', body, redirect: 'manual', signal: AbortSignal.timeout(8000) });
    res.status(r.status === 200 ? 200 : 502).setHeader('Content-Type', 'application/json');
    res.send(await r.text());
  } catch {
    res.status(502).json({ error: 'Could not reach Moodle' });
  }
};
