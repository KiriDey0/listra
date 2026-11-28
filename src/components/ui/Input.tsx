import { TextArea, TextField } from '@kiridey/orbit-ui'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

export function Input({ 'aria-label': label, autoFocus, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <TextField label={label ?? props.placeholder ?? ''} {...props} data-orbit-autofocus={autoFocus ? '' : undefined} />
}

export function Textarea({ 'aria-label': label, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <TextArea label={label ?? props.placeholder ?? ''} {...props} />
}

export function LabeledInput({
  caption,
  'aria-label': label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { caption?: string }) {
  return <TextField label={caption ?? label ?? ''} aria-label={label} {...props} />
}
