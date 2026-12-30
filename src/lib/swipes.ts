import type { Style, Swipe } from './flixnder';
import { supabase } from './supabase';

export async function recordSwipe(
  userId: string,
  style: Style,
  direction: Swipe['direction']
): Promise<void> {
  const { error } = await supabase.from('swipes').insert({
    user_id: userId,
    deal_id: style.id,
    category: style.category,
    direction,
  });
  // Swipes are a nice-to-have signal, not critical path — log and move on
  // rather than interrupting the swiping experience over a network hiccup.
  if (error) console.warn('Failed to record swipe:', error.message);
}

/** Every swipe so far, oldest first. Empty if they can't be loaded. */
export async function getSwipes(userId: string): Promise<Swipe[]> {
  const { data, error } = await supabase
    .from('swipes')
    .select('deal_id, direction')
    .eq('user_id', userId)
    .order('created_at');
  if (error || !data) return [];
  return data.map(({ deal_id, direction }) => ({ id: deal_id, direction }));
}

// Net likes-minus-passes per category, used to rank the FYP feed.
export async function getCategoryPreferences(
  userId: string
): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from('swipes')
    .select('category, direction')
    .eq('user_id', userId);
  if (error || !data) return {};

  const scores: Record<string, number> = {};
  for (const swipe of data) {
    const delta = swipe.direction === 'like' ? 1 : -1;
    scores[swipe.category] = (scores[swipe.category] ?? 0) + delta;
  }
  return scores;
}
