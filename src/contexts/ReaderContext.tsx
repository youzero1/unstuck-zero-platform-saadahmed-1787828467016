import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_READER_PREFERENCES,
  loadReaderPreferences,
  saveReaderPreferences,
  type ReaderPreferences,
} from "@/lib/reader/preferences";

interface ReaderContextValue {
  prefs: ReaderPreferences;
  update: (patch: Partial<ReaderPreferences>) => void;
  toggle: () => void;
  reset: () => void;
}

const ReaderContext = createContext<ReaderContextValue | null>(null);

export function ReaderProvider({ children }: { children: ReactNode }) {
  // Read localStorage during initial state so there is no flash of default styling.
  const [prefs, setPrefs] = useState<ReaderPreferences>(() => loadReaderPreferences());

  const persist = useCallback((next: ReaderPreferences) => {
    setPrefs(next);
    saveReaderPreferences(next);
  }, []);

  const update = useCallback(
    (patch: Partial<ReaderPreferences>) => {
      setPrefs((current) => {
        const next = { ...current, ...patch };
        saveReaderPreferences(next);
        return next;
      });
    },
    [],
  );

  const toggle = useCallback(() => update({ enabled: !prefs.enabled }), [update, prefs.enabled]);
  const reset = useCallback(() => persist({ ...DEFAULT_READER_PREFERENCES, enabled: prefs.enabled }), [persist, prefs.enabled]);

  const value = useMemo(() => ({ prefs, update, toggle, reset }), [prefs, update, toggle, reset]);

  return <ReaderContext.Provider value={value}>{children}</ReaderContext.Provider>;
}

export function useReader(): ReaderContextValue {
  const ctx = useContext(ReaderContext);
  if (!ctx) {
    throw new Error("useReader must be used inside a ReaderProvider");
  }
  return ctx;
}
