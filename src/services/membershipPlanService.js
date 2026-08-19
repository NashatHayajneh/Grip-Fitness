import { supabase } from './supabase'

export async function getActiveMembershipPlans() {
  const { data, error } = await supabase
    .from('membership_plans')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}