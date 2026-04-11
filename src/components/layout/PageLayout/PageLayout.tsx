import { Outlet } from 'react-router-dom'
import { Header } from '@/components/layout/Header/Header'
import styles from './PageLayout.module.css'

export function PageLayout() {
  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
