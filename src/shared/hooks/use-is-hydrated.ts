import * as React from "react";

const subscribe = () => () => {};

/** False on the server and while its HTML is being hydrated, then true. */
export function useIsHydrated() {
  return React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
