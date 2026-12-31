// ReeshKeys Supabase Public Client Configuration
// Only the public project URL and publishable (anon) key belong here — NEVER add a service_role key!
window.REESHKEYS_SUPABASE_URL = "https://egjhmjxmetmzsrmacaga.supabase.co";
window.REESHKEYS_SUPABASE_KEY = "sb_publishable_7kXWhcf9F9La8RdaO7nfhg_Bylv4VuA";

window.initReeshKeysSupabase = function () {
  if (window._rkSupabase) return window._rkSupabase;
  if (typeof window.supabase !== "undefined" && window.supabase.createClient) {
    window._rkSupabase = window.supabase.createClient(
      window.REESHKEYS_SUPABASE_URL,
      window.REESHKEYS_SUPABASE_KEY
    );
    return window._rkSupabase;
  }
  return null;
};
