import { useEffect, useRef, type ReactNode } from 'react'

import { loadOnce } from '@/streetmix/client/src/app/initialization.js'
import { getStreetImage } from '@/streetmix/client/src/streets/image'
import { getStreetImageState } from '@/streetmix/street_image_state'
import type { Street } from '@/schema/street'

type StreetImageProps = {
  street: Street
  label: string
  className?: string
  loadingIndicator?: ReactNode
}

/**
 * Draws a street onto its own canvas, so any number can be on screen next to
 * each other and next to the editor.
 */
export function StreetImage({
  street,
  label,
  className,
  loadingIndicator,
}: StreetImageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    async function draw() {
      await loadOnce()
      const canvas = await getStreetImage(
        getStreetImageState(street),
        false,
        false,
        false
      )
      if (cancelled) return
      canvas.style.width = '100%'
      canvas.style.height = 'auto'
      containerRef.current?.replaceChildren(canvas)
      loadingRef.current?.remove()
    }

    void draw()
    return () => {
      cancelled = true
    }
  }, [street])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className={className}
    >
      <div ref={loadingRef}>{loadingIndicator}</div>
    </div>
  )
}
