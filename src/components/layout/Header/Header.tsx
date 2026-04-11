import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import styles from './Header.module.css'

export function Header() {
  const { logout, user } = useAuthContext()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className={styles.header}>
      <NavLink to="/dashboard" className={styles.logo}>
        ⚔️ Gridlock Arena
      </NavLink>

      <nav>
        <ul className={styles.nav}>
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/criaturas"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              Criaturas
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arenas"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              Arenas
            </NavLink>
          </li>
        </ul>
      </nav>

      <button
        className={styles.logoutBtn}
        onClick={handleLogout}
        aria-label={`Sair da conta de ${user?.username ?? 'usuário'}`}
      >
        Sair
      </button>
    </header>
  )
}
