import Image from "next/image";
import { photoFocus, photoSrc } from "@/content/photos";

export function ArticleImage({ cover, alt, sizes }: { cover: string; alt: string; sizes: string }) {
  return (
    <div className="article-image">
      <Image src={photoSrc(cover)} alt={alt} fill sizes={sizes} style={{ objectPosition: photoFocus(cover) }} />
    </div>
  );
}
