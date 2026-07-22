import { Outlet } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { useState } from 'react'
import { RoomSidebar } from '../sidebar/room-sidebar'
import { Button } from '../ui/button'

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#f4f6fa] lg:grid lg:grid-cols-[284px_minmax(0,1fr)]">
      <RoomSidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />

      <div className="min-w-0">
        <header className="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu />
          </Button>
          <div>
            <p className="text-sm font-extrabold text-slate-950">Acme Vault</p>
            <p className="text-[11px] text-slate-500">Secure data rooms</p>
          </div>
        </header>
        <main className="min-h-[calc(100vh-4rem)] lg:min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
