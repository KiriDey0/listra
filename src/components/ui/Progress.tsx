import clsx from 'clsx'
import { Progress } from '@kiridey/orbit-ui'
import type { CSSProperties } from 'react'
import { motion } from 'motion/react'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  color?: string
  height?: string
}

export function ProgressBar({
  value,
  max = 100,
  className,
  color = 'var(--orbit-accent)',
  height = 'h-1.5',
}: ProgressBarProps) {
  return (
    <div
      className={clsx('listra-progress', className)}
      style={{ '--listra-progress-color': color } as CSSProperties}
      data-flat={height === 'h-1'}
    >
      <Progress label="Study progress" value={max > 0 ? value : 0} max={max} showLabel={false} />
    </div>
  )
}

/** Circular ring used on the results screens. */
export function ProgressRing({
  value,
  size = 128,
  stroke = 12,
  color = 'var(--orbit-success)',
  children,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  children?: React.ReactNode
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(1, Math.max(0, value / 100)))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--oq-line)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}
