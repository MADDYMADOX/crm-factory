import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { useCrm } from '../../store/useCrm'
import { PageSkeleton } from '../ui/Skeleton'
import { GlobalOverlays } from './GlobalOverlays'
import { GlobalPalette } from './GlobalPalette'
import { MobileDrawer, Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell() {
  const collapsed = useCrm((s) => s.sidebarCollapsed)
  const theme = useCrm((s) => s.theme)
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // A drawer left open while the window grows past the breakpoint would keep the page locked.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 48rem)')
    const onChange = () => {
      if (wide.matches) closeDrawer()
    }
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [closeDrawer])

  return (
    <div className="min-h-dvh">
      <Sidebar />
      <MobileDrawer open={drawerOpen} onClose={closeDrawer} />
      <div
        className={cn('flex min-h-dvh flex-col transition-[padding] duration-200', collapsed ? 'md:pl-16' : 'md:pl-60')}
      >
        <TopBar onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <GlobalOverlays />
      <GlobalPalette />
    </div>
  )
}
