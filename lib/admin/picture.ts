import { coverUpload } from "@/content/photos";

export type PictureProblem = "type" | "size" | "unreadable";
export type Picture = { src: string } | { problem: PictureProblem };

/**
 * Turns a chosen file into a web-sized JPEG, as text that can be stored in `Post.cover`.
 * Redrawing it also removes hidden details such as where the photo was taken.
 */
export async function readPicture(file: File): Promise<Picture> {
  if (!coverUpload.types.some((type) => type === file.type)) return { problem: "type" };
  if (file.size > coverUpload.maxMegabytes * 1024 * 1024) return { problem: "size" };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { problem: "unreadable" };
  }
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d")!;
  try {
    for (const { side, quality } of coverUpload.attempts) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      // JPEG has no transparency.
      pen.fillStyle = "white";
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const src = canvas.toDataURL("image/jpeg", quality);
      if (src.length <= coverUpload.maxStored) return { src };
    }
    return { problem: "size" };
  } finally {
    bitmap.close();
  }
}
