/**
 * For `onInteractOutside`: a notice lies over every open layer, so to press it
 * is not to press beside the layer.
 */
export function ignoreNotices(event: Event) {
  if (
    event.target instanceof Element &&
    event.target.closest("[data-sonner-toaster]")
  )
    event.preventDefault();
}
