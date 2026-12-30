import {PageHero} from './PageHero'
import {groups,href,slugOf,type Locale} from '@/content/routes'
import {isHidden,legacyServices,pageTitle as title,registry} from '@/content/registry'
import {destinationByRoute,destinations} from '@/content/destinations'
import {related} from '@/content/site'
import {text,questions} from '@/messages/site'
import type {Post} from '@/lib/demo-types'
import {Consult} from '../ui/Actions'
import {Button} from '../ui/Button'
import {HowItWorksSection} from './process/HowItWorksSection'
import {HomeHero} from './hero/HomeHero'
import {HomeServices} from "./HomeServices"
import {AnimatedTextLink} from '../ui/AnimatedTextLink'
import {BlogPreviewSection} from './blog/BlogPreviewSection'
import {FaqSection} from './FaqSection'
import {DestinationsSection} from './destinations/DestinationsSection'
import {AboutSection} from './AboutSection'
import {ServiceDialSection} from './dial/ServiceDialSection'
import {CategoryShowcase} from './inner/CategoryShowcase'
import {Chips,ContactSection,IndexSection,Invite,Related,Spotlight,TileSection,tileFor} from './inner/Sections'
type Local={l:Locale}
const jump=(l:Locale,id:number)=><AnimatedTextLink className="jump" variant="emphasis" href={href(l,id)}>{title(l,id)}</AnimatedTextLink>
export function Home({l,posts}:Local&{posts:Post[]}){
 return <>
 <HomeHero l={l}/>
 <HomeServices l={l}/>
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
 if(place){
 const intent={destination:place.id}
 const guides=posts.filter(p=>place.services.includes(p.service)).sort((x,y)=>Number(place.articles.includes(y.slug))-Number(place.articles.includes(x.slug)))
 return <>
 <PageHero {...base} heading={text(l,'spain')} lead={text(l,place.lead)}><div className="actions"><Consult l={l} intent={intent} showArrow/>{jump(l,23)}</div></PageHero>
 <IndexSection l={l} heading={text(l,'spainSection')} lead={text(l,'spainBody')} ids={place.services} destination={place.id}/>
 <HowItWorksSection l={l} intent={intent}/>
 <BlogPreviewSection l={l} posts={guides} chosen="blogTitle"/>
 <Related l={l} ids={related[id]??[]}/>
 <FaqSection l={l} keys={['countries','prepare','approval','appointment']}/>
 </>
 }
 const more=legacyServices.filter(item=>item.published).map(item=>item.route)
 switch(id){
 case 2:return <>
 <PageHero {...base} heading={text(l,'servicesTitle')} lead={text(l,'servicesLead')}>
 <div className="actions"><Consult l={l} intent={{purpose:'unsure'}} showArrow/>{jump(l,27)}</div>
 </PageHero>
 <CategoryShowcase l={l}/>
 <TileSection l={l} heading={text(l,'moreServices')} items={more.map(n=>tileFor(l,n))}/>
 <HowItWorksSection l={l}/>
 <Invite heading={text(l,'unsureService')} lead={text(l,'unsureServiceLead')}>
 <Consult l={l} showArrow/>
 </Invite>
 <FaqSection l={l} keys={['services','prepare','unsure','helper']}/>
 </>
 case 17:return <>
 <PageHero {...base} heading={text(l,'exploreDestinations')} lead={text(l,'destinationsLead')}><div className="actions"><Consult l={l} showArrow/>{jump(l,3)}</div></PageHero>
 <DestinationsSection l={l} index/>
 {destinations.slice(0,1).map(item=><Spotlight key={item.id} heading={title(l,item.route)} lead={text(l,item.lead)} image={item.preview}>
 <div className="actions"><Button href={href(l,item.route)} showArrow>{text(l,item.action)}</Button></div></Spotlight>)}
 <HowItWorksSection l={l}/>
 <Invite heading={text(l,'otherCountry')} lead={text(l,'otherCountryLead')}>
 <Consult l={l} label="elsewhere" showArrow/>
 <Chips items={registry.filter(c=>c.travels).map(c=>({href:href(l,c.route),name:title(l,c.route)}))}/>
 </Invite>
 <FaqSection l={l} keys={['services','prepare','approval','language']}/>
 </>
 case 19:return <>
 <PageHero {...base} heading={text(l,'resourcesTitle')} lead={text(l,'guideLead')}><div className="actions"><Button href={href(l,20)} showArrow>{text(l,'menuResourcesAction')}</Button>{jump(l,23)}</div></PageHero>
 <TileSection l={l} tall heading={text(l,'guides')} items={groups[19].map(n=>tileFor(l,n))}/>
 <BlogPreviewSection l={l} posts={posts.filter(p=>!isHidden(p.service))}/>
 <Invite heading={text(l,'prepare')} lead={text(l,'a1')}>
 <Button href={href(l,24,slugOf(6))} showArrow>{text(l,'familyList')}</Button>
 <Chips items={[{href:href(l,21,'family'),name:title(l,6)},{href:href(l,2),name:text(l,'explore')}]}/>
 </Invite>
 <FaqSection l={l} keys={['services','prepare','next','unsure']}/>
 </>
 case 26:return <>
 <PageHero {...base} heading={text(l,'aboutTitle')} lead={text(l,'aboutLead')}><div className="actions"><Consult l={l} showArrow/>{jump(l,27)}</div></PageHero>
 <AboutSection l={l} own={{heading:text(l,'aboutWho'),lead:text(l,'aboutWhoText'),action:<AnimatedTextLink className="jump" variant="emphasis" href={href(l,2)}>{text(l,'explore')}</AnimatedTextLink>}}/>
 <ServiceDialSection l={l}/>
 <HowItWorksSection l={l}/>
 <FaqSection l={l} keys={['services','approval','next','language']}/>
 </>
 case 27:return <>
 <PageHero {...base} heading={text(l,'contactTitle')} lead={text(l,'contactLead')}><div className="actions"><Consult l={l} showArrow/>{jump(l,25)}</div></PageHero>
 <ContactSection l={l}><Consult l={l} inverse showArrow/></ContactSection>
 <HowItWorksSection l={l}/>
 <FaqSection l={l} keys={['next','appointment','helper','language']}/>
 </>
 }
}
