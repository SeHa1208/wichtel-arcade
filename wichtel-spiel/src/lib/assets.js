// Bilder (Gesichter, Galerie) liegen nicht im Repo, sondern im öffentlichen
// Supabase-Storage-Bucket "arcanum". Ohne Supabase-URL (lokale Entwicklung)
// wird aus public/ geladen.
const env = import.meta.env ?? {};
const SUPABASE_URL = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '');

export const ASSET_BASE = SUPABASE_URL
  ? `${SUPABASE_URL}/storage/v1/object/public/arcanum/`
  : env.BASE_URL ?? './';
