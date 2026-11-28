import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('framer-motion', async () => await import('../../test/mocks/framer-motion'))
vi.mock('../../hooks/useReducedMotion')
vi.mock('../../hooks/useFocusTrap')
vi.mock('../../hooks/useActiveSection')

import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useActiveSection } from '../../hooks/useActiveSection'
import { MobileNavDrawer } from './MobileNavDrawer'

const mockReduced = vi.mocked(useReducedMotion)
const mockActive = vi.mocked(useActiveSection)

beforeEach(() => {
  mockActive.mockReturnValue(null)
})

describe('MobileNavDrawer', () => {
  it('traps focus only while open', () => {
    mockReduced.mockReturnValue(false)
    const { rerender } = render(<MobileNavDrawer isOpen onClose={() => {}} />)
    expect(useFocusTrap).toHaveBeenLastCalledWith(
      expect.objectContaining({ current: expect.anything() }),
      true
    )
    rerender(<MobileNavDrawer isOpen={false} onClose={() => {}} />)
    expect(useFocusTrap).toHaveBeenLastCalledWith(expect.anything(), false)
  })

  it('focuses the trigger on Escape, backdrop click and link click', () => {
    mockReduced.mockReturnValue(false)
    const focus = vi.fn()
    const ref = { current: { focus } as unknown as HTMLButtonElement }
    render(<MobileNavDrawer isOpen onClose={() => {}} triggerButtonRef={ref} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(focus).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByTestId('mobile-nav-backdrop'))
    expect(focus).toHaveBeenCalledTimes(2)
    fireEvent.click(screen.getByRole('link', { name: 'About' }))
    expect(focus).toHaveBeenCalledTimes(3)
  })

  it('tolerates a trigger ref with no element', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    render(<MobileNavDrawer isOpen onClose={onClose} triggerButtonRef={{ current: null }} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders all nav links when open', () => {
    mockReduced.mockReturnValue(false)
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    for (const name of [
      'Home',
      'About',
      'Projects',
      'Skills',
      'Experience',
      'Contact',
      'Pitch Decks',
    ]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '#about')
  })

  it('renders nothing when closed', () => {
    mockReduced.mockReturnValue(false)
    render(<MobileNavDrawer isOpen={false} onClose={() => {}} />)
    expect(screen.queryByTestId('mobile-nav-drawer')).not.toBeInTheDocument()
    expect(screen.queryByTestId('mobile-nav-backdrop')).not.toBeInTheDocument()
  })

  it('calls onClose when a link is clicked', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    render(<MobileNavDrawer isOpen onClose={onClose} />)
    fireEvent.click(screen.getByRole('link', { name: 'Projects' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the backdrop is clicked', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    render(<MobileNavDrawer isOpen onClose={onClose} />)
    fireEvent.click(screen.getByTestId('mobile-nav-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose on Escape but not on other keys', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    render(<MobileNavDrawer isOpen onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Enter' })
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not listen for Escape when closed', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    render(<MobileNavDrawer isOpen={false} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('removes the Escape listener on unmount', () => {
    mockReduced.mockReturnValue(false)
    const onClose = vi.fn()
    const { unmount } = render(<MobileNavDrawer isOpen onClose={onClose} />)
    unmount()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('renders with reduced motion', () => {
    mockReduced.mockReturnValue(true)
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    expect(screen.getByTestId('mobile-nav-drawer')).toBeInTheDocument()
  })

  it('marks only the matching link active', () => {
    mockReduced.mockReturnValue(false)
    mockActive.mockReturnValue('projects')
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    const active = screen.getByRole('link', { name: 'Projects' })
    expect(active).toHaveClass('nav-link-active')
    expect(active).toHaveAttribute('aria-current', 'page')
    const other = screen.getByRole('link', { name: 'About' })
    expect(other).not.toHaveClass('nav-link-active')
    expect(other).not.toHaveAttribute('aria-current')
  })

  it('has no active link (including Home) when activeSection is null', () => {
    mockReduced.mockReturnValue(false)
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('nav-link-active')
    expect(document.querySelector('[aria-current]')).toBeNull()
  })

  it('omits transition class with reduced motion', () => {
    mockReduced.mockReturnValue(true)
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveClass('transition-colors')
  })

  it('styles backdrop and drawer with overlay, z-index and full height', () => {
    mockReduced.mockReturnValue(false)
    render(<MobileNavDrawer isOpen onClose={() => {}} />)
    expect(screen.getByTestId('mobile-nav-backdrop')).toHaveClass('bg-black/60', 'z-[999]')
    const drawer = screen.getByTestId('mobile-nav-drawer')
    expect(drawer).toHaveClass('h-screen', 'z-[1000]', 'bg-bg', 'text-text')
  })
})
