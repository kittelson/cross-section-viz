import { describe, expect, it } from 'vitest'

import {
  BOUNDARY_WIDTH,
  TILE_SIZE,
} from '@/streetmix/client/src/segments/constants.js'
import { getStreetImageWidth } from '@/streetmix/street_image_state'

describe('getStreetImageWidth', () => {
  it('is the street at 12 px per foot plus both buildings', () => {
    expect(getStreetImageWidth(80)).toBeCloseTo(80 * 12 + BOUNDARY_WIDTH * 2)
    expect(TILE_SIZE).toBeCloseTo(12 / 0.3048)
  })

  it('grows by the same amount for each foot', () => {
    expect(getStreetImageWidth(80) - getStreetImageWidth(60)).toBeCloseTo(
      getStreetImageWidth(100) - getStreetImageWidth(80)
    )
  })
})
