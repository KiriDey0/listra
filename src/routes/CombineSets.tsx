import { Checkbox, Container, PageHeader, SearchField, TextField } from '@kiridey/orbit-ui'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { Button, ButtonLink } from '../components/ui/Button'
import { useAsync } from '../hooks/useAsync'
import { getSet, listSets, saveSet } from '../store/sets'
import { newId } from '../lib/id'
import { pluralize } from '../lib/format'

export default function CombineSets() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [selected, setSelected] = useState(() => {
    const id = params.get('set')
    return id ? [id] : []
  })
  const [title, setTitle] = useState('')
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { value: sets = [], loading } = useAsync(listSets, [])
  const chosen = sets.filter((set) => selected.includes(set.id))
  const total = chosen.reduce((n, set) => n + set.terms.length, 0)
  const order = selected.filter((id) => sets.some((set) => set.id === id))
  const visible = sets.filter((set) => set.title.toLowerCase().includes(query.trim().toLowerCase()))

  async function combine(event: React.FormEvent) {
    event.preventDefault()
    if (saving || order.length < 2 || !title.trim()) return
    setSaving(true)
    setError('')
    try {
      const [first, ...rest] = await Promise.all(order.map(getSet))
      if (!first || rest.some((set) => !set)) {
        setError('A selected set was removed. Return to the library and select it again.')
        return
      }
      const now = Date.now()
      const result = await saveSet({
        ...first,
        id: newId(),
        title,
        description: '',
        folderId: undefined,
        terms: [first, ...rest].flatMap((set) =>
          set?.terms.map((term) => ({ ...term, id: newId() })) ?? [],
        ),
        createdAt: now,
        updatedAt: now,
      })
      navigate(`/set/${result.id}`)
    } catch {
      setError('The new set could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page width="max-w-[720px]">
      <PageHeader title="Combine sets" description="Copy cards from two or more sets into a new set." />
      <Container className="mt-6">
        <form className="grid grid-cols-1 gap-4" onSubmit={combine}>
          <TextField label="New set title" value={title} onChange={(event) => setTitle(event.target.value)} required />
          <SearchField label="Find a set" value={query} onValueChange={setQuery} placeholder="Find a set" />
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Sets to combine</legend>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-[var(--orbit-line)] px-3">
              {visible.map((set) => (
                <Checkbox
                  key={set.id}
                  className="flex w-full break-words"
                  checked={selected.includes(set.id)}
                  onChange={(event) => {
                    setSelected(event.target.checked
                      ? [...selected, set.id]
                      : selected.filter((id) => id !== set.id))
                  }}
                  label={<span className="min-w-0 py-1">{set.title} · {pluralize(set.terms.length, 'card')}</span>}
                />
              ))}
              {!loading && visible.length === 0 && <p className="py-3 oq-text-soft">No sets found.</p>}
            </div>
          </fieldset>
          {chosen.length > 0 && <p className="oq-text-soft" aria-live="polite">{pluralize(total, 'card')}</p>}
          {error && <p role="alert">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving || order.length < 2 || !title.trim()}>Create combined set</Button>
            <ButtonLink to="/library" variant="ghost">Cancel</ButtonLink>
          </div>
        </form>
      </Container>
    </Page>
  )
}
