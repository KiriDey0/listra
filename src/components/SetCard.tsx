import { Container, EmptyState as OrbitEmptyState, ListStatus } from '@kiridey/orbit-ui'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { pluralize, formatRelative } from '../lib/format'
import type { StudySet } from '../lib/types'
import { ProgressBar } from './ui/Progress'

interface SetCardProps {
  set: StudySet
  masteredPercent?: number
  folderName?: string
}

export function SetCard({ set, masteredPercent, folderName }: SetCardProps) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
      <Container padded={false} className="h-full">
        <Link
          to={`/set/${set.id}`}
          className="flex h-full flex-col rounded-[inherit] p-5"
        >
          <span className="w-fit"><ListStatus>{pluralize(set.terms.length, 'term')}</ListStatus></span>
          <h3 className="mt-3 line-clamp-2 text-[17px] font-bold leading-snug">{set.title}</h3>
          {set.description && (
            <p className="mt-1.5 line-clamp-2 text-[13px] text-[var(--oq-text-soft)]">
              {set.description}
            </p>
          )}
          <div className="mt-auto pt-4">
            {masteredPercent !== undefined && masteredPercent > 0 && (
              <div className="mb-3">
                <ProgressBar value={masteredPercent} color="var(--orbit-success)" />
                <span className="mt-1.5 block text-[11px] font-semibold text-[var(--oq-text-faint)]">
                  {masteredPercent}% mastered
                </span>
              </div>
            )}
            <span className="text-[11px] font-medium text-[var(--oq-text-faint)]">
              {folderName ? `${folderName} · ` : ''}
              {formatRelative(set.updatedAt)}
            </span>
          </div>
        </Link>
      </Container>
    </motion.div>
  )
}

export function SetCardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  )
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string
  body: string
  action?: React.ReactNode
}) {
  return <OrbitEmptyState title={title} description={body} action={action} />
}
