import Image from "next/image";

const focus: Record<string, string> = { family: "55% 20%", study: "40% 35%", phone: "35% 20%", street: "50% 70%", hero: "70% 25%" };

export function ArticleImage({ cover, alt, sizes }: { cover: string; alt: string; sizes: string }) {
  return (
    <div className="article-image">
      <Image src={`/photos/${cover}.jpg`} alt={alt} fill sizes={sizes} style={{ objectPosition: focus[cover] ?? "50% 50%" }} />
    </div>
  );
}
