import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/auctions', label: 'Browse horses' },
  { to: '/seller', label: 'Sell a horse' },
  { to: '/account', label: 'My saved horses' },
]

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth()
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink className="brand" to="/" aria-label="Equine Exchange home">Equine<span>Exchange</span></NavLink>
        <nav className="main-nav" aria-label="Main navigation">
          {links.map(({ to, label }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>{label}</NavLink>)}
        </nav>
        {isAuthenticated ? (
          <div className="header-account">
            <span>Hi, {user.name}</span>
            <button type="button" className="header-logout" onClick={logout}>Log out</button>
          </div>
        ) : <NavLink className="header-cta" to="/login">Sign in <span aria-hidden="true">↗</span></NavLink>}
      </div>
    </header>
  )
}
