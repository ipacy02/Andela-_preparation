import { Link, NavLink } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export function Navbar() {
  const { role, setRole, currentUserName, setCurrentUserName } = useAppContext()

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">School Leave</Link>
        <nav className="nav-links">
          <NavLink to="/request" className={({ isActive }) => isActive ? 'active' : ''}>Request Leave</NavLink>
          <NavLink to="/my-requests" className={({ isActive }) => isActive ? 'active' : ''}>My Requests</NavLink>
          {role === 'APPROVER' && (
            <NavLink to="/approvals" className={({ isActive }) => isActive ? 'active' : ''}>Approvals</NavLink>
          )}
        </nav>
        <div className="nav-actions">
          <input
            className="input"
            placeholder="Your name"
            value={currentUserName}
            onChange={e => setCurrentUserName(e.target.value)}
          />
          <select
            className="select"
            value={role}
            onChange={e => setRole(e.target.value as any)}
            aria-label="Role"
          >
            <option value="STAFF">Staff</option>
            <option value="APPROVER">Approver</option>
          </select>
        </div>
      </div>
    </header>
  )
}