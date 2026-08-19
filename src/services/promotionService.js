import { supabase } from './supabase'

export async function getActivePromotions() {
  const { data, error } = await supabase
    .from('promotions')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}