import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SessionRoom from './SessionRoom'

export default async function SessionPage({ params }) {
    const { sessionId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: session } = await supabase
        .from('private_sessions')
        .select('*, profiles!instructor_id(full_name)')
        .eq('id', sessionId)
        .maybeSingle()

    if (!session) notFound()

    // RLS already restricts this, but double-check in code
    const isParticipant =
        session.student_id === user.id || session.instructor_id === user.id

    if (!isParticipant) notFound()

    const displayName =
        user.id === session.student_id
            ? user.user_metadata?.full_name || 'Student'
            : session.profiles?.full_name || 'Instructor'

    return (
        <section>
            <a href={`/${user.user_metadata?.locale || 'en'}/portal/sessions`} className="back-link">
                ← Back to sessions
            </a>
            <h1 className="page-title" style={{ marginBottom: 24 }}>
                Private Session
            </h1>
            <SessionRoom roomName={session.room_name} displayName={displayName} />
        </section>
    )
}