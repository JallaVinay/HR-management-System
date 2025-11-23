import React from 'react'
import {Link, Outlet, useLocation, useNavigate} from 'react-router-dom'

const Layout = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="layout-root">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="app-title">HRMS</span>
        </div>
        <nav className="nav-links">
          <Link className={location.pathname.startsWith('/employees') ? 'nav-link active' : 'nav-link'} to="/employees">
            Employees
          </Link>
          <Link className={location.pathname.startsWith('/teams') ? 'nav-link active' : 'nav-link'} to="/teams">
            Teams
          </Link>
          <Link className={location.pathname.startsWith('/logs') ? 'nav-link active' : 'nav-link'} to="/logs">
            Logs
          </Link>
        </nav>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
