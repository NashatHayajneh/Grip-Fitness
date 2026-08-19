import { supabase } from './supabase'

export async function createMembershipInquiry({
  fullName,
  phone,
  email,
  membershipPlan,
  notes,
}) {
  const { error } = await supabase
    .from('membership_inquiries')
    .insert({
      full_name: fullName,
      phone,
      email: email || null,
      membership_plan: membershipPlan,
      notes: notes || null,
    })

  if (error) {
    throw error
  }
}