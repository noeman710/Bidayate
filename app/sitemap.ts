import {getPosts} from '@/lib/demo'
import {sitemapEntries} from '@/lib/public'
export const dynamic='force-dynamic'
export default function sitemap(){return sitemapEntries(getPosts())}
