import { notFound } from 'next/navigation'
import { fetchCultureArticleBySlug } from '@/lib/queries/culture'
import ArticleReader from './ArticleReader'

export default async function CultureArticlePage({ params }) {
    const { slug } = await params
    const article = await fetchCultureArticleBySlug(slug)
    if (!article) notFound()
    return <ArticleReader article={article} />
}