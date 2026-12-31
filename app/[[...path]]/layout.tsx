import "@/styles/global.css";
import "@/styles/controls.css";
import "@/styles/public.css";
import "@/styles/editorial.css";
import "@/styles/home-hero.css";
import "@/styles/dial.css";
import "@/styles/home-services.css";
import "@/styles/home-business.css";
import "@/styles/home-about.css";
import "@/styles/destinations.css";
import "@/styles/blog.css";
import "@/styles/process.css";
import "@/styles/sitemap.css";
import "@/styles/not-found.css";
import "@/styles/airplane.css";
import "@/styles/pages.css";
import "@/styles/footer.css";
import "@/styles/wave.css";
import "@/styles/loader.css";
import dynamic from "next/dynamic";
import type { CSSProperties } from "react";
import { Overlays } from "@/components/layout/Overlays";
import { split, match } from "@/content/routes";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Shell";
import { Airplane } from "@/components/layout/airplane/Airplane";
import { Loader } from "@/components/layout/Loader";
import { PageContainer } from "@/components/layout/Grid";
import { Motion } from "@/components/sections/Story";
import { ScrollReveal } from "@/components/sections/ScrollReveal";
import { motionVariables } from "@/lib/motion";

const GridOverlay =
  process.env.NODE_ENV === "development" ? dynamic(() => import("@/components/layout/GridOverlay")) : null;

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ path?: string[] }>;
}) {
  const { locale: l, path } = split((await params).path ?? []);
  return (
    <html lang={l} dir={l === "ar" ? "rtl" : "ltr"} style={motionVariables as CSSProperties}>
      <body className="site">
        <Loader />
        <Overlays key={`${l}/${path.join("/")}`}>
          <Header l={l} />
          <PageContainer as="main" className="public" id="main" tabIndex={-1}>
            {children}
          </PageContainer>
          <Footer l={l} page={match(path)} year={new Date().getFullYear()} />
        </Overlays>
        <Motion enabled={match(path) !== 28} />
        <ScrollReveal />
        <Airplane key={path.join("/")} />
        {GridOverlay && <GridOverlay />}
      </body>
    </html>
  );
}
