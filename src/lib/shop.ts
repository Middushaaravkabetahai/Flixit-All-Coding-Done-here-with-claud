import type { Listing } from '../../supabase/functions/find-deals/listing';
import { supabase } from './supabase';

export type { Listing };

export async function findListings(search: string): Promise<Listing[]> {
  const { data, error } = await supabase.functions.invoke('find-deals', { body: { search } });
  if (error) throw new Error('Could not load prices right now. Try again in a bit.');
  if (data?.error) throw new Error(data.error);
  return data?.listings ?? [];
}
