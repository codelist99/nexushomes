import { timingSafeEqual } from 'node:crypto';
import { database, ensureSchema } from './_db.js';

function authorized(req) {
  const expected = process.env.ADMIN_PIN || '';
  const supplied = String(req.headers['x-admin-pin'] || '');
  if (!expected || expected.length !== supplied.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(supplied));
}

function text(value, max = 500) {
  return String(value || '').trim().slice(0, max);
}

export default async function handler(req, res) {
  try {
    const sql = database();
    await ensureSchema(sql);

    if (req.method === 'POST') {
      const body = req.body || {};
      const address = text(body.propertyAddress);
      const name = text(body.fullName, 160);
      const phone = text(body.phone, 50);
      const email = text(body.email, 254);
      if (!address || !name || !phone) {
        return res.status(400).json({ error: 'Property address, name, and phone are required.' });
      }

      const listed = body.listedWithAgent === true || body.listedWithAgent === 'Yes'
        ? true
        : body.listedWithAgent === false || body.listedWithAgent === 'No' ? false : null;
      const rows = await sql`
        INSERT INTO leads (
          property_address, listed_with_agent, full_name, phone, email,
          informational_consent, marketing_consent, source
        ) VALUES (
          ${address}, ${listed}, ${name}, ${phone}, ${email || null},
          ${Boolean(body.informationalConsent)}, ${Boolean(body.marketingConsent)}, ${text(body.source, 80) || 'website'}
        ) RETURNING id, created_at
      `;
      return res.status(201).json({ ok: true, lead: rows[0] });
    }

    if (req.method === 'GET') {
      if (!authorized(req)) return res.status(401).json({ error: 'Unauthorized' });
      const leads = await sql`
        SELECT id, property_address, listed_with_agent, full_name, phone, email,
               informational_consent, marketing_consent, status, source, created_at
        FROM leads ORDER BY created_at DESC LIMIT 1000
      `;
      const stats = await sql`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::int AS today,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS week,
          COUNT(*) FILTER (WHERE status = 'new')::int AS new_count
        FROM leads
      `;
      return res.status(200).json({ leads, stats: stats[0] });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Unable to process the request.' });
  }
}
