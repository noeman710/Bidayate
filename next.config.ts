import type {NextConfig} from "next"
const config: NextConfig = {
  trailingSlash:true,
  devIndicators:false,
  images:{qualities:[75,85]},
  poweredByHeader:false,
  experimental:{optimizePackageImports:["iconsax-reactjs"]},
  async headers(){return [{source:"/:path*",headers:[{key:"X-Robots-Tag",value:"noindex, nofollow"}]}]}
}
export default config
