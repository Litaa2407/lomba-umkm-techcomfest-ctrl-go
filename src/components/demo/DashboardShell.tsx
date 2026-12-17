import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import suroCraftLogo from '../../assets/logo-surocraft.webp'
import { signOut as signOutDemo } from '../../demo/store'
import {
  firebaseAuthErrorMessage,
  signOutFromFirebase,
} from '../../demo/firebaseAuth'

const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  box: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  store:
    'M4 9h16l-1-5H5zM4 9v11h16V9M9 20v-6h6v6M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9',
  form: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  inbox: 'M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6H3v-6z',
  swap: 'M4 8h13l-3-3M20 16H7l3 3',
  shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  exit: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  globe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18',
  chat: 'M4 5h16v12H9l-5 4zM8 9h8M8 13h5',
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      className="dash-icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

export type DashNavItem = {
  key: string
  label: string
  icon: IconName
  to: string
  count?: number
  // why the item cannot be opened yet
  locked?: string
}

type DashboardShellProps = {
  area: string
  account: { name: string; email: string }
  nav: DashNavItem[]
  active: string
  eyebrow?: string
  title: ReactNode
  status?: { label: string; tone: string }
  actions?: ReactNode
  sideLinks?: ReactNode
  children: ReactNode
}

// The seller and admin dashboards: their own menu instead of the site's,
// on solid panels over dark, quiet water
export function DashboardShell({
  area,
  account,
  nav,
  active,
  eyebrow,
  title,
  status,
  actions,
  sideLinks,
  children,
}: DashboardShellProps) {
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const initial = account.name.trim().charAt(0).toUpperCase() || '?'

  async function leave() {
    try {
      await signOutFromFirebase()
      signOutDemo()
      navigate('/')
    } catch (problem) {
      setLogoutError(firebaseAuthErrorMessage(problem))
    }
  }

  return (
    <div className="dash-app">
      <aside className="dash-side">
        <div className="dash-side__brand">
          <Link aria-label="SuroCraft, ke situs" to="/">
            <img alt="" src={suroCraftLogo} />
          </Link>
          <span className="dash-side__area">{area}</span>
          <button
            aria-label="Keluar"
            className="dash-side__exit-mobile"
            onClick={leave}
            type="button"
          >
            <Icon name="exit" />
          </button>
        </div>

        <nav aria-label={`Menu ${area}`} className="dash-nav">
          {nav.map((item) =>
            item.locked ? (
              <span
                aria-disabled="true"
                className="dash-nav__item dash-nav__item--locked"
                key={item.key}
                title={item.locked}
              >
                <Icon name="lock" />
                <span>{item.label}</span>
              </span>
            ) : (
              <Link
                aria-current={active === item.key ? 'page' : undefined}
                className="dash-nav__item"
                key={item.key}
                to={item.to}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.count ? (
                  <span className="dash-nav__count">{item.count}</span>
                ) : null}
              </Link>
            ),
          )}
        </nav>

        <div className="dash-side__foot">
          {sideLinks}
          <Link className="dash-side__link" to="/">
            <Icon name="globe" />
            Lihat situs SuroCraft
          </Link>
          <div className="dash-account">
            <span className="dash-account__avatar" aria-hidden="true">
              {initial}
            </span>
            <span className="dash-account__who">
              <strong>{account.name}</strong>
              <span>{account.email}</span>
            </span>
          </div>
          {logoutError && (
            <p className="field__error" role="alert">
              {logoutError}
            </p>
          )}
          <button className="dash-side__exit" onClick={leave} type="button">
            <Icon name="exit" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-top">
          <div className="dash-top__text">
            {eyebrow && <p className="dash-top__eyebrow">{eyebrow}</p>}
            <h1 className="dash-top__title">{title}</h1>
            {status && (
              <span className="status-chip" data-tone={status.tone}>
                {status.label}
              </span>
            )}
          </div>
          {actions && <div className="dash-top__actions">{actions}</div>}
        </header>
        <div className="dash-content">{children}</div>
      </div>
    </div>
  )
}
