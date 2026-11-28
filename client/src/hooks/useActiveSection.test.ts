import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useActiveSection } from './useActiveSection'

let observerCallback: IntersectionObserverCallback

const mockDisconnect = vi.fn()
const mockObserve = vi.fn()

beforeEach(() => {
  class MockIntersectionObserver {
    constructor(cb: IntersectionObserverCallback) {
      observerCallback = cb
    }
    observe = mockObserve
    unobserve = vi.fn()
    disconnect = mockDisconnect
  }
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  ;['about', 'projects', 'experience', 'contact'].forEach((id) => {
    const el = document.createElement('div')
    el.id = id
    document.body.appendChild(el)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const sectionIds = ['about', 'projects', 'experience', 'contact']

describe('useActiveSection', () => {
  it('returns null when no section is intersecting', () => {
    const { result } = renderHook(() => useActiveSection(sectionIds))
    expect(result.current).toBeNull()
  })

  it('returns the id of the intersecting element', () => {
    const { result } = renderHook(() => useActiveSection(sectionIds))
    const projectsEl = document.getElementById('projects')!

    act(() => {
      observerCallback(
        [{ target: projectsEl, isIntersecting: true } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver
      )
    })

    expect(result.current).toBe('projects')
  })

  it('returns first intersecting id in sectionIds order when multiple intersect', () => {
    const { result } = renderHook(() => useActiveSection(sectionIds))
    const aboutEl = document.getElementById('about')!
    const projectsEl = document.getElementById('projects')!

    act(() => {
      observerCallback(
        [
          { target: projectsEl, isIntersecting: true } as unknown as IntersectionObserverEntry,
          { target: aboutEl, isIntersecting: true } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      )
    })

    expect(result.current).toBe('about')
  })

  it('returns to null when the active section stops intersecting', () => {
    const { result } = renderHook(() => useActiveSection(sectionIds))
    const projectsEl = document.getElementById('projects')!

    // First make projects active
    act(() => {
      observerCallback(
        [{ target: projectsEl, isIntersecting: true } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver
      )
    })
    expect(result.current).toBe('projects')

    // Then fire callback with nothing intersecting — should return to null
    act(() => {
      observerCallback(
        [{ target: projectsEl, isIntersecting: false } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver
      )
    })
    expect(result.current).toBeNull()
  })

  it('keeps tracking other sections that remain intersecting', () => {
    const { result } = renderHook(() => useActiveSection(sectionIds))
    const aboutEl = document.getElementById('about')!
    const projectsEl = document.getElementById('projects')!

    act(() => {
      observerCallback(
        [
          { target: aboutEl, isIntersecting: true } as unknown as IntersectionObserverEntry,
          { target: projectsEl, isIntersecting: true } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      )
    })
    act(() => {
      observerCallback(
        [{ target: aboutEl, isIntersecting: false } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver
      )
    })
    expect(result.current).toBe('projects')
  })
})
