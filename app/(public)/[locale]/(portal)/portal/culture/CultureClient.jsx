'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/i18n/LanguageContext.jsx'
import { gloss } from '@/i18n/gloss.js'
import { youtubeThumbnail } from '@/lib/youtube.js'
import { toggleFavoriteAction } from '@/app/actions/favorites'

export default function CultureClient({ videos, articles, initialFavorites }) {
    const { t, lang } = useLanguage()
    const c = t.learn.culture
    const v = t.learn.videos
    const localePrefix = lang === 'en' ? '' : `/${lang}`

    const [tab, setTab] = useState('all') // 'all' | 'videos' | 'articles'
    const [favorites, setFavorites] = useState(initialFavorites)
    const [, startTransition] = useTransition()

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

    const showVideos = tab === 'all' || tab === 'videos'
    const showArticles = tab === 'all' || tab === 'articles'

    return (
        <section>
            <div className="section-head">
                <span className="eyebrow">{c.eyebrow}</span>
                <h1 className="page-title">{c.title}</h1>
                <p>{c.lede}</p>
            </div>

            <div className="culture-tabs">
                {['all', 'videos', 'articles'].map((key) => (
                    <button
                        key={key}
                        type="button"
                        className={`culture-tab ${tab === key ? 'active' : ''}`}
                        onClick={() => setTab(key)}
                    >
                        {key === 'all' && c.filterAll}
                        {key === 'videos' && c.filterVideos}
                        {key === 'articles' && c.filterArticles}
                    </button>
                ))}
            </div>

            {/* VIDEOS SECTION */}
            {showVideos && (
                <div className="culture-section">
                    {tab === 'all' && <h2 className="culture-section-title">{c.videosHeading}</h2>}

                    {videos.length === 0 ? (
                        <p className="portal-empty">{c.noVideos}</p>
                    ) : (
                        <div className="video-grid">
                            {videos.map((vid) => {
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
                </div>
            )}

            {/* ARTICLES SECTION */}
            {showArticles && (
                <div className="culture-section">
                    {tab === 'all' && <h2 className="culture-section-title">{c.articlesHeading}</h2>}

                    {articles.length === 0 ? (
                        <p className="portal-empty">{c.noArticles}</p>
                    ) : (
                        <div className="article-list">
                            {articles.map((a) => (
                                <Link
                                    key={a.id}
                                    href={`${localePrefix}/portal/culture/articles/${a.slug}`}
                                    className="article-card"
                                >
                                    <span className="article-icon" aria-hidden="true">📄</span>
                                    <div className="article-body">
                                        <h3 className="article-title">{gloss(a.title, lang)}</h3>
                                        <p className="article-excerpt">{gloss(a.excerpt, lang)}</p>
                                        <div className="article-meta">
                                            <span>{c.by} {a.author}</span>
                                            <span>·</span>
                                            <span>{new Date(a.publishedAt).toLocaleDateString(
                                                lang === 'ar' ? 'ar-EG' : lang === 'zh' ? 'zh-CN' : 'en-US',
                                                { year: 'numeric', month: 'short', day: 'numeric' }
                                            )}</span>
                                        </div>
                                    </div>
                                    <span className="article-go">→</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    )
}