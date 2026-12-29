import type {ReactNode} from 'react'
import Link from 'next/link'
import {PageHero,Photo} from './PageHero'
import {service} from '@/content/services'
import {groups,href,slugOf,translate,type Locale} from '@/content/routes'
import {isHidden,legacyServices,pageTitle as title,registry} from '@/content/registry'
import {destinationByRoute,destinations} from '@/content/destinations'
import {covers,related,socialProof} from '@/content/site'
import {text,contacts,questions,type Key} from '@/messages/site'
import type {Post} from '@/lib/demo-types'
import {Icon} from '../ui/Icon'
import {Consult,DestinationLink} from '../ui/Actions'
import {HowItWorksSection} from './process/HowItWorksSection'
import {HomeHero} from './hero/HomeHero'
import {AnimatedTextLink} from '../ui/AnimatedTextLink'
import {ResponsiveGrid,SectionWrapper} from '../layout/Grid'
import {BlogPreviewSection} from './blog/BlogPreviewSection'
import {FaqSection} from './FaqSection'
import {DestinationsSection} from './destinations/DestinationsSection'
import {AboutSection} from './AboutSection'
import {ServiceDialSection} from './dial/ServiceDialSection'
type Local={l:Locale}
export function Jump({l,id,label,slug,children,emphasis=false}:{id:number;label?:Key;slug?:string;children?:string;emphasis?:boolean}&Local){
 return <AnimatedTextLink className="jump" variant={emphasis?'emphasis':'default'} href={href(l,id,slug)}>{children??(label?text(l,label):title(l,id))}</AnimatedTextLink>
}
export function Links({l,ids,children}:{ids:number[];children?:ReactNode}&Local){
 return <div className="links">{ids.map(id=><Jump key={id} l={l} id={id}/>)}{children}</div>
}
export function Feature({heading,lead,children,images}:{heading:string;lead:string;children:ReactNode;images:string[]}){
 return <SectionWrapper layout="grid" className="feature split">
 <div className="copy"><h2>{heading}</h2><p>{lead}</p>{children}</div>
 <div className={images.length>1?'mosaic':'frame'}>{images.map(name=><Photo key={name} name={name}/>)}</div>
 </SectionWrapper>
}
export function Directory({l,ids,destination}:{ids:readonly number[];destination?:string}&Local){
 return <ResponsiveGrid className={`directory ${groups[ids[0]]?'categories':'pathways'}`}>{ids.map(id=><article key={id}>
 <div className="dir-head"><h2>{destination?<DestinationLink l={l} id={id} destination={destination}>{title(l,id)}</DestinationLink>:<AnimatedTextLink href={href(l,id)}>{title(l,id)}</AnimatedTextLink>}</h2><Photo name={covers[id]}/></div>
 {groups[id]?<Links ids={groups[id]} l={l}/>:<p>{service(l,id).lead}</p>}
 </article>)}</ResponsiveGrid>
}
export function Categories({l,nested=false}:{nested?:boolean}&Local){
 const Heading=nested?'h3':'h2'
 return <ResponsiveGrid className="directory categories">{registry.map(category=><article key={category.id} data-category={category.id}>
 <div className="dir-head"><Heading><AnimatedTextLink href={href(l,category.route)}>{translate(l,category.label)}</AnimatedTextLink></Heading><Photo name={category.photo}/></div>
 <p>{translate(l,category.description)}</p>
 <Links ids={[...category.links]} l={l}/>
 </article>)}</ResponsiveGrid>
}
export type Card={url:string;image:string;name:string;detail?:string;alt?:string}
export function postCard(p:Post):Card{return {url:href(p.locale,22,p.slug),image:p.cover,name:p.title,detail:p.description,alt:p.alt}}
export function Cards({items,aboveFold=false}:{items:Card[];aboveFold?:boolean}){
 return <ResponsiveGrid className="cards">{items.map((c,i)=><Link key={c.url} href={c.url}>
 <Photo name={c.image} alt={c.alt} eager={aboveFold&&i<3}/><h3>{c.name}</h3>{c.detail&&<p>{c.detail}</p>}</Link>)}</ResponsiveGrid>
}
const team=socialProof.team
export function Home({l,posts}:Local&{posts:Post[]}){
 return <>
 <HomeHero l={l}/>
 <ServiceDialSection l={l}/>
 <DestinationsSection l={l}/>
 <HowItWorksSection l={l}/>
 <AboutSection l={l}/>
 <BlogPreviewSection l={l} posts={posts}/>
 <FaqSection l={l} keys={questions.slice(0,5).map(([key])=>key)}/>
 </>
}
export function Overview({l,id,posts}:Local&{id:number;posts:Post[]}){
 const base={l,id,heading:title(l,id)}
 const place=destinationByRoute(id)
 if(place)return <>
 <PageHero {...base} variant="immersive" media={place.photo} lead={text(l,place.lead)}><Consult l={l} intent={{destination:place.id}} showArrow/></PageHero>
 <Directory l={l} ids={place.services} destination={place.id}/>
 <SectionWrapper layout="grid" className="editorial"><div className="stack"><h2>{text(l,'prepare')}</h2><p>{text(l,'a1')}</p><Links l={l} ids={related[id]??[]}/></div>
 <Cards items={posts.filter(p=>place.services.includes(p.service)).sort((x,y)=>Number(place.articles.includes(y.slug))-Number(place.articles.includes(x.slug))).slice(0,2).map(postCard)}/></SectionWrapper></>
 const more=legacyServices.filter(item=>item.published).map(item=>item.route)
 switch(id){
 case 2:return <>
 <PageHero {...base} variant="split" media="office" lead={text(l,'servicesIntro')}>
 <div className="actions"><Consult l={l} intent={{purpose:'unsure'}} label="choose" showArrow/><Jump l={l} id={27} emphasis/></div>
 </PageHero>
 <Categories l={l}/>
 {more.length>0&&<SectionWrapper layout="grid" className="editorial"><h2>{text(l,'moreServices')}</h2><Links l={l} ids={more}/></SectionWrapper>}</>
 case 17:return <>
 <PageHero {...base} heading={text(l,'destinationsTitle')} variant="immersive" media={covers[17]} lead={text(l,'destinationsLead')}><Consult l={l} showArrow/></PageHero>
 {destinations.map(item=><Feature key={item.id} heading={title(l,item.route)} lead={text(l,item.lead)} images={[item.preview]}><Jump l={l} id={item.route} label={item.action} emphasis/></Feature>)}
 <SectionWrapper layout="grid" className="editorial"><div className="stack"><h2>{text(l,'otherCountry')}</h2><p>{text(l,'otherCountryLead')}</p></div>
 <div className="stack"><div><Consult l={l} label="elsewhere" showArrow/></div><Links l={l} ids={registry.filter(c=>c.travels).map(c=>c.route)}/></div></SectionWrapper></>
 case 19:return <><PageHero {...base} variant="minimal" lead={text(l,'guideLead')}/>
 <Cards aboveFold items={posts.filter(p=>!isHidden(p.service)).slice(0,3).map(postCard)}/>
 <SectionWrapper layout="grid" className="editorial"><h2>{text(l,'guides')}</h2><Links l={l} ids={related[id]}><Jump l={l} id={21} slug="family">{title(l,6)}</Jump><Jump l={l} id={24} slug={slugOf(6)} label="familyList"/></Links></SectionWrapper></>
 case 26:return <>
 <PageHero {...base} variant="immersive" media={team.enabled?team.photo:'office'} lead={text(l,'office')}/>
 <Feature heading={text(l,'priorities')} lead={text(l,'approach')} images={[team.enabled?'office':'campus','hero','documents']}><p>{text(l,'authority')}</p><Links l={l} ids={related[id]}/></Feature></>
 case 27:return <PageHero {...base} variant="split" media="phone" lead={text(l,'demo')}><h2>{text(l,'address')}</h2>
 <div className="methods" aria-describedby="contact-status">
 <p id="contact-status">{text(l,'pending')}</p>
 {contacts.map(([k,icon])=><div key={k} id={k}><Icon name={icon}/><span>{text(l,k)}</span></div>)}</div>
 <Jump l={l} id={25} emphasis/></PageHero>
 }
}
