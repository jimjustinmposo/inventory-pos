import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import {
  usePwaRegistration,
  type PwaRegistrationState,
} from '@/pwa/use-pwa-registration'

vi.mock('@/pwa/use-pwa-registration', () => ({
  usePwaRegistration: vi.fn(),
}))

const mockedUsePwaRegistration = vi.mocked(usePwaRegistration)
const applyUpdate = vi.fn(async () => {})
const dismissOfflineReady = vi.fn()
const dismissNeedRefresh = vi.fn()

function registrationState(
  overrides: Partial<PwaRegistrationState> = {},
): PwaRegistrationState {
  return {
    offlineReady: false,
    offlineJustReady: false,
    needRefresh: false,
    dismissOfflineReady,
    dismissNeedRefresh,
    applyUpdate,
    ...overrides,
  }
}

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    get: () => value,
  })
  window.dispatchEvent(new Event(value ? 'online' : 'offline'))
}

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  applyUpdate.mockClear()
  dismissOfflineReady.mockClear()
  dismissNeedRefresh.mockClear()
  mockedUsePwaRegistration.mockReturnValue(registrationState())
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    get: () => true,
  })
})

describe('PWA status badge', () => {
  it('shows "Online" until the offline cache is ready', () => {
    renderApp()
    expect(
      screen.getByRole('status', { name: 'Online' }),
    ).toBeInTheDocument()
  })

  it('shows "Offline ready" when the app shell is cached', () => {
    mockedUsePwaRegistration.mockReturnValue(
      registrationState({ offlineReady: true }),
    )
    renderApp()
    expect(
      screen.getByRole('status', { name: 'Offline ready' }),
    ).toBeInTheDocument()
  })

  it('reflects browser offline and online events', () => {
    mockedUsePwaRegistration.mockReturnValue(
      registrationState({ offlineReady: true }),
    )
    renderApp()
    expect(
      screen.getByRole('status', { name: 'Offline ready' }),
    ).toBeInTheDocument()

    act(() => setOnline(false))
    expect(
      screen.getByRole('status', { name: 'Offline · working locally' }),
    ).toBeInTheDocument()

    act(() => setOnline(true))
    expect(
      screen.getByRole('status', { name: 'Offline ready' }),
    ).toBeInTheDocument()
  })
})

describe('PWA update prompt', () => {
  it('waits for explicit user action before updating', async () => {
    const user = userEvent.setup()
    mockedUsePwaRegistration.mockReturnValue(
      registrationState({ offlineReady: true, needRefresh: true }),
    )
    renderApp()

    expect(
      screen.getByRole('status', { name: 'Update available' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Finish or save your current work/i),
    ).toBeInTheDocument()
    expect(applyUpdate).not.toHaveBeenCalled()

    await user.click(
      screen.getByRole('button', { name: 'Reload to update' }),
    )
    expect(applyUpdate).toHaveBeenCalledTimes(1)
  })

  it('allows postponing and dismissing the update', async () => {
    const user = userEvent.setup()
    mockedUsePwaRegistration.mockReturnValue(
      registrationState({ needRefresh: true }),
    )
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Later' }))
    expect(dismissNeedRefresh).toHaveBeenCalledTimes(1)

    await user.click(
      screen.getByRole('button', { name: 'Dismiss update notification' }),
    )
    expect(dismissNeedRefresh).toHaveBeenCalledTimes(2)
  })
})

describe('PWA offline-ready notification', () => {
  it('announces offline readiness and can be dismissed', async () => {
    const user = userEvent.setup()
    mockedUsePwaRegistration.mockReturnValue(
      registrationState({ offlineReady: true, offlineJustReady: true }),
    )
    renderApp()

    expect(
      screen.getByRole('status', { name: 'Ready to work offline' }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Dismiss offline notification' }),
    )
    expect(dismissOfflineReady).toHaveBeenCalledTimes(1)
  })
})
