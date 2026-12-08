import type { ReactNode } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <Sidebar />
    </div>
  )
}
