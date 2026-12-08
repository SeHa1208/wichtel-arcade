import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
export const isOnline = !!supabase;

const LOCAL_SCORES = 'wichtel_scores_local';
const NAME_KEY = 'wichtel_name';
const BEST_KEY = 'wichtel_best';

export async function saveScore(name, game, score) {
  if (supabase) {
    const { error } = await supabase.from('scores').insert({ name, game, score });
    if (error) throw error;
    return;
  }
  // Offline-Fallback (nur dieses Gerät), praktisch zum Testen
  const arr = JSON.parse(localStorage.getItem(LOCAL_SCORES) || '[]');
  arr.push({ name, game, score });
  localStorage.setItem(LOCAL_SCORES, JSON.stringify(arr));
}

export async function loadScores() {
  if (supabase) {
    const { data, error } = await supabase
      .from('scores')
      .select('name,game,score')
      .order('score', { ascending: false })
      .limit(5000);
    if (error) throw error;
    return data || [];
  }
  return JSON.parse(localStorage.getItem(LOCAL_SCORES) || '[]');
}

export const getName = () => localStorage.getItem(NAME_KEY) || '';
export const setName = (n) => localStorage.setItem(NAME_KEY, n);

export function getBest() {
  return JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
}
export function updateBest(game, score) {
  const best = getBest();
  const isNew = score > (best[game] ?? -1);
  if (isNew) {
    best[game] = score;
    localStorage.setItem(BEST_KEY, JSON.stringify(best));
  }
  return isNew;
}
