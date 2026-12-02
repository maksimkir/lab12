import { useIsFetching } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router'
import ToastContainer from '../../shared/ui/ToastContainer'
import { useActiveApplicationsCount } from '../../features/adoption/model/applicationsStore'
import { useFavoritesCount } from '../../features/favorites/model/favoritesStore'
import { usePreferencesStore } from '../../features/preferences/model/preferencesStore'
import { useApplyTheme } from '../../features/preferences/model/useApplyTheme'
import ThemeToggle from '../../features/preferences/ui/ThemeToggle'
import './AppLayout.scss'

interface NavItem {
  to: string
  label: string
  icon: string
  end?: boolean
  badge?: number
}

/**
 * Спільний layout. Mobile first: на телефоні навігація — нижня панель вкладок (під великим пальцем),
 * з планшета ті самі посилання переїжджають у верхній header.
 */
function AppLayout() {
  useApplyTheme()
  const navigation = useNavigation()
  const isFetching = useIsFetching()
  const favoritesCount = useFavoritesCount()
  const applicationsCount = useActiveApplicationsCount()
  const setFiltersOpen = usePreferencesStore((state) => state.setFiltersOpen)

  // панель фільтрів на мобільному закривається при переході на іншу сторінку
  useEffect(() => {
    if (navigation.state === 'loading') setFiltersOpen(false)
  }, [navigation.state, setFiltersOpen])

  const items: NavItem[] = [
    { to: '/', label: 'Головна', icon: '🏠', end: true },
    { to: '/pets', label: 'Каталог', icon: '🐾' },
    { to: '/favorites', label: 'Обране', icon: '♥', badge: favoritesCount },
    { to: '/applications', label: 'Заявки', icon: '📋', badge: applicationsCount },
    { to: '/profile', label: 'Профіль', icon: '👤' },
  ]

  const renderLinks = (className: string) =>
    items.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) => `${className}${isActive ? ` ${className}--active` : ''}`}
      >
        <span className={`${className}-icon`} aria-hidden="true">
          {item.icon}
          {item.badge ? <span className="app-layout__badge">{item.badge}</span> : null}
        </span>
        <span className={`${className}-label`}>{item.label}</span>
        {item.badge ? <span className="visually-hidden">({item.badge})</span> : null}
      </NavLink>
    ))

  const busy = navigation.state === 'loading' || isFetching > 0

  return (
    <div className="app-layout">
      <a href="#main" className="app-layout__skip">
        Перейти до вмісту
      </a>
      {busy && <div className="app-layout__progress" role="progressbar" aria-label="Завантаження" />}

      <header className="app-layout__header">
        <div className="app-layout__header-inner">
          <Link to="/" className="app-layout__logo">
            <span aria-hidden="true">🐾</span> Pawly
          </Link>
          <nav className="app-layout__top-nav" aria-label="Основна навігація">
            {renderLinks('app-layout__top-link')}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="main" className="app-layout__main">
        <Outlet />
      </main>

      <nav className="app-layout__bottom-nav" aria-label="Основна навігація (мобільна)">
        {renderLinks('app-layout__tab')}
      </nav>

      <ToastContainer />
      <ScrollRestoration />
    </div>
  )
}

export default AppLayout
