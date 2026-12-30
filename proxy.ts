import {NextResponse,type NextRequest} from 'next/server'
import {getPosts} from '@/lib/demo'
import {resolve} from '@/lib/public'
import {isPreview} from '@/lib/preview'

// Set the status before any RSC streaming, retaining the localized HTML shell.
export function proxy(request:NextRequest){
 const path=request.nextUrl.pathname.split('/').filter(Boolean)
 if(isPreview(path))return NextResponse.next()
 const {l,id}=resolve(path,path.includes('blog')?getPosts():[])
 if(id && id!==32)return NextResponse.next()
 const target=request.nextUrl.clone()
 // Production Next handles /404 itself. Use a locale segment internally
 // even for English so the catch-all renders the same recovery view.
 target.pathname=`/${l}/404/`
 return NextResponse.rewrite(target,{status:404})
}
export const config={matcher:['/((?!api/|admin/|_next/|photos/|images/|bidayate.svg|bidayate-light.svg|sitemap.xml|favicon.ico).*)']}
