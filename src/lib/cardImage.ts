export const CARD_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif'
export const CARD_IMAGE_LIMIT = 3 * 1024 * 1024

export function isCardImage(value: unknown): value is string {
  return typeof value === 'string' &&
    value.length <= Math.ceil(CARD_IMAGE_LIMIT / 3) * 4 + 32 &&
    /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
}

export function readCardImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const source = reader.result
      if (!isCardImage(source)) {
        reject(new Error('Unsupported image'))
        return
      }
      const picture = new Image()
      picture.onload = () => resolve(source)
      picture.onerror = () => reject(new Error('Invalid image'))
      picture.src = source
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
