import { useState, useEffect, useRef } from "react";
import { useConnection, CONNECTION_STATES } from "../contexts/ConnectionContext";
import { WifiOff, AlertTriangle, CheckCircle2, Activity, RefreshCw } from "lucide-react";

export default function OfflineBanner() {
  const { connectionState, isChecking, checkConnection, openDiagnostic } = useConnection();
  const [showRestoredBanner, setShowRestoredBanner] = useState(false);
  const prevConnectionStateRef = useRef(connectionState);

  useEffect(() => {
    const prevState = prevConnectionStateRef.current;
    if (
      (prevState === CONNECTION_STATES.OFFLINE || prevState === CONNECTION_STATES.SERVER_UNAVAILABLE) &&
      connectionState === CONNECTION_STATES.ONLINE
    ) {
      setShowRestoredBanner(true);
      const timer = setTimeout(() => {
        setShowRestoredBanner(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    prevConnectionStateRef.current = connectionState;
  }, [connectionState]);

  if (showRestoredBanner) {
    return (
      <div className="fixed top-0 left-0 right-0 z-[9990] bg-emerald-600 text-white text-xs py-2 px-4 flex items-center justify-center gap-2 shadow-lg transition-all duration-300 animate-fadeIn">
        <CheckCircle2 size={16} />
        <span className="font-bold">Connection restored.</span>
        <span className="hidden sm:inline">HostelMate is connected and ready.</span>
      </div>
    );
  }

  if (connectionState === CONNECTION_STATES.OFFLINE) {
    return (
      <div className="fixed top-0 left-0 right-0 z-[9990] bg-gradient-to-r from-rose-700 via-rose-600 to-amber-700 text-white text-xs py-2 px-4 flex items-center justify-center gap-3 shadow-lg transition-all duration-300">
        <div className="flex items-center gap-2">
          <WifiOff size={16} />
          <span className="font-bold">You are offline.</span>
          <span className="hidden sm:inline">Changes require an active connection and are not saved until online.</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isChecking}
            onClick={() => checkConnection(true)}
            className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer flex items-center gap-1 disabled:opacity-60"
          >
            <RefreshCw size={12} className={isChecking ? "animate-spin" : ""} />
            <span>{isChecking ? "Retrying..." : "Retry"}</span>
          </button>
          <button
            type="button"
            onClick={openDiagnostic}
            className="underline hover:text-slate-200 text-xs font-semibold cursor-pointer flex items-center gap-1"
          >
            <Activity size={12} /> Diagnostics
          </button>
        </div>
      </div>
    );
  }

  if (connectionState === CONNECTION_STATES.SERVER_UNAVAILABLE) {
    return (
      <div className="fixed top-0 left-0 right-0 z-[9990] bg-gradient-to-r from-amber-700 via-amber-600 to-orange-700 text-white text-xs py-2 px-4 flex items-center justify-center gap-3 shadow-lg transition-all duration-300">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} />
          <span className="font-bold">Server unreachable.</span>
          <span className="hidden sm:inline">Your device is online, but the HostelMate server did not respond.</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isChecking}
            onClick={() => checkConnection(true)}
            className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer flex items-center gap-1 disabled:opacity-60"
          >
            <RefreshCw size={12} className={isChecking ? "animate-spin" : ""} />
            <span>{isChecking ? "Retrying..." : "Retry"}</span>
          </button>
          <button
            type="button"
            onClick={openDiagnostic}
            className="underline hover:text-slate-200 text-xs font-semibold cursor-pointer flex items-center gap-1"
          >
            <Activity size={12} /> Diagnostics
          </button>
        </div>
      </div>
    );
  }

  return null;
}
