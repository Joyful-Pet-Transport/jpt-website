import { useEffect, useState } from "react";
import { PlaceOption } from "./phAddress";

type Fetcher = (code: string) => Promise<PlaceOption[]>;

// Loads a list when `code` is given, and tells us if it is still loading
export function useAsyncOptions(fetcher: Fetcher, code: string | null) {
  const [loaded, setLoaded] = useState<{
    code: string;
    options: PlaceOption[];
  } | null>(null);

  useEffect(() => {
    if (code === null) return;
    let cancelled = false;
    fetcher(code)
      .then((options) => {
        if (!cancelled) setLoaded({ code, options });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ code, options: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [fetcher, code]);

  const ready = code !== null && loaded !== null && loaded.code === code;
  return {
    options: ready && loaded ? loaded.options : [],
    loading: code !== null && !ready,
  };
}