import { supabase } from './supabase';

export async function getHistory(symbol: string): Promise<number[]> {
  const { data, error } = await supabase.functions.invoke('get-history', {
    body: { symbol },
  });
  if (error) throw error;
  return data.closes;
}
