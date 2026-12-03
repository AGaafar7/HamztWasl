'use client'

import Link from 'next/link'
import { useLanguage } from '@/i18n/LanguageContext.jsx'
import { gloss } from '@/i18n/gloss.js'

export default function ArticleReader({ article }) {
    const { t, lang } = useLanguage()
    const c = t.learn.culture
    const localePrefix = lang === 'en' ? '' : `/${lang}`

    const body = article.body?.ar || ''
    const wordCount = body.trim().split(/\s+/).filter(Boolean).length
    const minRead = Math.max(1, Math.round(wordCount / 200))

    const dateLocale = lang === 'ar' ? 'ar-EG' : lang === 'zh' ? 'zh-CN' : 'en-US'
    const formattedDate = new Date(article.publishedAt).toLocaleDateString(dateLocale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })

    return (
        <article className="article-reader">
            <Link href={`${localePrefix}/portal/culture`} className="back-link">
                ← {c.backToCulture}
            </Link>

            <header className="article-reader-head">
                <h1 className="article-reader-title">{gloss(article.title, lang)}</h1>
                <p className="article-reader-excerpt">{gloss(article.excerpt, lang)}</p>
                <div className="article-reader-meta">
                    <span>{c.by} <strong>{article.author}</strong></span>
                    <span>·</span>
                    <span>{c.publishedOn} {formattedDate}</span>
                    <span>·</span>
                    <span>{minRead} {c.minRead}</span>
                </div>
            </header>

            <div className="article-reader-body arabic" dir="rtl">
                {body.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                ))}
            </div>

            {article.sourceUrl && (
                <footer className="article-reader-foot">
                    <p>{c.articleFooter}</p>
                    <a
                        href={article.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-small"
                    >
                        {c.readOnLinkedIn} ↗
                    </a>
                </footer>
            )}
        </article>
    )
}