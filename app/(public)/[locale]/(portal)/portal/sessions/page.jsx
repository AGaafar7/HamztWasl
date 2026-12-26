import { requireUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import BookSessionForm from './BookSessionForm'

export default async function SessionsPage() {
    const { user } = await requireUser()
    const supabase = await createClient()

    // Fetch all instructors
    const { data: instructors } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('role', 'instructor')

    // Fetch the student's booked sessions
    const { data: sessions } = await supabase
        .from('private_sessions')
        .select('*, profiles!instructor_id(full_name)')
        .eq('student_id', user.id)
        .order('scheduled_at', { ascending: true })

    return (
        <section>
            <div className="portal-header">
                <div>
                    <h1>Private Sessions</h1>
                    <p>Book a 1-on-1 video call with an instructor.</p>
                </div>
            </div>

            {/* Booking Form */}
            <BookSessionForm instructors={instructors || []} />

            {/* List of booked sessions */}
            <div style={{ marginTop: 40 }}>
                <h2 style={{ fontSize: 20, marginBottom: 16 }}>Your upcoming sessions</h2>
                {sessions?.length === 0 ? (
                    <p className="portal-empty">No sessions booked yet.</p>
                ) : (
                    <div className="instructor-table">
                        {sessions?.map((s) => (
                            <div className="instructor-row" key={s.id}>
                                <span className="instructor-row-main">
                                    <strong>{s.profiles?.full_name || 'Instructor'}</strong>
                                    <span>{new Date(s.scheduled_at).toLocaleString()}</span>
                                </span>
                                <Link
                                    href={`/portal/sessions/${s.id}`}
                                    className="btn btn-primary btn-small"
                                >
                                    Join
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}