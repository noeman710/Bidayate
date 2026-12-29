import {Fragment} from 'react'
import {href,slugOf,topicIds,type Locale} from '@/content/routes'
import {isHidden,pageTitle as title} from '@/content/registry'
import {destinationForArticle,destinationForService} from '@/content/destinations'
import {checklist,listIds} from '@/content/lists'
import {stages,service} from '@/content/services'
import {pageSize,covers} from '@/content/site'
import {questions,text} from '@/messages/site'
import type {Post} from '@/lib/demo-types'
import {Consult,Share} from '../ui/Actions'
import {Cards,Jump,postCard,Links} from '../sections/Blocks'
import {PageHero} from '../sections/PageHero'
import {Button} from '../ui/Button'
import {AnchorLink} from '../ui/AnimatedTextLink'
import {Pagination} from '../ui/Notice'
import {Decision,Tasks} from './Decisions'
import {SectionWrapper} from '../layout/Grid'
import {Filters,Answers,type Query} from './Filters'

type Props={l:Locale;id:number;query:Query;posts:Post[];slug:string;heading:string;list?:number;topic?:number;post?:Post}
function Article({l,posts,post:p}:{l:Locale;posts:Post[];post:Post}){
 const sections=p.body.trim().split(/\n\s*\n/).map(part=>part.split('\n'))
 const others=posts.filter(post=>post.id!==p.id)
 const next=others.find(post=>post.topic===p.topic)??others[0]
 const isStudy=p.service===7
 return <>
 <PageHero l={l} id={22} variant="article" topic={p.topic} heading={p.title} lead={p.description} media={p.cover} alt={p.alt} updatedAt={p.updatedAt}/>
 <SectionWrapper as="article" layout="aside" className="article">
 <nav className="contents" aria-label={text(l,'contents')}><h2>{text(l,'contents')}</h2>
 {sections.map(([heading],i)=><AnchorLink key={i} href={`#part-${i}`}>{heading}</AnchorLink>)}</nav>
 <div className="reader stack">
 {sections.map(([heading,...body],i)=><Fragment key={i}><h2 id={`part-${i}`}>{heading}</h2>{body.map((paragraph,j)=><p key={j}>{paragraph}</p>)}</Fragment>)}
 {p.sources&&<p className="source" dir="auto">{p.sources}</p>}
 <Share l={l}/>
 {isStudy?<Decision l={l} id={7} options={stages(l,7)} question={service(l,7).question} tips={service(l,7).tips} list={checklist(l,7)}/>:<div><Consult l={l} intent={{purpose:String(p.service),destination:destinationForArticle(p.slug)??destinationForService(p.service)}}/></div>}
 <h2>{text(l,'related')}</h2><Links l={l} ids={[p.service]}>
 {!listIds.includes(p.service)&&<Jump l={l} id={23}/>}
 {next&&<Jump l={l} id={22} slug={next.slug}>{next.title}</Jump>}</Links></div></SectionWrapper></>
}
export function Resources({l,id,query,slug,posts,post,heading,list,topic}:Props){
 const term=(query.q??'').trim().toLocaleLowerCase(l)
 const matches=(s:string)=>s.toLocaleLowerCase(l).includes(term)
 const empty=<div className="intro empty"><p aria-hidden="true">{text(l,'empty')}</p><Jump l={l} id={id===21?20:id} label="reset"/></div>
 if(post)return <Article l={l} post={post} posts={posts}/>
 if(list){
 const data=checklist(l,list)
 return <><PageHero l={l} id={id} variant="functional" heading={`${title(l,24)}: ${heading}`} lead={data.scope} aside={<div className="reader"><Tasks key={list} l={l} id={list} list={data} initial={query.role} stage={query.stage}/></div>}/></>
 }
 if(id===30||id===31)return <PageHero l={l} id={id} variant="functional" heading={heading} lead={text(l,'draft')} aside={<div className="reader stack policy">
 <h2>{text(l,id===30?'privateData':'responsibilities')}</h2>
 <p>{text(l,id===30?'privacy':'terms')}</p>{id===31&&<p>{text(l,'authority')}</p>}
 <div className="actions" data-closing="legal"><Button href={href(l,28)}>{text(l,'resume')}</Button><Jump l={l} id={27}/></div></div>}/>
 if(id===25){
 const keys=questions.filter(([,q,a,n])=>(!query.topic||query.topic===String(n))&&matches(text(l,q)+' '+text(l,a))).map(([k])=>k)
 return <PageHero l={l} id={id} variant="functional" heading={heading} lead={text(l,'faqIntro')} aside={<div className="reader">
 <Filters l={l} query={query} id={id} count={keys.length} options={Object.fromEntries(questions.map(([,,,n])=>[n,title(l,n)]))}/>
 {keys.length?<Answers l={l} query={query} keys={keys}/>:empty}
 </div>}/>
 }
 if(id===23){
 const lists=listIds.map(n=>({n,...checklist(l,n)}))
 const roles=Object.fromEntries(lists.flatMap(({roles})=>Object.entries(roles).map(([k,r])=>[k,r.label])))
 const items=lists.filter(({n,roles})=>(!query.topic||query.topic===String(n))&&(!query.role||Object.hasOwn(roles,query.role))).map(({n,scope,roles})=>({
 url:href(l,24,slugOf(n))+(query.role?`?role=${encodeURIComponent(query.role)}`:''),
 name:title(l,n),detail:scope+' '+Object.values(roles).map(r=>r.label).join(' / '),image:covers[n]
 }))
 return <><PageHero l={l} id={id} variant="minimal" heading={heading} lead={text(l,'listIntro')}/>
 <Filters l={l} id={id} count={items.length} options={Object.fromEntries(listIds.map(n=>[n,title(l,n)]))} roles={roles} query={query}/>
 {items.length?<Cards aboveFold items={items}/>:empty}</>
 }
 const selected=topic?slug:query.topic
 const ordered=[...posts].sort((x,y)=>Number(isHidden(x.service))-Number(isHidden(y.service)))
 const filtered=ordered.filter(p=>(!selected||p.topic===selected)&&matches([p.title,p.description,p.body].join(' ')))
 const pages=Math.ceil(filtered.length/pageSize)
 const page=Math.max(1,Math.min(pages,Math.floor(Number(query.page))||1))
 const items=filtered.slice((page-1)*pageSize,page*pageSize)
 const options=Object.fromEntries(Object.entries(topicIds).map(([k,n])=>[k,title(l,n)]))
 return <><PageHero l={l} id={id} variant="minimal" heading={heading} lead={text(l,'blogIntro')}/>
 <Filters l={l} id={id} count={filtered.length} slug={topic?slug:undefined} options={options} query={query}/>
 {items.length?<Cards aboveFold items={items.map(postCard)}/>:empty}
 {pages>1&&<Pagination label={title(l,20)} page={page} pages={pages} format={n=>new Intl.NumberFormat(l).format(n)}
 href={n=>href(l,id,slug)+'?'+new URLSearchParams({q:query.q??'',topic:selected??'',page:String(n)})}/>}
 {topic?<Links l={l} ids={[topic,20]}/>:<div className="links">{Object.keys(options).map(k=><Jump key={k} l={l} id={21} slug={k}>{options[k]}</Jump>)}</div>}
 </>
}
