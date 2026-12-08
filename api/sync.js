// Cross-Device Workspace Sync Serverless Endpoint for Vercel
// Supports:
// 1. Upstash / Vercel KV REST (KV_REST_API_URL + KV_REST_API_TOKEN or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
// 2. Cloud MySQL (MYSQL_URL or DATABASE_URL)
// 3. Warm-instance memory fallback if no cloud DB env var is attached yet

const memoryStore = globalThis.__smsWorkspaceMemory || (globalThis.__smsWorkspaceMemory = new Map());

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

function getMysqlUri() {
  return process.env.MYSQL_URL || process.env.DATABASE_URL || '';
}

async function kvGet(key) {
  const kv = getKvConfig();
  if (!kv) return null;
  const r = await fetch(`${kv.url}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!r.ok) throw new Error(`KV GET failed (${r.status})`);
  const data = await r.json();
  return data.result ? JSON.parse(data.result) : null;
}

async function kvSet(key, value) {
  const kv = getKvConfig();
  if (!kv) return false;
  const r = await fetch(`${kv.url}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(value)),
  });
  if (!r.ok) throw new Error(`KV SET failed (${r.status})`);
  return true;
}

async function getMysqlConn() {
  const uri = getMysqlUri();
  if (!uri) return null;
  const mysql = await import('mysql2/promise');
  const conn = await mysql.default.createConnection(uri);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS user_workspaces (
      email VARCHAR(120) PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      workspace_json LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  return conn;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let conn = null;
  try {
    const kv = getKvConfig();
    const mysqlUri = getMysqlUri();

    if (req.method === 'GET') {
      const email = String(req.query?.email || '').trim().toLowerCase();
      if (!email) return res.status(400).json({ ok: false, error: 'Missing email parameter' });

      if (kv) {
        const record = await kvGet(`sms_ws:${email}`);
        if (!record) return res.status(200).json({ ok: true, found: false, syncMode: 'kv' });
        return res.status(200).json({ ok: true, found: true, workspace: record.workspace, syncMode: 'kv' });
      }

      if (mysqlUri) {
        conn = await getMysqlConn();
        const [rows] = await conn.query(
          'SELECT workspace_json FROM user_workspaces WHERE email = ?',
          [email]
        );
        if (!rows || rows.length === 0) {
          return res.status(200).json({ ok: true, found: false, syncMode: 'mysql' });
        }
        return res.status(200).json({
          ok: true,
          found: true,
          workspace: JSON.parse(rows[0].workspace_json),
          syncMode: 'mysql',
        });
      }

      const mem = memoryStore.get(email);
      if (!mem) return res.status(200).json({ ok: true, found: false, syncMode: 'memory' });
      return res.status(200).json({ ok: true, found: true, workspace: mem.workspace, syncMode: 'memory' });
    }

    // POST: Save / Upsert user workspace
    const { email, name, workspace } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || cleanEmail).trim();
    if (!cleanEmail || !workspace) {
      return res.status(400).json({ ok: false, error: 'Missing email or workspace payload' });
    }

    if (kv) {
      await kvSet(`sms_ws:${cleanEmail}`, { name: cleanName, workspace, updatedAt: Date.now() });
      return res.status(200).json({ ok: true, synced: true, syncMode: 'kv' });
    }

    if (mysqlUri) {
      conn = await getMysqlConn();
      await conn.query(
        `INSERT INTO user_workspaces (email, full_name, workspace_json)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), workspace_json = VALUES(workspace_json)`,
        [cleanEmail, cleanName, JSON.stringify(workspace)]
      );
      return res.status(200).json({ ok: true, synced: true, syncMode: 'mysql' });
    }

    memoryStore.set(cleanEmail, { name: cleanName, workspace, updatedAt: Date.now() });
    return res.status(200).json({ ok: true, synced: true, syncMode: 'memory' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Sync error' });
  } finally {
    if (conn) {
      try { await conn.end(); } catch {}
    }
  }
}
