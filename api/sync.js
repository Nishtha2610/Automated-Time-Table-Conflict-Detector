// Cross-Device Workspace Sync Serverless Endpoint for Vercel
// Uses the same Aiven/Cloud MySQL config pattern as QueryQuest (MYSQL_URL / MYSQL_HOST)
// Plus optional Vercel KV / Upstash Redis or warm-memory fallback.

const memoryStore = globalThis.__smsWorkspaceMemory || (globalThis.__smsWorkspaceMemory = new Map());

function getMysqlConfig() {
  const uri = process.env.MYSQL_URL || process.env.DATABASE_URL;
  if (uri) {
    const parsed = new URL(uri);
    const sslMode = (parsed.searchParams.get('ssl-mode') || parsed.searchParams.get('ssl') || '').toLowerCase();
    const useSsl =
      process.env.MYSQL_SSL === 'true' ||
      sslMode === 'required' ||
      sslMode === 'true' ||
      sslMode === 'verify_ca' ||
      sslMode === 'verify_identity';
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname ? parsed.pathname.replace(/^\//, '') || undefined : undefined,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    };
  }
  if (process.env.MYSQL_HOST && process.env.MYSQL_USER) {
    return {
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || undefined,
      ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    };
  }
  return null;
}

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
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

async function getMysqlContext() {
  const cfg = getMysqlConfig();
  if (!cfg) return null;
  const mysql = await import('mysql2/promise');
  const conn = await mysql.default.createConnection(cfg);
  let tableRef = 'sms_user_workspaces';
  try {
    await conn.query('CREATE DATABASE IF NOT EXISTS `sms_meta`');
    tableRef = '`sms_meta`.`user_workspaces`';
  } catch {
    // Fallback to default database table if CREATE DATABASE is restricted
  }
  await conn.query(`
    CREATE TABLE IF NOT EXISTS ${tableRef} (
      email VARCHAR(190) PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL DEFAULT '',
      workspace_json LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  return { conn, tableRef };
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let conn = null;
  try {
    const kv = getKvConfig();
    const mysqlCfg = getMysqlConfig();

    if (req.method === 'GET') {
      const email = String(req.query?.email || '').trim().toLowerCase();
      if (!email) return res.status(400).json({ ok: false, error: 'Missing email parameter' });

      if (mysqlCfg) {
        const ctx = await getMysqlContext();
        conn = ctx.conn;
        const [rows] = await conn.query(
          `SELECT workspace_json FROM ${ctx.tableRef} WHERE email = ?`,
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

      if (kv) {
        const record = await kvGet(`sms_ws:${email}`);
        if (!record) return res.status(200).json({ ok: true, found: false, syncMode: 'kv' });
        return res.status(200).json({ ok: true, found: true, workspace: record.workspace, syncMode: 'kv' });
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

    if (mysqlCfg) {
      const ctx = await getMysqlContext();
      conn = ctx.conn;
      await conn.query(
        `INSERT INTO ${ctx.tableRef} (email, full_name, workspace_json)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), workspace_json = VALUES(workspace_json)`,
        [cleanEmail, cleanName, JSON.stringify(workspace)]
      );
      return res.status(200).json({ ok: true, synced: true, syncMode: 'mysql' });
    }

    if (kv) {
      await kvSet(`sms_ws:${cleanEmail}`, { name: cleanName, workspace, updatedAt: Date.now() });
      return res.status(200).json({ ok: true, synced: true, syncMode: 'kv' });
    }

    memoryStore.set(cleanEmail, { name: cleanName, workspace, updatedAt: Date.now() });
    return res.status(200).json({ ok: true, synced: true, syncMode: 'memory' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.sqlMessage || err?.message || 'Sync error' });
  } finally {
    if (conn) {
      try { await conn.end(); } catch {}
    }
  }
}
