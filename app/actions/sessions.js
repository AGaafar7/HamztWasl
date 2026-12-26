'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function bookSessionAction({ instructorId, scheduledAt, durationMin = 30, notes = '' }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    // Generate a unique Jitsi room name: hamzatwasl-session-<short-code>
    const shortCode = Math.random().toString(36).slice(2, 8)
    const roomName = `hamzatwasl-session-${shortCode}`

    const { error } = await supabase
        .from('private_sessions')
        .insert({
            student_id: user.id,
            instructor_id: instructorId,
            scheduled_at: scheduledAt,
            duration_min: durationMin,
            notes,
            room_name: roomName,
            status: 'confirmed',
        })

    if (error) throw error

    revalidatePath('/portal/sessions')
    return { ok: true }
}