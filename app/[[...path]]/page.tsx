import {notFound} from 'next/navigation'
import type {Metadata} from 'next'
import {photoSrc} from '@/content/photos'
import {origin,covers} from '@/content/site'
import {href,sitemapRoute} from '@/content/routes'
import {text} from '@/messages/site'
import {getPosts} from '@/lib/demo'
import {alternatives,resolve} from '@/lib/public'
import {NotFoundView} from '@/components/templates/NotFoundView'
import {SitemapPage} from '@/components/templates/SitemapPage'
import {PageContent} from '@/components/sections/PageCTA'
import {closingFor} from '@/content/closing'
import {listIds} from '@/content/lists'
import {Home,Overview} from '@/components/sections/Blocks'
import {Service} from '@/components/templates/Service'
import {Resources} from '@/components/templates/Resources'
import {Consultation,Receipt} from '@/components/consultation/Flow'
import load from 'next/dynamic'
import {isPreview} from '@/lib/preview'

const Preview=process.env.NODE_ENV==='development'?load(()=>import('@/components/dev/ComponentPreview')):null

type Props={params:Promise<{path?:string[]}>;searchParams:Promise<Record<string,string|string[]|undefined>>}
export const dynamic='force-dynamic'
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const all=getPosts()
 const {l,id,post,slug,heading,description,seoTitle}=resolve((await params).path??[],all)
 const name=seoTitle||(id===1?text(l,'homeTitle'):`${post?.seoTitle||heading} | Bidayate`)
 const url=origin+href(l,id||32,slug)
 return {title:name,description,robots:{index:false,follow:false},
 alternates:id&&id!==32&&id!==29?{canonical:url,languages:alternatives(id,slug,all)}:undefined,
 openGraph:{title:name,description,url,locale:l,images:[`${origin}${photoSrc(post?.cover||covers[id]||'office')}`]}}
}
export default async function Page({params,searchParams}:Props){
 const path=(await params).path??[]
 if(Preview&&isPreview(path))return <Preview/>
 const page=resolve(path,getPosts())
 const {l,id,posts,post,list,topic}=page
 if(!id)notFound()
 const query=Object.fromEntries(Object.entries(await searchParams).map(([k,v])=>[k,Array.isArray(v)?v[0]:v]))
 return <PageContent key={`${l}/${id}/${page.slug}`} l={l} closing={closingFor(id,post,list,topic)}>
 {id===1?<Home l={l} posts={posts}/>:id===32?<NotFoundView l={l}/>:id===sitemapRoute?<SitemapPage l={l} posts={posts}/>:id===28?<Consultation locale={l} lists={listIds}/>:id===29?<Receipt locale={l} lists={listIds}/>:
 id>=3&&id<=16?<Service l={l} id={id} posts={posts} stage={query.stage}/>:
 (id>=20&&id<=25)||id>=30?<Resources {...page} query={query}/>:<Overview l={l} id={id} posts={posts}/>}</PageContent>
}
