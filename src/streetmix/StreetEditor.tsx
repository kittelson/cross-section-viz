import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Provider } from 'react-redux'

import '@fontsource-variable/manrope'
import '@fontsource-variable/overpass'
import '@fontsource-variable/rubik'
import '@fontsource-variable/rubik/wght-italic.css'
import '@/streetmix/client/styles/styles.css'

import store from '@/streetmix/client/src/store'
import { setAppFlags } from '@/streetmix/client/src/store/slices/app'
import { RENDER_SCALE } from '@/streetmix/client/src/segments/constants.js'
import { attach, loadOnce } from '@/streetmix/client/src/app/initialization.js'
import { EmbeddedApp } from '@/streetmix/client/src/app/EmbeddedApp.js'
import {
  setIgnoreStreetChanges,
  setLastStreet,
  setStreetChangeListener,
} from '@/streetmix/client/src/streets/data_model.js'
import {
  segmentsChanged,
  updateStreetDataAction,
  updateStreetWidthAction,
} from '@/streetmix/client/src/store/actions/street.js'
import { resetUndoStack } from '@/streetmix/client/src/store/slices/history.js'
import type { Street } from '@/schema/street'
import { getStreetUpdateKind } from '@/streetEditorSync'
import {
  convertFromStreetmix,
  convertToStreetmix,
} from '@/streetmixAdapter'

interface StreetEditorProps {
  id: string
  street: Street
  onChange: (street: Street) => void
  readOnly?: boolean
  loadingIndicator?: ReactNode
}

/**
 * Only one StreetEditor may be mounted at a time: Streetmix keeps a single
 * global store and editor root.
 */
export function StreetEditor({
  id,
  street,
  onChange,
  readOnly = false,
  loadingIndicator,
}: StreetEditorProps) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const [attached, setAttached] = useState(false)
  const loaded = useSyncExternalStore(
    store.subscribe,
    () => store.getState().app.everythingLoaded,
  )
  const ready = loaded && attached
  const [streetLoaded, setStreetLoaded] = useState(false)

  // The id and street the editor holds: last loaded into or saved from it.
  const editorId = useRef<string | null>(null)
  const editorStreet = useRef<Street | null>(null)
  const onChangeRef = useRef(onChange)
  const queue = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    void loadOnce()
  }, [])

  // Sends edits, undo and redo back in feet while mounted.
  useEffect(() => {
    setStreetChangeListener((changed) => {
      const next = convertFromStreetmix(changed)
      editorStreet.current = next
      onChangeRef.current(next)
    })
    return () => setStreetChangeListener(null)
  }, [])

  // Loads happen one at a time: each one awaits Streetmix's async actions
  // while change recording is off.
  useEffect(() => {
    if (!ready) {
      setStreetLoaded(false)
      editorId.current = null
      editorStreet.current = null
      return
    }

    const kind =
      editorId.current === id && editorStreet.current
        ? getStreetUpdateKind(street, editorStreet.current)
        : 'reload'
    if (kind === 'echo') return

    editorId.current = id
    editorStreet.current = street
    const incoming = convertToStreetmix(street)

    queue.current = queue.current.then(async () => {
      // Recording off: this change isn't an edit or an undo step.
      setIgnoreStreetChanges(true)
      try {
        if (kind === 'width') {
          // Sets the street's width and rechecks which segments fit.
          await store.dispatch(updateStreetWidthAction(incoming.width!))
        } else {
          // Replaces the street, then recalculates segment widths and fit.
          await store.dispatch(updateStreetDataAction(incoming))
          await store.dispatch(segmentsChanged())
        }
        // Makes this street the baseline the next edit is compared against.
        setLastStreet()
      } finally {
        // Recording back on, even if a dispatch throws.
        setIgnoreStreetChanges(false)
      }
      // A new street makes old undo steps point at the wrong segments.
      if (kind === 'reload') store.dispatch(resetUndoStack())
      // Shows the editor once the first street is in.
      setStreetLoaded(true)
    })
  }, [ready, id, street])

  // Layout effect so a remount attaches before paint.
  useLayoutEffect(() => {
    if (!root) return
    const detach = attach(root)
    store.dispatch(setAppFlags({ readOnly }))
    setAttached(true)
    return () => {
      setAttached(false)
      store.dispatch(setAppFlags({ readOnly: false }))
      detach()
    }
  }, [root, readOnly])

  // Streetmix expects keyboard focus on the editor while the pointer is over
  // it, so hover-and-type works. Only take focus nobody else holds.
  function handlePointerEnter() {
    if (root && document.activeElement === document.body) {
      root.focus({ preventScroll: true })
    }
  }

  return (
    <div
      ref={setRoot}
      tabIndex={0}
      role="application"
      aria-label={readOnly ? 'Street cross section' : 'Street editor'}
      onPointerEnter={handlePointerEnter}
      style={{ '--render-scale': RENDER_SCALE } as CSSProperties}
      className="streetmix-root relative isolate h-full w-full overflow-hidden rounded-lg border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <Provider store={store}>
        {ready && streetLoaded && <EmbeddedApp />}
      </Provider>
      {!(ready && streetLoaded) && <div className="absolute inset-0">{loadingIndicator}</div>}
    </div>
  )
}
