import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { useSelector } from '@/streetmix/client/src/store/hooks.js'
import { usePrevious } from '@/streetmix/client/src/util/usePrevious.js'
import { Boundary } from '@/streetmix/client/src/boundary/index.js'
import { PopupContainerGroup } from '@/streetmix/client/src/info_bubble/PopupContainer.js'
import { ResizeGuides } from '../segments/ResizeGuides.js'
import { EmptySegmentContainer } from '../segments/EmptySegmentContainer.js'
import { animate } from '../util/helpers.js'
import { MAX_CUSTOM_STREET_WIDTH } from '../streets/constants.js'
import {
  SCREEN_TILE_SIZE,
  DRAGGING_TYPE_RESIZE,
  SCREEN_BOUNDARY_WIDTH,
} from '../segments/constants.js'
import { updateStreetMargin } from '../segments/resizing.js'
import { SkyBox } from '../sky/SkyBox/index.js'
import { ScrollIndicators } from './ScrollIndicators.js'
import { StreetEditable } from './StreetEditable.js'
import './StreetView.css'

const SEGMENT_RESIZED = 1
const STREETVIEW_RESIZED = 2

const INDICATOR_ARROWS_MIN = 2
const INDICATOR_ARROWS_MAX = 6

/**
 * Based on street width and scroll position, determine how many
 * left and right "scroll indicator" arrows to display. This number
 * is calculated as the street scrolls and stored in state.
 */
function calculateScrollIndicators(
  el: HTMLElement | null,
  streetWidth: number
): { left: number; right: number } | undefined {
  if (el === null) return

  let arrowsLeft
  let arrowsRight

  // 1px buffer on the offsetWidth to handle some rounding issues
  // where scrollWidth is consistently 1px wider
  if (el.scrollWidth <= el.offsetWidth + 1) {
    arrowsLeft = 0
    arrowsRight = 0
  } else {
    // A percentage (between 0 - 1) of how far scrolled
    // 0 = all the way to the left,
    // 1 = all the way to the right
    // It is possible to scroll close to 1, but not actually hit it
    // (not sure why that happens...)
    const left = el.scrollLeft / (el.scrollWidth - el.offsetWidth)

    // The wider the street, the more arrows will be displayed
    // There will be at minimum 2 arrows and a maximum of 6
    const totalArrows = Math.max(
      Math.round(
        (streetWidth / MAX_CUSTOM_STREET_WIDTH) * INDICATOR_ARROWS_MAX
      ),
      INDICATOR_ARROWS_MIN
    )

    // Split the arrows between left and right sides, based on the percentage
    // distance scrolled. As long as we haven't scrolled fully to the left,
    // there will always be 1 arrow on the left side.
    arrowsLeft = Math.round(totalArrows * left)
    if (left > 0 && arrowsLeft === 0) {
      arrowsLeft = 1
    }
    arrowsRight = totalArrows - arrowsLeft
  }

  return {
    left: arrowsLeft,
    right: arrowsRight,
  }
}

export function StreetView() {
  const [scrollIndicators, setScrollIndicators] = useState({
    left: 0,
    right: 0,
  })
  const [scrollPos, setScrollPos] = useState(0)
  const [resizeType, setResizeType] = useState<number>()
  const [boundaryWidth, setBoundaryWidth] = useState(SCREEN_BOUNDARY_WIDTH)

  const sectionEl = useRef<HTMLElement>(null)
  const sectionCanvasEl = useRef<HTMLCanvasElement>(null)
  const slicesEl = useRef<HTMLDivElement>(null)

  const street = useSelector((state) => state.street)
  const draggingType = useSelector((state) => state.ui.draggingType)

  // Keep previous state for comparisons (ported from legacy behavior)
  const prevState = usePrevious({
    boundaryWidth,
    resizeType,
    street,
  })

  const onResize = useCallback((): number | undefined => {
    if (!sectionCanvasEl.current || !sectionEl.current) return

    const viewportWidth = sectionEl.current.clientWidth
    const streetWidth = street.width * SCREEN_TILE_SIZE
    let streetSectionCanvasLeft =
      (viewportWidth - streetWidth) / 2 - SCREEN_BOUNDARY_WIDTH

    if (streetSectionCanvasLeft < 0) {
      streetSectionCanvasLeft = 0
    }

    sectionCanvasEl.current.style.width = streetWidth + 'px'
    sectionCanvasEl.current.style.left = streetSectionCanvasLeft + 'px'

    return STREETVIEW_RESIZED
  }, [street.width])

  const handleStreetResize = useCallback(() => {
    // Place all scroll-based positioning effects inside of a "raf"
    // callback for better performance.
    window.requestAnimationFrame(() => {
      const resizeType = onResize()
      const scrollIndicators = calculateScrollIndicators(
        sectionEl.current,
        street.width
      )

      if (resizeType !== undefined) {
        setResizeType(resizeType)
      }
      if (scrollIndicators !== undefined) {
        setScrollIndicators(scrollIndicators)
      }
    })
  }, [onResize, street.width])

  const updateScrollLeft = useCallback(
    (deltaX?: number): void => {
      if (!sectionEl.current) return

      let scrollLeft = sectionEl.current.scrollLeft

      if (deltaX !== undefined) {
        scrollLeft += deltaX
      } else {
        const streetWidth = street.width * SCREEN_TILE_SIZE
        const currBuildingSpace = boundaryWidth
        scrollLeft =
          (streetWidth +
            currBuildingSpace * 2 -
            sectionEl.current.clientWidth) /
          2
      }

      sectionEl.current.scrollLeft = scrollLeft
    },
    [boundaryWidth, street.width]
  )

  const updateScrollLeftRef = useRef(updateScrollLeft)
  useEffect(() => {
    updateScrollLeftRef.current = updateScrollLeft
  })

  // Lays out the street and centers it in view. Queued after
  // handleStreetResize's frame so it centers against the new layout.
  const layoutAndCenterStreet = useCallback(() => {
    handleStreetResize()
    window.requestAnimationFrame(() => updateScrollLeftRef.current())
  }, [handleStreetResize])

  // On mount, lay out the street before the first paint.
  // Later resizes go through the observer below.
  useLayoutEffect(() => {
    const resizeType = onResize() // position the street
    updateScrollLeft() // center it
    // Triggers StreetEditable to measure the building width.
    if (resizeType !== undefined) setResizeType(resizeType)
  }, [])

  // The street is laid out against its own container, which can resize
  // without the window resizing (e.g. page layout changes). The observer
  // also fires once on mount.
  useEffect(() => {
    const el = sectionEl.current
    if (!el) return

    const observer = new ResizeObserver(layoutAndCenterStreet)
    observer.observe(el)

    return () => {
      observer.disconnect()
    }
  }, [layoutAndCenterStreet])

  useEffect(() => {
    // Two cases where scrollLeft might have to be updated:
    // 1) Building width has changed due to segments being dragged in/out of
    //    StreetView or being resized
    // 2) Street width changed causing remainingWidth to change, but not
    //    building width
    // Nothing to compare against on the first render.
    if (prevState === null) return
    if (
      prevState?.boundaryWidth !== boundaryWidth ||
      (prevState?.resizeType === STREETVIEW_RESIZED && resizeType !== undefined)
    ) {
      const deltaX = boundaryWidth - (prevState?.boundaryWidth ?? 0)

      // If segment was resized (either dragged or incremented), update
      // scrollLeft to make up for margin change.
      if (
        prevState?.resizeType === SEGMENT_RESIZED ||
        prevState?.resizeType === resizeType
      ) {
        updateScrollLeft(deltaX)
      } else if (prevState?.resizeType === STREETVIEW_RESIZED) {
        // If StreetView was resized/changed (either viewport, streetWidth,
        // or street itself), update scrollLeft to center street view and
        // check if margins need to be updated.
        updateScrollLeft()
        resizeStreetExtent(SEGMENT_RESIZED, true)
      }
    }
  }, [boundaryWidth, resizeType, updateScrollLeft, prevState])

  useEffect(() => {
    // Updating margins when segment is resized by dragging is handled in resizing.js
    if (
      prevState?.street.occupiedWidth !== street.occupiedWidth &&
      draggingType !== DRAGGING_TYPE_RESIZE
    ) {
      // Check if occupiedWidth changed because segment was changed (resized, added, or removed)
      // or because gallery street was changed, and update accordingly.
      const resizeType =
        street.id !== prevState?.street.id
          ? STREETVIEW_RESIZED
          : SEGMENT_RESIZED
      const dontDelay = resizeType === STREETVIEW_RESIZED
      resizeStreetExtent(resizeType, dontDelay)
    }
  }, [street, prevState, draggingType])

  function resizeStreetExtent(resizeType: number, dontDelay: boolean): void {
    const marginUpdated = updateStreetMargin(
      sectionCanvasEl.current,
      sectionEl.current,
      dontDelay
    )

    if (marginUpdated) {
      setResizeType(resizeType)
    }
  }

  /**
   * Event handler for street scrolling.
   */
  function handleStreetScroll(_event: React.UIEvent<HTMLElement>): void {
    // Place all scroll-based positioning effects inside of a "raf"
    // callback for better performance.
    window.requestAnimationFrame(() => {
      const scrollIndicators = calculateScrollIndicators(
        sectionEl.current,
        street.width
      )

      if (scrollIndicators !== undefined) {
        setScrollIndicators(scrollIndicators)
        setScrollPos(getStreetScrollPosition())
      }
    })
  }

  function scrollStreet(left: boolean, far = false): void {
    const el = sectionEl.current
    if (!el) return

    let newScrollLeft

    if (left) {
      if (far) {
        newScrollLeft = 0
      } else {
        newScrollLeft = el.scrollLeft - el.offsetWidth * 0.5
      }
    } else {
      if (far) {
        newScrollLeft = el.scrollWidth - el.offsetWidth
      } else {
        newScrollLeft = el.scrollLeft + el.offsetWidth * 0.5
      }
    }

    animate(el, { scrollLeft: newScrollLeft }, 300)
  }

  /**
   * Boundary width is usually fixed to SCREEN_BOUNDARY_WIDTH, but can grow to fill
   * the remaining space if the street section or the viewport is wider than
   * the street width + building space. This function is triggered by actions
   * that can cause either of those conditions to be true (a slice resize action,
   * or a viewport resize action)
   *
   * The provided element is the main container of the StreetEditable component.
   * When something in that component calls this function, the boundary width
   * needs to be recalculated.
   *
   * TODO: There is probably a better way to do this. This interacts with
   * tracking scroll position, etc.
   */
  function getBoundaryWidth(el: HTMLElement | null): void {
    if (el === null || !sectionEl.current) return
    const left =
      el.getBoundingClientRect().left -
      sectionEl.current.getBoundingClientRect().left +
      getStreetScrollPosition()

    let width = left
    if (width < SCREEN_BOUNDARY_WIDTH) {
      width = SCREEN_BOUNDARY_WIDTH
    }

    setBoundaryWidth(width)
    setResizeType(undefined)
  }

  function getStreetScrollPosition(): number {
    return sectionEl.current?.scrollLeft ?? 0
  }

  /**
   * Updates a segment or building's CSS `perspective-origin` property according
   * to its current position in the street and on the screen, which is used
   * when it animates in or out. Because this reads and writes to DOM, only call
   * this function after a render. Do not set state or call other side effects
   * from this function.
   */
  function updatePerspective(el: HTMLElement | null): void {
    if (el === null || !sectionEl.current) return

    const outer = sectionEl.current.getBoundingClientRect()
    const left = el.getBoundingClientRect().left - outer.left
    const perspective = -(left - outer.width / 2)

    el.style.perspectiveOrigin = perspective / 2 + 'px 50%'
  }

  return (
    <>
      <section
        id="street-section-outer"
        onScroll={handleStreetScroll}
        ref={sectionEl}
      >
        <section id="street-section-inner">
          <PopupContainerGroup>
            <section id="street-section-canvas" ref={sectionCanvasEl}>
              <Boundary
                position="left"
                width={boundaryWidth}
                updatePerspective={updatePerspective}
              />
              <StreetEditable
                resizeType={resizeType}
                setBoundaryWidth={getBoundaryWidth}
                updatePerspective={updatePerspective}
                draggingType={draggingType}
                ref={slicesEl}
              />
              <Boundary
                position="right"
                width={boundaryWidth}
                updatePerspective={updatePerspective}
              />
              <ResizeGuides />
              <EmptySegmentContainer />
              <div className="street-section-ground" />
            </section>
          </PopupContainerGroup>
        </section>
        <div id="street-section-popup-boundary" />
      </section>
      <SkyBox scrollPos={scrollPos} />
      <ScrollIndicators
        left={scrollIndicators.left}
        right={scrollIndicators.right}
        scrollStreet={scrollStreet}
      />
    </>
  )
}
