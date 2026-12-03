'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/i18n/LanguageContext.jsx'
import { gloss } from '@/i18n/gloss.js'
import { youtubeThumbnail } from '@/lib/youtube.js'
import { toggleFavoriteAction } from '@/app/actions/favorites'

const LEVELS = ['novice', 'beginner', 'intermediate', 'advanced']
const DIALECTS = ['msa', 'egyptian', 'levantine', 'gulf', 'darija']

export default function VideosClient({
  videos,
  initialFavorites,
  lockedTopic = null,   // when set, hide the topic filter and force this topic
  heading = null,       // optional override of the page heading
}) {
  const { t, lang } = useLanguage()
  const v = t.learn.videos
  const localePrefix = lang === 'en' ? '' : `/${lang}`
  const [levelFilter, setLevelFilter] = useState([])
  const [dialectFilter, setDialectFilter] = useState([])
  const [topicFilter, setTopicFilter] = useState(lockedTopic ? [lockedTopic] : [])
  const [favorites, setFavorites] = useState(initialFavorites)
  const [, startTransition] = useTransition()

  const availableTopics = useMemo(() => {
    const set = new Set()
    for (const vid of videos) {
      for (const tp of vid.topics || []) set.add(tp)
    }
    return [...set].sort()
  }, [videos])

  const toggleList = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value])
  }

  const toggleFavorite = (id) => {
    const wasFavorited = favorites.includes(id)
    setFavorites((prev) =>
      wasFavorited ? prev.filter((x) => x !== id) : [...prev, id]
    )
    startTransition(async () => {
      try {
        await toggleFavoriteAction(id)
      } catch (err) {
        console.error('Favorite toggle failed:', err)
        setFavorites((prev) =>
          wasFavorited ? [...prev, id] : prev.filter((x) => x !== id)
        )
      }
    })
  }

  const filtered = useMemo(() => {
    return videos.filter((vid) => {
      const levelOk = levelFilter.length === 0 || levelFilter.includes(vid.level)
      const dialectOk =
        dialectFilter.length === 0 || vid.dialects.some((d) => dialectFilter.includes(d))
      const topics = vid.topics || []
      const topicOk =
        lockedTopic || topicFilter.length === 0 || topics.some((tp) => topicFilter.includes(tp))
      return levelOk && dialectOk && topicOk
    })
  }, [videos, levelFilter, dialectFilter, topicFilter, lockedTopic])

  const hasFilters =
    levelFilter.length > 0 || dialectFilter.length > 0 || (!lockedTopic && topicFilter.length > 0)

  const clearAll = () => {
    setLevelFilter([])
    setDialectFilter([])
    if (!lockedTopic) setTopicFilter([])
  }

  const topicLabel = (id) => v.topics?.[id] || id

  return (
    <section>
      <div className="section-head">
        <span className="eyebrow">{heading ? heading : v.title}</span>
        <h1 className="page-title">{heading ? heading : v.title}</h1>
        <p>{v.lede}</p>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">{v.difficulty}</span>
          <div className="filter-chips">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`chip ${levelFilter.includes(lvl) ? 'active' : ''}`}
                onClick={() => toggleList(levelFilter, setLevelFilter, lvl)}
              >
                {v[lvl]}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">{v.dialect}</span>
          <div className="filter-chips">
            {DIALECTS.map((d) => (
              <button
                key={d}
                type="button"
                className={`chip ${dialectFilter.includes(d) ? 'active' : ''}`}
                onClick={() => toggleList(dialectFilter, setDialectFilter, d)}
              >
                {v[d]}
              </button>
            ))}
          </div>
        </div>

        {!lockedTopic && availableTopics.length > 0 && (
          <div className="filter-group">
            <span className="filter-label">{v.topic}</span>
            <div className="filter-chips">
              {availableTopics.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  className={`chip ${topicFilter.includes(tp) ? 'active' : ''}`}
                  onClick={() => toggleList(topicFilter, setTopicFilter, tp)}
                >
                  {topicLabel(tp)}
                </button>
              ))}
            </div>
          </div>
        )}

        {hasFilters && (
          <button type="button" className="filter-clear" onClick={clearAll}>
            {v.clearFilters}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="portal-empty">{v.noResults}</p>
      ) : (
        <div className="video-grid">
          {filtered.map((vid) => {
            const thumb = youtubeThumbnail(vid.youtubeId)
            return (
              <Link
                href={`${localePrefix}/portal/videos/${vid.id}`}
                className="video-card"
                key={vid.id}
                style={
                  thumb
                    ? { backgroundImage: `url(${thumb})` }
                    : { background: 'linear-gradient(135deg, var(--navy-2), var(--navy))' }
                }
              >
                <div className="video-card-scrim" />
                <button
                  type="button"
                  className={`fav-heart ${favorites.includes(vid.id) ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    toggleFavorite(vid.id)
                  }}
                  aria-label="favorite"
                >
                  ♥
                </button>
                <div className="video-card-body">
                  <h3>{gloss(vid.title, lang)}</h3>
                  <div className="video-tags">
                    {vid.dialects.map((d) => (
                      <span className="tag" key={d}>{v[d]}</span>
                    ))}
                    <span className="tag tag-level">{v[vid.level]}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}