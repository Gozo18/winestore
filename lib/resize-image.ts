// Fotky se na webu servírují přímo z utfs.io (`unoptimized`), takže jejich
// velikost musíme upravit ještě v prohlížeči před nahráním.

export const PRODUCT_IMAGE_MAX_WIDTH = 800
export const BANNER_MAX_WIDTH = 1920

export function fitWidth(width: number, height: number, maxWidth: number) {
  if (width <= maxWidth) return { width, height }
  return { width: maxWidth, height: Math.round((height * maxWidth) / width) }
}

// Zmenší obrázek na `maxWidth` a převede do WebP. Když to prohlížeč neumí
// nebo výsledek není menší, vrátí původní soubor.
export async function resizeImage(file: File, maxWidth: number): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    })
    const { width, height } = fitWidth(bitmap.width, bitmap.height, maxWidth)

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) return file
    context.imageSmoothingQuality = "high"
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    )
    if (!blob || blob.size >= file.size) return file

    // Safari WebP neumí zapsat a vrátí PNG – příponu bereme z výsledku.
    const extension = blob.type.split("/")[1]
    const name = `${file.name.replace(/\.[^.]+$/, "")}.${extension}`
    return new File([blob], name, { type: blob.type })
  } catch {
    return file
  }
}
