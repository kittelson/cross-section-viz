import { useEffect, useRef } from 'react'
import { useDragLayer, type XYCoord } from 'react-dnd'

import { usePrevious } from '@/streetmix/client/src/util/usePrevious.js'
import { SegmentCanvas } from './SegmentCanvas.js'
import { DragTypes, type DragType, type DraggedItem } from './drag_and_drop.js'
import { RENDER_SCALE } from './constants.js'
import './SegmentDragLayer.css'

const DRAG_OFFSET_Y_PALETTE = (-340 - 150) * RENDER_SCALE // TODO: Document magic numbers
const MAX_DRAG_DEGREE = 20

function getDegree(
  currentOffset: XYCoord | null,
  prevOffset: XYCoord | null
): number {
  let deg
  if (currentOffset === null || prevOffset === null) {
    deg = 0
  } else {
    deg = currentOffset.x - prevOffset.x
  }

  if (deg > MAX_DRAG_DEGREE) {
    deg = MAX_DRAG_DEGREE
  } else if (deg < -MAX_DRAG_DEGREE) {
    deg = -MAX_DRAG_DEGREE
  }

  return deg
}

function applySegmentStyle(
  el: HTMLDivElement | null,
  layer: HTMLDivElement | null,
  type: DragType,
  item: DraggedItem,
  currentOffset: XYCoord | null,
  deg = 0
): void {
  if (currentOffset === null || el === null || layer === null) return

  // The drag layer is positioned inside the editor, not the viewport, so
  // convert react-dnd's viewport offset into layer coordinates.
  const origin = layer.getBoundingClientRect()
  let x = currentOffset.x - origin.left
  let y = currentOffset.y - origin.top
  if (type === DragTypes.PALETTE) {
    x -= item.actualWidth * 4 * RENDER_SCALE // TODO: document magic number, probably TILE_SIZE * PALETTE_MULTIPLIER
    y += DRAG_OFFSET_Y_PALETTE
  }

  el.style.transform = `translate(${x}px, ${y}px) rotateZ(${deg}deg)`
}

export function SegmentDragLayer() {
  const layerEl = useRef<HTMLDivElement>(null)
  const floatingEl = useRef<HTMLDivElement>(null)
  const collectedProps = useDragLayer((monitor) => ({
    item: monitor.getItem(),
    type: monitor.getItemType(),
    currentOffset: monitor.getSourceClientOffset(),
    isDragging: monitor.isDragging(),
  }))
  const { item, type, currentOffset, isDragging } = collectedProps
  const prevOffset = usePrevious(currentOffset)

  useEffect(() => {
    if (isDragging && item && 'id' in item) {
      const deg = getDegree(currentOffset, prevOffset)
      applySegmentStyle(
        floatingEl.current,
        layerEl.current,
        type as DragType,
        item,
        currentOffset,
        deg
      )
    }
  }, [isDragging, currentOffset, prevOffset, type, item])

  return (
    <div className="segment-drag-layer" ref={layerEl}>
      {isDragging && item && 'id' in item && (
        <div className="floating segment" ref={floatingEl}>
          <SegmentCanvas randSeed={item.id} {...item} />
        </div>
      )}
    </div>
  )
}
