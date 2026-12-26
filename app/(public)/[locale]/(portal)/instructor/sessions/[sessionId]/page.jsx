import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SessionRoom from '@/app/(public)/[locale]/(portal)/portal/sessions/[sessionId]/SessionRoom'

export default async function InstructorSessionRoomPage({ params }) {
    const { sessionId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: session } = await supabase
        .from('private_sessions')
        .select('*, student:student_id ( full_name )')
        .eq('id', sessionId)
        .maybeSingle()

    if (!session) notFound()

    // Only the assigned instructor can access this page
    if (session.instructor_id !== user.id) notFound()

    return (
        <section>
            <a href="/instructor/sessions" className="back-link">← Back to sessions</a>
            <h1 className="page-title" style={{ marginBottom: 24 }}>
                Session with {session.student?.full_name || 'Student'}
            </h1>
            <SessionRoom
                roomName={session.room_name}
                displayName={user.user_metadata?.full_name || 'Instructor'}
            />
        </section>
    )
}