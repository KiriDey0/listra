import { Menu as OrbitMenu, MenuTrigger, MenuPanel, MenuItem as OrbitMenuItem } from '@kiridey/orbit-ui'
import type { ReactElement, ReactNode } from 'react'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  danger?: boolean
}

export function Menu({ trigger, items, align = 'right' }: {
  trigger: ReactElement
  items: MenuItem[]
  align?: 'left' | 'right'
}) {
  return (
    <OrbitMenu>
      <MenuTrigger asChild>{trigger}</MenuTrigger>
      <MenuPanel label="Set actions" align={align === 'right' ? 'end' : 'start'}>
        {items.map((item) => (
          <OrbitMenuItem key={item.label} icon={item.icon} danger={item.danger} onSelect={item.onSelect}>
            {item.label}
          </OrbitMenuItem>
        ))}
      </MenuPanel>
    </OrbitMenu>
  )
}
