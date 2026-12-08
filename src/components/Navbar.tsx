import { NavLink, Link } from 'react-router-dom'
import { FlaskConical, Home, Atom, BookOpen, Bot } from 'lucide-react'
export const links = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/laboratory', label: 'Laboratoire', icon: Atom },
  { to: '/experiments', label: 'Expériences', icon: BookOpen },
  { to: '/assistant', label: 'Assistant', icon: Bot },
]
export default function Navbar() {
  return (
    <header className="sticky top-0 z-20 bg-navy text-white border-b border-white/10">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 h-14">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg">
          <span className="grid place-items-center size-8 rounded-lg bg-gradient-to-br from-cyan to-teal text-navy"><FlaskConical size={18} /></span>
          Virtual Lab
        </Link>
        <nav className="hidden md:flex gap-1">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end className={({ isActive }) => `px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 ${isActive ? 'bg-white/15 text-cyan' : 'text-slate-300 hover:bg-white/10'}`}>
              <l.icon size={16} />{l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
