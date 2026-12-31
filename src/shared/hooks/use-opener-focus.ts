import { useRef } from "react";

type FocusHandlers = {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
};

/**
 * Radix gives the focus back only to a Trigger: a dialog that is opened from
 * the state would leave the keyboard at the top of the page. These handlers
 * bring it back to whatever had it before.
 */
export function useOpenerFocus({
  onOpenAutoFocus,
  onCloseAutoFocus,
}: FocusHandlers): Required<FocusHandlers> {
  const openerRef = useRef<Element | null>(null);
  // The section around it is next in line when the opener goes away meanwhile.
  const sectionRef = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: (event) => {
      const opener = document.activeElement;
      openerRef.current = opener;
      sectionRef.current =
        opener?.closest<HTMLElement>("section[tabindex]") ?? null;
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event) => {
      onCloseAutoFocus?.(event);
      const opener = openerRef.current;
      // Safari does not focus a clicked button: the Trigger is Radix's then.
      if (
        event.defaultPrevented ||
        opener === document.body ||
        !(opener instanceof HTMLElement)
      )
        return;
      event.preventDefault();
      opener.focus();
      if (document.activeElement !== opener)
        sectionRef.current?.focus({ preventScroll: true });
    },
  };
}
