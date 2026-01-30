import { Outlet, Link } from 'react-router-dom'
import styles from '../styles/Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Onsite
        </Link>
        <nav className={styles.nav}>
          <Link to="/">Problems</Link>
          {/* TODO: Progress / History when saving attempts is implemented */}
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
