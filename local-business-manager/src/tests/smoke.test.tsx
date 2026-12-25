import { describe, expect, it, beforeEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '@/App'
import { navItems } from '@/app/navigation'
import { useUiStore } from '@/store/ui'

vi.mock('@/pwa/use-pwa-registration', () => ({
  usePwaRegistration: () => ({
    offlineReady: false,
    offlineJustReady: false,
    needRefresh: false,
    dismissOfflineReady: () => {},
    dismissNeedRefresh: () => {},
    applyUpdate: async () => {},
  }),
}))

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useUiStore.setState({ sidebarCollapsed: false, mobileNavOpen: false })
})

describe('App shell', () => {
  it('renders the dashboard, primary navigation and skip link', () => {
    renderApp()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Primary' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Skip to content' }),
    ).toHaveAttribute('href', '#main-content')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')

    const nav = screen.getByRole('navigation', { name: 'Primary' })
    for (const item of navItems) {
      expect(
        within(nav).getByRole('link', { name: item.label }),
      ).toBeInTheDocument()
    }
  })

  it.each(navItems)(
    'renders the $label module route with an active nav link',
    ({ label, to }) => {
      renderApp(to)

      expect(
        screen.getByRole('heading', { level: 1, name: label }),
      ).toBeInTheDocument()

      const nav = screen.getByRole('navigation', { name: 'Primary' })
      const activeLink = within(nav).getByRole('link', { name: label })
      expect(activeLink).toHaveAttribute('aria-current', 'page')
    },
  )

  it('navigates between modules using the sidebar', async () => {
    const user = userEvent.setup()
    renderApp()

    const nav = screen.getByRole('navigation', { name: 'Primary' })
    await user.click(within(nav).getByRole('link', { name: 'Inventory' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Inventory' }),
    ).toBeInTheDocument()
    expect(
      within(nav).getByRole('link', { name: 'Inventory' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      within(nav).getByRole('link', { name: 'Dashboard' }),
    ).not.toHaveAttribute('aria-current')
  })

  it('renders a not-found page for unknown routes', async () => {
    const user = userEvent.setup()
    renderApp('/missing-module')

    expect(
      screen.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('link', { name: 'Back to dashboard' }),
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument()
  })

  it('opens the mobile navigation sheet and closes it after navigating', async () => {
    const user = userEvent.setup()
    renderApp()

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    })
    await user.click(menuButton)

    const dialog = await screen.findByRole('dialog', { name: 'Navigation' })
    expect(dialog).toBeInTheDocument()

    await user.click(within(dialog).getByRole('link', { name: 'Expenses' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Expenses' }),
    ).toBeInTheDocument()
  })

  it('collapses and expands the desktop sidebar through the UI store', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(
      screen.getByRole('button', { name: 'Collapse sidebar' }),
    )
    expect(useUiStore.getState().sidebarCollapsed).toBe(true)
    expect(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(useUiStore.getState().sidebarCollapsed).toBe(false)
  })
})
