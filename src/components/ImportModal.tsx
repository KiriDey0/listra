import { useMemo, useRef, useState } from 'react'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'
import { Input, Textarea } from './ui/Input'
import {
  DEFAULT_IMPORT_OPTIONS,
  parseImport,
  type ImportOptions,
  type RowSeparator,
  type TermSeparator,
} from '../lib/parseImport'
import type { Term } from '../lib/types'
import { pluralize } from '../lib/format'

const TERM_CHOICES: Array<{ value: TermSeparator; label: string }> = [
  { value: 'tab', label: 'Tab' },
  { value: 'comma', label: 'Comma' },
  { value: 'dash', label: 'Dash' },
  { value: 'custom', label: 'Custom' },
]

const ROW_CHOICES: Array<{ value: RowSeparator; label: string }> = [
  { value: 'newline', label: 'New line' },
  { value: 'blankline', label: 'Blank line' },
  { value: 'semicolon', label: 'Semicolon' },
  { value: 'custom', label: 'Custom' },
]

const QUIZLET_TERM_CHOICES = [
  { value: 'tab', label: 'Табуляция' },
  { value: 'comma', label: 'Запятая' },
  { value: 'dash', label: 'Дефис' },
  { value: 'custom', label: 'Свой' },
] satisfies typeof TERM_CHOICES

const QUIZLET_ROW_CHOICES = [
  { value: 'newline', label: 'Новая строка' },
  { value: 'blankline', label: 'Пустая строка' },
  { value: 'semicolon', label: 'Точка с запятой' },
  { value: 'custom', label: 'Свой' },
] satisfies typeof ROW_CHOICES

function Radios<T extends string>({
  legend,
  value,
  choices,
  onChange,
}: {
  legend: string
  value: T
  choices: Array<{ value: T; label: string }>
  onChange: (value: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--oq-text-faint)]">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            onClick={() => onChange(choice.value)}
            aria-pressed={value === choice.value}
            className={
              'touch-target rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors active:bg-[var(--oq-surface-2)] ' +
              (value === choice.value
                ? 'border-indigo-oq bg-indigo-soft text-indigo-oq'
                : 'border-[var(--oq-line)] text-[var(--oq-text-soft)] hover:text-[var(--oq-text)]')
            }
          >
            {choice.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function ImportModal({
  open,
  onClose,
  onImport,
  fromQuizlet = false,
}: {
  open: boolean
  onClose: () => void
  onImport: (terms: Term[]) => void
  fromQuizlet?: boolean
}) {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<ImportOptions>(DEFAULT_IMPORT_OPTIONS)

  const [fileError, setFileError] = useState('')
  const [reading, setReading] = useState(false)
  const fileRequest = useRef(0)

  const preview = useMemo(() => parseImport(text, options), [text, options])
  const incomplete = fromQuizlet && preview.some((term) => !term.term || !term.definition)
  const close = () => {
    fileRequest.current++
    setReading(false)
    setFileError('')
    onClose()
  }

  const readFile = async (file: File) => {
    const request = ++fileRequest.current
    setFileError('')
    if (file.size > 2 * 1024 * 1024) {
      setReading(false)
      setFileError('Выбери текстовый файл размером до 2 МБ.')
      return
    }
    setReading(true)
    try {
      const content = await file.text()
      if (fileRequest.current === request) setText(content.replace(/^\uFEFF/, ''))
    } catch {
      if (fileRequest.current === request) setFileError('Файл не прочитался. Можно вставить текст вручную.')
    } finally {
      if (fileRequest.current === request) setReading(false)
    }
  }

  const commit = () => {
    if (preview.length === 0 || incomplete || reading) return
    onImport(preview)
    setText('')
    close()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={fromQuizlet ? 'Перенос из Quizlet' : 'Import terms'}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            {fromQuizlet ? 'Отмена' : 'Cancel'}
          </Button>
          <Button onClick={commit} disabled={preview.length === 0 || incomplete || reading}>
            {fromQuizlet
              ? 'Добавить в набор'
              : `Import ${preview.length > 0 ? pluralize(preview.length, 'term') : 'terms'}`}
          </Button>
        </>
      }
    >
      {fromQuizlet ? (
        <div className="mb-4 space-y-3 text-sm text-[var(--oq-text-soft)]">
          <p>Открой свой набор на сайте Quizlet. В меню набора выбери «Экспорт», затем скопируй текст и вставь его сюда.</p>
          <p>В экспорте удобнее выбрать табуляцию между полями и новую строку между карточками.</p>
          <label className="inline-flex flex-col gap-1.5 font-semibold">
            Или выбери текстовый файл
            <input
              type="file"
              accept=".txt,.tsv,text/plain,text/tab-separated-values"
              className="max-w-full text-sm"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0]
                event.currentTarget.value = ''
                if (file) void readFile(file)
              }}
            />
          </label>
          {reading && <p role="status">Читаю файл…</p>}
          {fileError && <p role="alert">{fileError}</p>}
        </div>
      ) : (
        <p className="mb-3 text-sm text-[var(--oq-text-soft)]">
          Paste your data below. Copying straight out of a spreadsheet already uses tabs and new lines.
        </p>
      )}
      <Textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={fromQuizlet ? 'cello\tвиолончель\nsheet music\tноты' : 'Word 1\tDefinition 1\nWord 2\tDefinition 2'}
        aria-label={fromQuizlet ? 'Текст из Quizlet' : 'Terms to import'}
        disabled={reading}
        className="font-mono"
      />

      <div className="mt-5 grid gap-5 sm:grid-cols-2" lang={fromQuizlet ? 'ru' : undefined}>
        <div className="space-y-3">
          <Radios
            legend={fromQuizlet ? 'Между полями' : 'Between term and definition'}
            value={options.termSeparator}
            choices={fromQuizlet ? QUIZLET_TERM_CHOICES : TERM_CHOICES}
            onChange={(termSeparator) => setOptions((o) => ({ ...o, termSeparator }))}
          />
          {options.termSeparator === 'custom' && (
            <Input
              value={options.customTerm ?? ''}
              onChange={(e) => setOptions((o) => ({ ...o, customTerm: e.target.value }))}
              placeholder="e.g. ::"
              aria-label={fromQuizlet ? 'Свой разделитель полей' : 'Custom term separator'}
            />
          )}
        </div>
        <div className="space-y-3">
          <Radios
            legend={fromQuizlet ? 'Между карточками' : 'Between rows'}
            value={options.rowSeparator}
            choices={fromQuizlet ? QUIZLET_ROW_CHOICES : ROW_CHOICES}
            onChange={(rowSeparator) => setOptions((o) => ({ ...o, rowSeparator }))}
          />
          {options.rowSeparator === 'custom' && (
            <Input
              value={options.customRow ?? ''}
              onChange={(e) => setOptions((o) => ({ ...o, customRow: e.target.value }))}
              placeholder="e.g. |"
              aria-label={fromQuizlet ? 'Свой разделитель карточек' : 'Custom row separator'}
            />
          )}
        </div>
      </div>

      {incomplete && (
        <p role="alert" className="mt-4 text-sm font-semibold text-[var(--oq-text)]">
          В некоторых строках не хватает термина или определения. Проверь разделители и текст.
        </p>
      )}
      {preview.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--oq-text-faint)]">
            {fromQuizlet ? `Предпросмотр · ${Math.min(preview.length, 40)} из ${preview.length}` : 'Preview'}
          </p>
          <div className="rounded-lg border border-[var(--oq-line)]">
            {preview.slice(0, 40).map((term, i) => (
              <div
                key={term.id}
                className={
                  'grid grid-cols-2 gap-4 px-4 py-2.5 text-sm ' +
                  (i % 2 ? 'bg-[var(--oq-bg)]' : '')
                }
              >
                <span className="truncate font-semibold">{term.term || '—'}</span>
                <span className="truncate text-[var(--oq-text-soft)]">{term.definition || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}
