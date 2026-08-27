# Restore Academy Lesson Scrolling

## Goal
Make long Academy lessons scroll normally on desktop and mobile while preserving the current Reader Mode presentation.

## Confirmed cause
`DashboardLayout` provides the non-Builder pages with a dedicated scrolling outlet. However, the Builder remains mounted in the background and its mount effect sets that shared outlet's inline `overflow` to `hidden`. Because the Builder no longer unmounts during normal navigation, the cleanup does not run and the Academy lesson becomes locked.

## Changes
1. Remove the obsolete shared-outlet scroll mutation from `Builder`; Builder already has its own fixed, overflow-hidden container in `DashboardLayout`.
2. Update Academy lesson navigation to reset `#dashboard-outlet` to the top instead of calling `window.scrollTo`, since the outlet—not the browser window—is the active scroll container.
3. Keep Reader Mode styling and controls unchanged.
4. Verify a full Academy lesson can scroll to its completion button with mouse wheel and touch-style scrolling, and confirm the Builder remains fixed within its workspace.

## Technical details
- Edit `src/pages/Builder.tsx` to remove the stale effect that writes `dashboard-outlet.style.overflow`.
- Edit `src/pages/academy/AcademyLesson.tsx` to set the dashboard outlet's `scrollTop` when the lesson changes.
- Validate both `/academy/:trackId/:lessonId` and `/builder` at desktop and mobile viewport sizes.