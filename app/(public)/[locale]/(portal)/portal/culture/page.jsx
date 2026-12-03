import { requireUser } from '@/lib/supabase/server'
import { fetchVideosByTopic, fetchOtherVideos } from '@/lib/queries/videos'
import { fetchFavoriteVideoIds } from '@/lib/queries/user'
import VideosClient from '../../videos/VideosClient'

export default async function CulturePage() {
    await requireUser()
    const [videos, favorites] = await Promise.all([
        fetchVideosByTopic('culture'),
        fetchFavoriteVideoIds(),
    ])

    return (
        <VideosClient
            videos={videos}
            initialFavorites={favorites}
            lockedTopic="culture"
            heading="Culture & Media"
        />
    )
}