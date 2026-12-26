-- 0018_private_sessions.sql
create table public.private_sessions (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.profiles(id) on delete cascade,
  instructor_id uuid not null references public.profiles(id) on delete cascade,
  scheduled_at  timestamptz not null,
  duration_min  int not null default 30,
  status        text not null default 'confirmed'
                check (status in ('pending','confirmed','cancelled','completed')),
  notes         text,
  room_name     text not null unique,  -- Jitsi room identifier
  created_at    timestamptz not null default now()
);

create index private_sessions_student_idx on public.private_sessions (student_id, scheduled_at desc);
create index private_sessions_instructor_idx on public.private_sessions (instructor_id, scheduled_at desc);

alter table public.private_sessions enable row level security;

-- Only the student or instructor on the session can read it
create policy private_sessions_read
  on public.private_sessions for select
  using (auth.uid() = student_id or auth.uid() = instructor_id);

-- Students can create a booking for themselves
create policy private_sessions_student_insert
  on public.private_sessions for insert
  with check (auth.uid() = student_id);

-- Both parties can update status (cancel, complete)
create policy private_sessions_update
  on public.private_sessions for update
  using (auth.uid() = student_id or auth.uid() = instructor_id);