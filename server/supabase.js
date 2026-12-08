const { createClient } = require('@supabase/supabase-js');

let cachedClient = null;

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return cachedClient;
}

async function syncToSupabase(table, row) {
  const client = getSupabaseClient();
  if (!client) return { synced: false, reason: 'not_configured' };
  try {
    const { error } = await client.from(table).upsert(row);
    if (error) {
      console.error(`Supabase upsert (${table}) error:`, error.message);
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    console.error(`Supabase sync (${table}) error:`, err.message);
    return { synced: false, error: err.message };
  }
}

async function updateInSupabase(table, matchCol, matchVal, updates) {
  const client = getSupabaseClient();
  if (!client) return { synced: false, reason: 'not_configured' };
  try {
    const { error } = await client.from(table).update(updates).eq(matchCol, matchVal);
    if (error) {
      console.error(`Supabase update (${table}) error:`, error.message);
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    console.error(`Supabase update (${table}) error:`, err.message);
    return { synced: false, error: err.message };
  }
}

module.exports = {
  getSupabaseClient,
  syncToSupabase,
  updateInSupabase,
};
