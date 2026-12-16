import { afterEach, describe, expect, it, vi } from 'vitest'

import store from '../store'
import { updateStreetWidth } from '../store/slices/street'
import { resetUndoStack } from '../store/slices/history'
import {
  recordStreetChanges,
  setIgnoreStreetChanges,
  setLastStreet,
  setStreetChangeListener,
} from './data_model'
import { finishUndoOrRedo } from './undo_stack'

afterEach(() => {
  setStreetChangeListener(null)
  setIgnoreStreetChanges(false)
  store.dispatch(resetUndoStack())
})

describe('street change listener', () => {
  it('is called when recordStreetChanges records a change', () => {
    const listener = vi.fn()
    setLastStreet()
    setStreetChangeListener(listener)

    recordStreetChanges()
    expect(listener).not.toHaveBeenCalled()

    store.dispatch(updateStreetWidth(store.getState().street.width + 1))
    recordStreetChanges()
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenCalledWith(store.getState().street)
  })

  it('is not called while changes are ignored', () => {
    const listener = vi.fn()
    setLastStreet()
    setStreetChangeListener(listener)
    setIgnoreStreetChanges(true)

    store.dispatch(updateStreetWidth(store.getState().street.width + 1))
    recordStreetChanges()
    expect(listener).not.toHaveBeenCalled()
  })

  it('is called after an undo is applied', async () => {
    setLastStreet()
    store.dispatch(updateStreetWidth(store.getState().street.width + 1))
    recordStreetChanges()
    const edited = store.getState().street.width

    const listener = vi.fn()
    setStreetChangeListener(listener)
    const { position } = store.getState().history
    expect(position).not.toBeNull()
    store.dispatch({ type: 'undo/undo' })
    await finishUndoOrRedo('undo', position!)

    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0][0].width).toBe(edited - 1)
  })
})
