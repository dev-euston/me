import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('framer-motion', async () => await import('../../test/mocks/framer-motion'))

vi.mock('../../hooks/useReducedMotion', () => ({ useReducedMotion: () => false }))

import { Contact } from './Contact'

describe('Contact', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('renders the section heading', () => {
    render(<Contact />)
    expect(screen.getByTestId('contact-section')).toBeInTheDocument()
    expect(screen.getByText("Let's connect")).toBeInTheDocument()
  })

  it('renders LinkedIn link with correct href', () => {
    render(<Contact />)
    const link = screen.getByRole('link', { name: 'LinkedIn profile' })
    expect(link).toHaveAttribute('href', 'https://www.linkedin.com/in/eustonleeys/')
  })

  it('renders the contact form when an endpoint is configured', () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', 'https://example.com/contact')
    render(<Contact />)
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.queryByTestId('contact-form-placeholder')).not.toBeInTheDocument()
  })

  it('shows a coming soon placeholder when no endpoint is configured', () => {
    vi.stubEnv('VITE_CONTACT_FORM_ENDPOINT', '')
    render(<Contact />)
    expect(screen.getByText('Contact form coming soon.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument()
  })

  it('renders GitHub link with correct href', () => {
    render(<Contact />)
    const link = screen.getByRole('link', { name: 'GitHub profile' })
    expect(link).toHaveAttribute('href', 'https://github.com/dev-euston')
  })
})
