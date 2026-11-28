import { Container, ListThumbnail } from '@kiridey/orbit-ui'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import {
  IconBrain,
  IconCards,
  IconGravity,
  IconMatch,
  IconPencil,
  IconSpell,
  IconTest,
} from './ui/Icon'
import type { StudyMode } from '../lib/types'

export interface ModeMeta {
  mode: StudyMode
  label: string
  blurb: string
  icon: ReactNode
}

export const MODES: ModeMeta[] = [
  {
    mode: 'flashcards',
    label: 'Flashcards',
    blurb: 'Flip through at your own pace',
    icon: <IconCards />,
  },
  {
    mode: 'learn',
    label: 'Learn',
    blurb: 'Adaptive rounds until it sticks',
    icon: <IconBrain />,
  },
  {
    mode: 'write',
    label: 'Write',
    blurb: 'Type every answer from memory',
    icon: <IconPencil />,
  },
  {
    mode: 'spell',
    label: 'Spell',
    blurb: 'Listen and type what you hear',
    icon: <IconSpell />,
  },
  {
    mode: 'test',
    label: 'Test',
    blurb: 'A graded practice exam',
    icon: <IconTest />,
  },
  {
    mode: 'match',
    label: 'Match',
    blurb: 'Pair them up against the clock',
    icon: <IconMatch />,
  },
  {
    mode: 'gravity',
    label: 'Gravity',
    blurb: 'Answer before it hits the ground',
    icon: <IconGravity />,
  },
]

export function ModeTiles({ setId }: { setId: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {MODES.map((meta, i) => (
        <motion.div
          key={meta.mode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.035, duration: 0.22 }}
        >
          <Container padded={false} className="h-full">
            <Link
              to={`/set/${setId}/${meta.mode}`}
              className="flex h-full flex-col gap-1 rounded-[inherit] p-3 sm:p-4 hover:bg-[var(--orbit-raised)]"
            >
              <ListThumbnail tone="accent">{meta.icon}</ListThumbnail>
              <span className="mt-2 font-bold">{meta.label}</span>
              <span className="text-[12px] leading-snug text-[var(--oq-text-faint)]">
                {meta.blurb}
              </span>
            </Link>
          </Container>
        </motion.div>
      ))}
    </div>
  )
}
