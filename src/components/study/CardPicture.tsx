import { isCardImage } from '../../lib/cardImage'

export function CardPicture({ source, className }: {
  source?: string
  className?: string
}) {
  if (!isCardImage(source)) return null
  return <img src={source} alt="" className={className} />
}
