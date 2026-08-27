import type { ReactNode } from "react";
import { useReader } from "@/contexts/ReaderContext";
import { readerStyle } from "@/lib/reader/preferences";
import ReaderControls from "./ReaderControls";

interface Props {
  children: ReactNode;
  /** Hide the floating control (e.g. when a parent already renders one). */
  hideControls?: boolean;
  className?: string;
  /** Classes applied to the element that actually wraps the content. */
  contentClassName?: string;
}

/**
 * Wraps long-form content. When Reader Mode is on, body copy inside picks up
 * the user's font, size, line height, measure and contrast via CSS variables.
 */
export default function ReaderSurface({ children, hideControls, className, contentClassName }: Props) {
  const { prefs } = useReader();

  return (
    <div className={`relative ${className ?? ""}`}>
      {!hideControls && (
        <div className="pointer-events-none sticky top-2 z-30 flex justify-end">
          <div className="pointer-events-auto">
            <ReaderControls />
          </div>
        </div>
      )}
      <div
        data-reader={prefs.enabled ? "on" : undefined}
        style={prefs.enabled ? readerStyle(prefs) : undefined}
        className={contentClassName}
      >
        {children}
      </div>
    </div>
  );
}

