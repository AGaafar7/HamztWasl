'use client'

import { useState } from 'react'
import { bookSessionAction } from '@/app/actions/sessions'

export default function BookSessionForm({ instructors }) {
    const [instructorId, setInstructorId] = useState(instructors[0]?.id || '')
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const onSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!instructorId || !date || !time) {
            setError('Please pick an instructor, date, and time.')
            return
        }

        const scheduledAt = new Date(`${date}T${time}`).toISOString()

        setBusy(true)
        try {
            await bookSessionAction({
                instructorId,
                scheduledAt,
                durationMin: 30,
            })
            setDate('')
            setTime('')
        } catch (err) {
            setError(err.message || 'Could not book the session. Try again.')
        } finally {
            setBusy(false)
        }
    }

    if (instructors.length === 0) {
        return (
            <p className="portal-empty">
                No instructors available to book right now.
            </p>
        )
    }

    return (
        <div className="session-booking-card">
            <div className="session-booking-head">
                <h2>Book a new session</h2>
                <p>30 minutes, 1-on-1 video call with an instructor.</p>
            </div>

            <form onSubmit={onSubmit} className="session-booking-form">
                <div className="session-field session-field-instructor">
                    <label className="form-label">Instructor</label>
                    <select
                        className="form-input session-select"
                        value={instructorId}
                        onChange={(e) => setInstructorId(e.target.value)}
                    >
                        {instructors.map((inst) => (
                            <option key={inst.id} value={inst.id}>
                                {inst.full_name || 'Instructor'}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="session-field">
                    <label className="form-label">Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                <div className="session-field">
                    <label className="form-label">Time</label>
                    <input
                        type="time"
                        className="form-input"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    />
                </div>

                <div className="session-field session-field-submit">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={busy}
                    >
                        {busy ? 'Booking…' : 'Book Session'}
                    </button>
                </div>
            </form>

            {error && <p className="form-error" style={{ marginTop: 14 }}>{error}</p>}
        </div>
    )
}