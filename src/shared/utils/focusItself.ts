/**
 * For `onOpenAutoFocus`: by itself the focus would start on the first button
 * inside, where a second Enter presses it unread.
 */
export function focusItself(event: Event) {
  event.preventDefault();
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
}
