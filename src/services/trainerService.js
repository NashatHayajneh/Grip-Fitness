import { supabase } from './supabase'

export async function getActiveTrainers() {
  const { data, error } = await supabase
    .from('trainers')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}