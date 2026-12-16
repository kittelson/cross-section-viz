import { useEffect, useRef, type ReactNode } from 'react'

import { loadOnce } from '@/streetmix/client/src/app/initialization.js'
import { getStreetImage } from '@/streetmix/client/src/streets/image'
import {
  getStreetImageState,
  getStreetImageWidth,
} from '@/streetmix/street_image_state'
import type { Street } from '@/schema/street'

type StreetImageProps = {
  street: Street
  label: string
  /** Width of the widest street shown alongside, so all share one scale. */
  scaleToWidthFt?: number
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
  scaleToWidthFt,
  className,
  loadingIndicator,
}: StreetImageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const canvasWidth =
    scaleToWidthFt === undefined
      ? '100%'
      : `${
          (getStreetImageWidth(street.width) /
            getStreetImageWidth(scaleToWidthFt)) *
          100
        }%`
  const canvasWidthRef = useRef(canvasWidth)
  canvasWidthRef.current = canvasWidth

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
      canvas.style.display = 'block'
      canvas.style.marginInline = 'auto'
      canvas.style.width = canvasWidthRef.current
      canvas.style.height = 'auto'
      canvasRef.current = canvas
      containerRef.current?.replaceChildren(canvas)
      loadingRef.current?.remove()
    }

    void draw()
    return () => {
      cancelled = true
    }
  }, [street])

  useEffect(() => {
    if (canvasRef.current) canvasRef.current.style.width = canvasWidth
  }, [canvasWidth])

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
