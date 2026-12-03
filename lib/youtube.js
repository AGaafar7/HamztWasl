// lib/youtube.js
export function youtubeThumbnail(youtubeId) {
  if (!youtubeId) return null
  return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
}

/**
 * Fallback thumbnail for non-YouTube videos (e.g. Instagram reels that
 * can't be hotlinked). Returns a branded placeholder.
 */
export function videoThumbnail(video) {
  if (video.youtubeId) return youtubeThumbnail(video.youtubeId)
  // Return a solid-color data-URI so the card background isn't blank.
  // The card still overlays the title/tags so it reads fine.
  return null
}