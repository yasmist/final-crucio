import { NavLink } from 'react-router-dom'
import { links } from './Navbar'
// Mobile bottom navigation (the Navbar shows links on desktop).
export default function Sidebar() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-navy text-white grid grid-cols-4 border-t border-white/10">
      {links.map(l => (
        <NavLink key={l.to} to={l.to} end className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-xs ${isActive ? 'text-cyan' : 'text-slate-300'}`}>
          <l.icon size={20} />{l.label}
        </NavLink>
      ))}
    </nav>
  )
}
