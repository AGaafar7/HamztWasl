-- 0016_videos_youtube_nullable.sql
-- Instagram-only videos don't have a youtube_id. Relax the constraint so
-- we can insert them.
alter table public.videos
  alter column youtube_id drop not null;