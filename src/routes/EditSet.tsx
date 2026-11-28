import { Container, PageHeader, SelectField, SortableList } from '@kiridey/orbit-ui'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Button, IconButton } from '../components/ui/Button'
import { IconClose, IconPlus, IconShuffle, IconTrash } from '../components/ui/Icon'
import { Textarea, LabeledInput } from '../components/ui/Input'
import { ImportModal } from '../components/ImportModal'
import { CardImageDialog } from '../components/CardImageDialog'
import { CardPicture } from '../components/study/CardPicture'
import { Modal } from '../components/ui/Modal'
import { blankSet, blankTerm, getSet, saveSet } from '../store/sets'
import { LANGUAGES } from '../lib/tts'
import type { StudySet, Term } from '../lib/types'

const languageOptions = LANGUAGES.map(({ code, label }) => ({ value: code, label }))

export default function EditSet() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const fromQuizlet = !id && search.get('import') === 'quizlet'
  const [set, setSet] = useState<StudySet | null>(() => (id ? null : blankSet()))
  const [importOpen, setImportOpen] = useState(fromQuizlet)
  const [error, setError] = useState('')
  const [imageId, setImageId] = useState<string>()
  const [reorderOpen, setReorderOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    void getSet(id).then((found) => setSet(found ?? blankSet()))
  }, [id])

  const filledCount = useMemo(
    () => set?.terms.filter((t) => t.term.trim() && t.definition.trim()).length ?? 0,
    [set],
  )

  if (!set) return <Page />

  const imageTerm = set.terms.find((term) => term.id === imageId)
  const patch = (changes: Partial<StudySet>) => setSet((previous) => previous && ({ ...previous, ...changes }))

  const patchTerm = (termId: string, changes: Partial<Term>) =>
    setSet((previous) => previous && ({
      ...previous, terms: previous.terms.map((t) => t.id === termId ? { ...t, ...changes } : t),
    }))

  const removeTerm = (termId: string) =>
    patch({ terms: set.terms.filter((t) => t.id !== termId) })

  const addTerm = () => patch({ terms: [...set.terms, blankTerm()] })

  const submit = async () => {
    if (!set.title.trim()) {
      setError(fromQuizlet ? 'Введи название набора.' : 'Give your set a title.')
      return
    }
    if (filledCount < 2) {
      setError(fromQuizlet ? 'Добавь хотя бы две карточки с двумя заполненными сторонами.' : 'Add at least two terms with both a term and a definition.')
      return
    }
    const saved = await saveSet(set)
    navigate(`/set/${saved.id}`)
  }

  return (
    <Page width="max-w-[1100px]">
      <PageHeader
        title={fromQuizlet ? 'Новый набор' : id ? 'Edit set' : 'Create a new study set'}
        actions={
          <>
            <Button variant="secondary" onClick={() => setImportOpen(true)}>{fromQuizlet ? 'Импорт' : 'Import'}</Button>
            <Button onClick={submit}>{fromQuizlet ? 'Сохранить' : id ? 'Done' : 'Create'}</Button>
          </>
        }
      />

      <div className="mt-8 space-y-5">
        <LabeledInput
          value={set.title}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder={fromQuizlet ? 'Предмет, тема или глава' : 'Subject, chapter, unit'}
          caption={fromQuizlet ? 'Название' : 'Title'}
          aria-label={fromQuizlet ? 'Название набора' : 'Set title'}
        />
        <Textarea
          rows={2}
          value={set.description}
          onChange={(e) => patch({ description: e.target.value })}
          placeholder="Add a description..."
          aria-label="Set description"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Term language"
            value={set.termLang}
            options={languageOptions}
            onChange={(event) => patch({ termLang: event.target.value })}
          />
          <SelectField
            label="Definition language"
            value={set.defLang}
            options={languageOptions}
            onChange={(event) => patch({ defLang: event.target.value })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => setReorderOpen(true)} disabled={set.terms.length < 2}>Reorder cards</Button>
          <Button variant="ghost" size="sm" onClick={() => patch({ terms: [...set.terms].reverse() })} icon={<IconShuffle />}>Reverse order</Button>
        </div>
      </div>

      <ol className="mt-6 space-y-3">
        {set.terms.map((term, index) => (
          <li key={term.id}>
            <Container padded={false}>
              <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[var(--orbit-line)] px-4 py-1.5">
                <span className="text-sm font-semibold oq-text-soft">{index + 1}</span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setImageId(term.id)}>{term.image ? 'Edit image' : 'Add image'}</Button>
                  <IconButton label={`Remove term ${index + 1}`} size="sm" onClick={() => removeTerm(term.id)} disabled={set.terms.length <= 1}>
                    <IconTrash width={16} height={16} />
                  </IconButton>
                </div>
              </div>
              <div className="grid gap-6 px-5 py-4 sm:grid-cols-2">
                <LabeledInput
                  value={term.term}
                  onChange={(e) => patchTerm(term.id, { term: e.target.value })}
                  caption="Term"
                  placeholder="Enter term"
                  aria-label={`Term ${index + 1}`}
                />
                <LabeledInput
                  value={term.definition}
                  onChange={(e) => patchTerm(term.id, { definition: e.target.value })}
                  caption="Definition"
                  placeholder="Enter definition"
                  aria-label={`Definition ${index + 1}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && index === set.terms.length - 1) addTerm()
                  }}
                />
              </div>
              <CardPicture source={term.image} className="mx-5 mb-4 max-h-28 max-w-[calc(100%-2.5rem)] rounded-lg object-contain" />
            </Container>
          </li>
        ))}
      </ol>

      <Button variant="secondary" block className="mt-4" onClick={addTerm} icon={<IconPlus />}>Add a card</Button>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-3 rounded-lg bg-coral-soft px-4 py-3 text-sm font-semibold text-[var(--orbit-danger)]"
        >
          {error}
          <IconButton label="Dismiss" size="sm" onClick={() => setError('')}>
            <IconClose width={16} height={16} />
          </IconButton>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button size="lg" onClick={submit}>
          {fromQuizlet ? 'Сохранить набор' : id ? 'Save changes' : 'Create set'}
        </Button>
      </div>

      {imageTerm && (
        <CardImageDialog
          source={imageTerm.image}
          onChange={(image) => patchTerm(imageTerm.id, { image })}
          onClose={() => setImageId(undefined)}
        />
      )}
      <Modal open={reorderOpen} onClose={() => setReorderOpen(false)} title="Reorder cards"
        footer={<Button onClick={() => setReorderOpen(false)}>Done</Button>}>
        <SortableList
          label="Cards"
          items={set.terms.map((term, index) => ({ id: term.id, label: term.term || `Card ${index + 1}` }))}
          onReorder={(items) => {
            const terms = new Map(set.terms.map((term) => [term.id, term]))
            patch({ terms: items.flatMap(({ id: termId }) => terms.get(termId) ?? []) })
          }}
        />
      </Modal>

      <ImportModal
        fromQuizlet={fromQuizlet}
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={(terms) =>
          patch({
            terms: [...set.terms.filter((t) => t.term.trim() || t.definition.trim()), ...terms],
          })
        }
      />
    </Page>
  )
}
