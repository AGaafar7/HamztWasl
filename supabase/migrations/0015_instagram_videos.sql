-- 0015_instagram_videos.sql
-- Adds support for Instagram Reels (and other non-YouTube video platforms)
-- to the videos table. youtube_id stays NOT NULL for now to avoid breaking
-- existing rows; we drop that constraint only when we actually have a video
-- with no youtube id.

alter table public.videos
  add column if not exists instagram_id text;

alter table public.videos
  add column if not exists source_platform text
    check (source_platform in ('youtube', 'instagram'))
    default 'youtube';

-- Backfill: every existing row is a YouTube video.
update public.videos
  set source_platform = 'youtube'
  where source_platform is null;

create index if not exists videos_source_platform_idx
  on public.videos (source_platform);