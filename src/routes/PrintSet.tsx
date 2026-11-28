import { PageHeader, Segmented } from '@kiridey/orbit-ui'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Page } from '../components/layout/AppShell'
import { CardPicture } from '../components/study/CardPicture'
import { Button, ButtonLink } from '../components/ui/Button'
import { useAsync } from '../hooks/useAsync'
import { getSet } from '../store/sets'
import NotFound from './NotFound'
import './print-set.css'

export default function PrintSet() {
  const { id = '' } = useParams()
  const [layout, setLayout] = useState('list')
  const { value: set, loading } = useAsync(() => getSet(id), [id])
  if (loading) return <Page />
  if (!set) return <NotFound />

  return (
    <Page width="max-w-[900px]" className="listra-print-page">
      <div className="listra-print-controls">
        <PageHeader
          title="Print set"
          actions={
            <>
              <ButtonLink variant="ghost" to={`/set/${id}`}>Back to set</ButtonLink>
              <Button onClick={() => window.print()}>Print / Save PDF</Button>
            </>
          }
        />
        <Segmented
          label="Print layout"
          value={layout}
          onValueChange={setLayout}
          options={[{ value: 'list', label: 'List' }, { value: 'cards', label: 'Cut-out cards' }]}
        />
      </div>
      <article className="listra-print-sheet" aria-label="Print preview">
        <h2>{set.title}</h2>
        {set.description && <p>{set.description}</p>}
        <ol data-layout={layout}>
          {set.terms.map((card) => (
            <li key={card.id}>
              <strong>{card.term}</strong>
              <div>
                {card.definition}
                <CardPicture source={card.image} />
              </div>
            </li>
          ))}
        </ol>
      </article>
    </Page>
  )
}
