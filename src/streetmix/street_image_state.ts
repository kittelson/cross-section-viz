import { DEFAULT_SKYBOX } from '@/streetmix/client/src/sky/constants'
import { SETTINGS_UNITS_IMPERIAL } from '@/streetmix/client/src/users/constants'
import type { StreetState } from '@/streetmix/packages/types/src'
import { convertToStreetmix } from '@/streetmixAdapter'
import type { Street } from '@/schema/street'

const BASE_STREET_STATE: StreetState = {
  id: '',
  namespacedId: 0,
  originalStreetId: null,
  schemaVersion: 0,
  units: SETTINGS_UNITS_IMPERIAL,
  width: 0,
  name: null,
  segments: [],
  boundary: {
    left: { id: '', variant: '', floors: 1, elevation: 0 },
    right: { id: '', variant: '', floors: 1, elevation: 0 },
  },
  skybox: DEFAULT_SKYBOX,
  weather: null,
  location: null,
  showAnalytics: false,
  occupiedWidth: 0,
  remainingWidth: 0,
  creatorId: null,
  userUpdated: false,
  editCount: 0,
}

/** A complete Streetmix street for drawing, without touching the store. */
export function getStreetImageState(street: Street): StreetState {
  return { ...BASE_STREET_STATE, ...convertToStreetmix(street) }
}
