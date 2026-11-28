import { useState, useEffect } from 'react'

export function useActiveSection(sectionIds: string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null)

  // Use a stable string key derived from the array so the effect only re-runs
  // when the section list actually changes, not on every render due to a new
  // array reference being created at the call site.
  const sectionKey = sectionIds.join(',')

  useEffect(() => {
    const ids = sectionKey.split(',')
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]

    // Observer entries only report sections whose state changed, so track the
    // full set of currently intersecting sections across callbacks.
    const intersecting = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) intersecting.add(e.target.id)
          else intersecting.delete(e.target.id)
        })
        setActiveId(ids.find((id) => intersecting.has(id)) ?? null)
      },
      { threshold: 0.5 }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [sectionKey])

  return activeId
}
