import { supabase } from './supabase'

export async function getActiveClasses() {
  const { data, error } = await supabase
    .from('classes')
    .select(`
      *,
      trainer:trainers (
        id,
        name,
        specialty
      )
    `)
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    throw error
  }

  return data ?? []
}