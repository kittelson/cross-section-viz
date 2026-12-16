import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { createDefaultStreet } from '@/defaultStreet'
import { StreetImage } from '@/streetmix/StreetImage'
import { getStreetImageWidth } from '@/streetmix/street_image_state'

vi.mock('@/streetmix/client/src/app/initialization.js', () => ({
  loadOnce: () => Promise.resolve(),
}))
vi.mock('@/streetmix/client/src/streets/image', () => ({
  getStreetImage: () => Promise.resolve(document.createElement('canvas')),
}))

async function getCanvasWidth() {
  const image = screen.getByRole('img', { name: 'Street' })
  await waitFor(() => expect(image.querySelector('canvas')).not.toBeNull())
  return image.querySelector('canvas')!.style.width
}

describe('StreetImage', () => {
  it('fills its container without a shared scale', async () => {
    render(<StreetImage street={createDefaultStreet()} label="Street" />)
    expect(await getCanvasWidth()).toBe('100%')
  })

  it('draws a narrower street smaller on a shared scale', async () => {
    const street = { ...createDefaultStreet(), width: 60 }
    const { rerender } = render(
      <StreetImage street={street} label="Street" scaleToWidthFt={80} />
    )
    const expected = (getStreetImageWidth(60) / getStreetImageWidth(80)) * 100
    expect(parseFloat(await getCanvasWidth())).toBeCloseTo(expected)

    rerender(<StreetImage street={street} label="Street" scaleToWidthFt={60} />)
    expect(await getCanvasWidth()).toBe('100%')
  })
})
