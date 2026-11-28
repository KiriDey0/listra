import { AdaptiveNavigation, SearchField, type TabBarItem } from '@kiridey/orbit-ui'
import { useEffect, useRef, useState } from 'react'
import { useHref, useLocation, useNavigate } from 'react-router-dom'
import { IconButton } from '../ui/Button'
import { IconCards, IconFolder, IconPlus, IconSettings, IconTest } from '../ui/Icon'
import { Brand } from './Brand'

export function TopNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLFormElement>(null)

  const tabs: TabBarItem[] = [
    { value: '/home', label: 'Home', href: useHref('/home'), icon: <IconCards /> },
    { value: '/library', label: 'Your library', href: useHref('/library'), icon: <IconFolder /> },
    { value: '/stats', label: 'Stats', href: useHref('/stats'), icon: <IconTest /> },
  ]
  const active = tabs.find((tab) => tab.value === pathname)?.value ?? ''

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const editing = event.target instanceof HTMLElement &&
        Boolean(event.target.closest('input, textarea, select, [contenteditable]'))
      const input = searchRef.current?.querySelector('input')
      if (event.key === '/' && !editing && input?.getClientRects().length) {
        event.preventDefault()
        input.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="listra-top-nav">
      <div className="listra-top-nav-inner">
        <AdaptiveNavigation
          label="Primary"
          items={tabs}
          value={active}
          onValueChange={navigate}
          dockFade
          start={<Brand />}
          end={
            <>
              <form
                className="hidden w-[min(22vw,16rem)] lg:block"
                ref={searchRef}
                onSubmit={(event) => {
                  event.preventDefault()
                  navigate(`/library?q=${encodeURIComponent(query)}`)
                }}
              >
                <SearchField label="Search your sets" placeholder="Search your sets" value={query} onValueChange={setQuery} />
              </form>
              <IconButton label="Settings" onClick={() => navigate('/settings')}><IconSettings /></IconButton>
              <IconButton label="Create" onClick={() => navigate('/create')}><IconPlus /></IconButton>
            </>
          }
        />
      </div>
    </header>
  )
}
