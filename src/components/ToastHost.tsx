import { lazy, Suspense, useEffect, useState } from "react";
import { hasPendingNotices, NOTICE_EVENT } from "@/lib/notifications";
import ErrorBoundary from "./ErrorBoundary";

const Toaster = lazy(() => import("./ui/sonner"));

/** Toast rendering is downloaded only when a visitor actually needs a notification. */
export default function ToastHost() {
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    const load = () => setNeeded(true);
    window.addEventListener(NOTICE_EVENT, load);
    if (hasPendingNotices()) load();
    return () => window.removeEventListener(NOTICE_EVENT, load);
  }, []);
  return needed ? <ErrorBoundary fallback={null}><Suspense fallback={null}><Toaster /></Suspense></ErrorBoundary> : null;
}
