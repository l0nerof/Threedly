import { useEffect } from "react";

const DIALOGS = "[role='dialog'], [role='alertdialog']";
const FIELDS = "input, textarea, select, [contenteditable]";

/** The key is a letter of its own on a Ukrainian keyboard. */
function isKeyK({ code, key }: KeyboardEvent) {
  return (
    key.toLowerCase() === "k" || (code === "KeyK" && !/^[a-z]$/i.test(key))
  );
}

/** Ctrl+K or ⌘K anywhere opens and closes, "/" opens when nobody is typing. */
export function useSearchKeys(
  isOpen: boolean,
  setIsOpen: (isOpen: boolean) => void,
) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const isElsewhere = !isOpen && target?.closest(DIALOGS);
      if (event.defaultPrevented || event.repeat || event.altKey || isElsewhere)
        return;

      if (event.ctrlKey || event.metaKey) {
        if (event.shiftKey || !isKeyK(event)) return;
        event.preventDefault();
        setIsOpen(!isOpen);
      } else if (event.key === "/" && !isOpen && !target?.closest(FIELDS)) {
        event.preventDefault();
        setIsOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);
}
