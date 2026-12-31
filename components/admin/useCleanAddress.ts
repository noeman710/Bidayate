import { useEffect } from "react";

/** Takes `?new=1` out of the address once the form is open, so reloading the page does not open it again. */
export function useCleanAddress(path: string, adding: boolean) {
  useEffect(() => {
    if (adding) window.history.replaceState(null, "", path);
  }, [path, adding]);
}
