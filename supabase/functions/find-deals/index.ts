// Real clothing listings and prices, for the FYP feed and the Scan tab.
//
// Looks the search up on Google Shopping through SerpApi, and keeps each answer
// for a day so a busy feed doesn't use up the plan's monthly searches.
//
// Deploy: supabase functions deploy find-deals
// Secret: supabase secrets set SERPAPI_KEY=...

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { toListings } from './listing.ts';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const DAY_MS = 24 * 60 * 60 * 1000;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });

  const key = Deno.env.get('SERPAPI_KEY');
  if (!key) return json({ error: 'Prices are not switched on yet.' }, 503);

  const url = Deno.env.get('SUPABASE_URL')!;
  // Signed-in users only: the app's public key alone must not spend searches.
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: auth } = await caller.auth.getUser();
  if (!auth?.user) return json({ error: 'Not signed in.' }, 401);

  const body = await req.json().catch(() => null);
  const search = String(body?.search ?? '').trim().toLowerCase().slice(0, 100);
  if (!search) return json({ error: '"search" is required.' }, 400);

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: saved } = await admin
    .from('deal_searches')
    .select('listings, fetched_at')
    .eq('search', search)
    .maybeSingle();
  if (saved && Date.now() - Date.parse(saved.fetched_at) < DAY_MS) {
    return json({ listings: saved.listings });
  }

  const query = new URLSearchParams({ engine: 'google_shopping', q: search, gl: 'us', hl: 'en', api_key: key });
  const response = await fetch(`https://serpapi.com/search.json?${query}`);
  if (!response.ok) {
    // Yesterday's prices beat an error screen.
    if (saved) return json({ listings: saved.listings });
    return json({ error: 'Could not load prices right now. Try again in a bit.' }, 502);
  }

  const listings = toListings(await response.json());
  await admin
    .from('deal_searches')
    .upsert({ search, listings, fetched_at: new Date().toISOString() });
  return json({ listings });
});
