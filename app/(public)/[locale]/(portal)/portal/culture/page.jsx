import { requireUser } from '@/lib/supabase/server'
import { fetchCultureVideos, fetchCultureArticles } from '@/lib/queries/culture'
import { fetchFavoriteVideoIds } from '@/lib/queries/user'
import CultureClient from './CultureClient'

export default async function CulturePage() {
    await requireUser()
    const [videos, articles, favorites] = await Promise.all([
        fetchCultureVideos(),
        fetchCultureArticles(),
        fetchFavoriteVideoIds(),
    ])

    return (
        <CultureClient
            videos={videos}
            articles={articles}
            initialFavorites={favorites}
        />
    )
}