import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'

describe('App skeleton', () => {
  it('renders the application heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Local Business Manager' })).toBeInTheDocument()
  })
})
