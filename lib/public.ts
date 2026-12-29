import {href,match,split,slugOf,topicIds,translate,locales,routes,type Locale} from '@/content/routes'
import {leads,origin} from '@/content/site'
import {categoryByRoute,pageTitle as title} from '@/content/registry'
import {service,serviceIds} from '@/content/services'
import {listIds,checklist} from '@/content/lists'
import {text} from '@/messages/site'
import type {Post} from './demo-types'

export function resolve(segments:string[],all:Post[]){
 const {locale:l,path}=split(segments)
 const posts=all.filter(p=>p.locale===l&&p.published)
 let id=match(path)
 const slug=path.at(-1)??''
 const post=id===22?posts.find(p=>p.slug===slug):undefined
 const list=id===24?listIds.find(n=>slugOf(n)===slug):undefined
 const topic=id===21&&Object.hasOwn(topicIds,slug)?topicIds[slug]:undefined
 if((id===22&&!post)||(id===24&&!list)||(id===21&&!topic))id=0
 const heading=post?.title??title(l,list||topic||id||32)
 const lead=leads[id]
 const category=categoryByRoute(id)
 const description=post?.description|| (list?checklist(l,list).scope:category?translate(l,category.description):serviceIds.includes(id)?service(l,id).lead:lead?text(l,lead):`${heading}. ${text(l,'lead')}`)
 return {l,id,slug,heading,post,posts,list,topic,description}
}
export function alternatives(id:number,slug:string,all:Post[]){
 return Object.fromEntries(locales.filter(l=>id!==22||all.some(p=>p.published&&p.locale===l&&p.slug===slug)).map(l=>[l,origin+href(l,id,slug)]))
}
export function sitemapEntries(all:Post[]){
 const items:{url:string;alternates:{languages:Record<string,string>}}[]=[]
 function add(l:Locale,id:number,slug=''){
 items.push({url:origin+href(l,id,slug),alternates:{languages:alternatives(id,slug,all)}})
 }
 for(const l of locales){
 for(const id of Object.keys(routes).map(Number))if(![21,22,24,29,32].includes(id))add(l,id)
 for(const topic of Object.keys(topicIds))add(l,21,topic)
 for(const id of listIds)add(l,24,slugOf(id))
 }
 for(const p of all)if(p.published)add(p.locale,22,p.slug)
 return items
}
