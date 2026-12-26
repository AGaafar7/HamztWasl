import { requireUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function InstructorSessionsPage() {
    const { user } = await requireUser()
    const supabase = await createClient()

    const { data: sessions } = await supabase
        .from('private_sessions')
        .select(`
      id, scheduled_at, duration_min, status, notes, room_name,
      student:student_id ( full_name, email )
    `)
        .eq('instructor_id', user.id)
        .order('scheduled_at', { ascending: true })

    return (
        <section>
            <div className="portal-header">
                <div>
                    <h1>Private Sessions</h1>
                    <p>Students who booked time with you.</p>
                </div>
            </div>

            {sessions?.length === 0 ? (
                <p className="portal-empty">
                    No sessions booked yet. Students will appear here once they book.
                </p>
            ) : (
                <div className="instructor-table">
                    {sessions.map((s) => (
                        <div className="instructor-row" key={s.id}>
                            <span className="instructor-row-main">
                                <strong>{s.student?.full_name || s.student?.email || 'Student'}</strong>
                                <span>
                                    {new Date(s.scheduled_at).toLocaleString()} · {s.duration_min} min
                                    {s.notes ? ` · "${s.notes}"` : ''}
                                </span>
                            </span>
                            <span className={`instructor-status ${s.status === 'confirmed' ? 'published' : 'draft'}`}>
                                {s.status}
                            </span>
                            <Link
                                href={`/instructor/sessions/${s.id}`}
                                className="btn btn-primary btn-small"
                            >
                                Join
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}