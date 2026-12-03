// lib/queries/culture.js
import { createClient } from '../supabase/server'

/**
 * All culture videos (topics contains 'culture').
 * Reuses the same shape as fetchVideos so VideosClient can render them.
 */
export async function fetchCultureVideos() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('videos')
        .select('id, youtube_id, instagram_id, watch_url, title, dialects, level, theme, topics, source_platform')
        .contains('topics', ['culture'])
        .order('created_at', { ascending: false })

    if (error) throw error
    return (data || []).map((v) => ({
        id: v.id,
        youtubeId: v.youtube_id,
        instagramId: v.instagram_id,
        watchUrl: v.watch_url,
        title: v.title,
        dialects: v.dialects || [],
        level: v.level,
        theme: v.theme,
        topics: v.topics || [],
        sourcePlatform: v.source_platform || 'youtube',
    }))
}

/**
 * All culture articles, ordered newest first.
 * Returns only the fields the list needs.
 */
export async function fetchCultureArticles() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('culture_articles')
        .select('id, slug, title, excerpt, author, published_at, source_url, topics')
        .order('published_at', { ascending: false })

    if (error) throw error
    return (data || []).map(mapArticleSummary)
}

/**
 * One article by slug — includes the full body.
 */
export async function fetchCultureArticleBySlug(slug) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('culture_articles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

    if (error) throw error
    if (!data) return null
    return {
        ...mapArticleSummary(data),
        body: data.body || { ar: '' },
    }
}

function mapArticleSummary(a) {
    return {
        id: a.id,
        slug: a.slug,
        title: a.title,
        excerpt: a.excerpt,
        author: a.author,
        publishedAt: a.published_at,
        sourceUrl: a.source_url,
        topics: a.topics || [],
    }
}