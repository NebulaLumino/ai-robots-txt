import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
const openai = new OpenAI({ apiKey: process.env.DEEPSEEK_API_KEY || 'sk-48987c1a1dc246ecb1b52a01647e8b16', baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1' })
export async function POST(request: NextRequest) {
  try {
    const { websiteType, allowBlock, sitemapUrl, crawlerRules, pagination } = await request.json()
    if (!websiteType) return NextResponse.json({ error: 'Website type required' }, { status: 400 })
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'system', content: 'You are an expert in SEO technical configuration. Generate complete robots.txt files and detailed meta tag recommendations.' },
        { role: 'user', content: `Generate robots.txt and meta tag guidance for a ${websiteType}.\n\nAllow/Block Rules: ${allowBlock || 'Block /admin, /staging. Allow all public pages.'}\nSitemap URL: ${sitemapUrl || 'Not provided'}\nCrawler Rules: ${crawlerRules || 'Default (allow all crawlers)'}\nPagination Handling: ${pagination || 'Use canonical tags on paginated content'}\n\nProvide:\n1. Complete robots.txt file content\n2. Page-by-page meta tag recommendations (index/noindex, follow/nofollow)\n3. Canonical URL guidance\n4. hreflang tag recommendations for international sites` }],
      temperature: 0.7, max_tokens: 2500,
    })
    const response = completion.choices[0]?.message?.content
    if (!response) return NextResponse.json({ error: 'No response' }, { status: 500 })
    return NextResponse.json({ output: response })
  } catch (error) { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
