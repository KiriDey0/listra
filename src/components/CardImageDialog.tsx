import { FileDropzone } from '@kiridey/orbit-ui'
import { useRef, useState } from 'react'
import { CARD_IMAGE_LIMIT, CARD_IMAGE_TYPES, readCardImage } from '../lib/cardImage'
import { CardPicture } from './study/CardPicture'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

export function CardImageDialog({ source, onChange, onClose }: {
  source?: string
  onChange: (source?: string) => void
  onClose: () => void
}) {
  const pending = useRef(0)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const close = () => {
    pending.current++
    onClose()
  }

  return (
    <Modal open onClose={close} title="Card image" footer={
      <>
        {source && (
          <Button variant="danger" onClick={() => { onChange(undefined); close() }}>Remove image</Button>
        )}
        <Button variant="ghost" onClick={close}>Close</Button>
      </>
    }>
      <CardPicture source={source} className="mb-4 max-h-40 max-w-full rounded-lg object-contain" />
      <FileDropzone
        label="Drop an image here"
        chooseLabel={source ? 'Change image' : 'Choose image'}
        description="JPEG, PNG, WebP or GIF up to 3 MB"
        accept={CARD_IMAGE_TYPES}
        maxBytes={CARD_IMAGE_LIMIT}
        disabled={reading}
        onFiles={async ([file], rejected) => {
          if (!file || rejected.length) {
            setError('Choose one supported image up to 3 MB.')
            return
          }
          const request = ++pending.current
          setReading(true)
          setError('')
          try {
            const image = await readCardImage(file)
            if (pending.current !== request) return
            onChange(image)
            close()
          } catch {
            if (pending.current !== request) return
            setReading(false)
            setError('The image could not be opened.')
          }
        }}
      />
      {reading && <p role="status">Reading the image…</p>}
      {error && <p role="alert" className="text-[var(--orbit-danger)]">{error}</p>}
    </Modal>
  )
}
