import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, RefreshCw } from "lucide-react";

const ENDPOINTS = [
  {
    id: "api-production",
    slug: "api-production",
    name: "Core API Cluster • Production",
    url: "https://api.acme-corp.io/v2/health",
    uptime: "99.98%",
    uptimeNote: "100% Operational (24h)",
    baseLatency: 28,
    p95: "24.6ms",
    sslDays: "142d",
    interval: "1 min",
    degradedIndices: [19],
    latencies: [
      24, 26, 29, 25, 27, 31, 28, 26, 24, 29,
      27, 25, 30, 28, 26, 27, 29, 31, 28, 412,
      36, 29, 27, 26, 28, 25, 27, 26, 29, 28,
    ],
  },
  {
    id: "auth-edge",
    slug: "auth-edge",
    name: "Auth & SSO Edge • Global",
    url: "https://auth.acme-corp.io/.well-known/health",
    uptime: "100.00%",
    uptimeNote: "All Edge PoPs Healthy",
    baseLatency: 19,
    p95: "21.4ms",
    sslDays: "218d",
    interval: "1 min",
    degradedIndices: [],
    latencies: [
      18, 19, 20, 17, 18, 21, 19, 18, 20, 19,
      18, 22, 19, 17, 19, 20, 18, 19, 21, 18,
      17, 19, 20, 18, 19, 18, 21, 19, 18, 19,
    ],
  },
  {
    id: "checkout-web",
    slug: "checkout-web",
    name: "Checkout Gateway • EU-West",
    url: "https://pay.acme-corp.io/status",
    uptime: "99.91%",
    uptimeNote: "1 Latency Spike Resolved",
    baseLatency: 44,
    p95: "62.8ms",
    sslDays: "89d",
    interval: "2 min",
    degradedIndices: [9, 10],
    latencies: [
      42, 45, 41, 43, 47, 44, 46, 42, 49, 386,
      294, 58, 46, 43, 42, 45, 44, 41, 43, 46,
      44, 42, 45, 43, 41, 44, 46, 43, 42, 44,
    ],
  },
];

function formatMinutesAgo(idx, total) {
  const mins = total - 1 - idx;
  if (mins === 0) return "Just now";
  return `${mins}m ago`;
}

function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function InteractiveConsolePreview() {
  const cardRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    getPrefersReducedMotion
  );
  const [hydrated, setHydrated] = useState(getPrefersReducedMotion);
  const [activeId, setActiveId] = useState(ENDPOINTS[0].id);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [pinnedIdx, setPinnedIdx] = useState(null);
  const [secondsAgo, setSecondsAgo] = useState(2);
  const [sweeping, setSweeping] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const activeEndpoint = useMemo(
    () => ENDPOINTS.find((ep) => ep.id === activeId) || ENDPOINTS[0],
    [activeId]
  );

  // Listen for reduced motion preference changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setHydrated(true);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Brief lazy skeleton-to-live hydration effect on mount
  useEffect(() => {
    if (hydrated) return undefined;
    const timer = window.setTimeout(() => setHydrated(true), 420);
    return () => window.clearTimeout(timer);
  }, [hydrated]);

  // Ticking "Synchronized Xs ago" counter
  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsAgo((s) => (s >= 59 ? 1 : s + 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const bars = useMemo(() => {
    return activeEndpoint.latencies.map((ms, idx) => {
      const degraded = activeEndpoint.degradedIndices.includes(idx);
      const adjustedMs =
        idx === activeEndpoint.latencies.length - 1
          ? Math.max(12, ms + jitter)
          : ms;
      return {
        idx,
        ms: adjustedMs,
        degraded,
        status: degraded ? "503 Slow" : "200 OK",
        timeLabel: formatMinutesAgo(idx, activeEndpoint.latencies.length),
      };
    });
  }, [activeEndpoint, jitter]);

  const inspectedBar =
    hoveredIdx !== null
      ? bars[hoveredIdx]
      : pinnedIdx !== null
        ? bars[pinnedIdx]
        : null;

  const displayedLatency = inspectedBar
    ? inspectedBar.ms
    : Math.max(12, activeEndpoint.baseLatency + jitter);

  const displayedStatus = inspectedBar ? inspectedBar.status : "200 OK";
  const displayedDegraded = inspectedBar ? inspectedBar.degraded : false;

  const triggerPingSweep = () => {
    if (sweeping) return;
    setSweeping(true);
    setSweepKey((k) => k + 1);
    setSecondsAgo(0);
    const delta = Math.round((Math.random() - 0.5) * 6);
    setJitter(delta);
    window.setTimeout(() => {
      setSweeping(false);
    }, 950);
  };

  const handleEndpointSwitch = (id) => {
    if (id === activeId) return;
    setActiveId(id);
    setPinnedIdx(null);
    setHoveredIdx(null);
    setJitter(0);
    setSecondsAgo(0);
    setSweepKey((k) => k + 1);
    setSweeping(true);
    window.setTimeout(() => setSweeping(false), 820);
  };

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 3.5,
      ry: (px - 0.5) * 4.5,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    setHoveredIdx(null);
  };

  return (
    <div
      className="mx-auto mt-12 max-w-5xl"
      style={{ perspective: "1200px" }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition:
            tilt.rx === 0 && tilt.ry === 0
              ? "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 0.12s ease-out",
          willChange: "transform",
        }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] transition-shadow duration-300 hover:shadow-[0_28px_65px_-26px_rgba(79,70,229,0.24)]"
      >
        {/* Terminal Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#0F172A] px-4 py-2.5 text-xs text-slate-300 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500 transition-transform hover:scale-125" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 transition-transform hover:scale-125" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 transition-transform hover:scale-125" />
            <span className="ml-2 truncate font-mono text-[11px] text-slate-400 sm:text-xs">
              stillup.dev/monitors/{activeEndpoint.slug}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 text-emerald-400 sm:inline-flex">
              <span className="relative flex h-2 w-2">
                <span className="pw-ping-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="tabular-nums">
                Synchronized {secondsAgo}s ago
              </span>
            </span>

            <button
              type="button"
              onClick={triggerPingSweep}
              disabled={sweeping}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-all hover:border-indigo-400/60 hover:bg-slate-700 active:scale-95 disabled:opacity-60"
            >
              <RefreshCw
                size={11}
                className={sweeping ? "animate-spin text-indigo-300" : ""}
              />
              {sweeping ? "Probing…" : "Ping Now"}
            </button>
          </div>
        </div>

        {/* Interactive Endpoint Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50/80 px-4 py-2 sm:px-5">
          {ENDPOINTS.map((ep) => {
            const isActive = ep.id === activeId;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => handleEndpointSwitch(ep.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-white text-[#4F46E5] shadow-xs ring-1 ring-slate-200/80"
                    : "text-slate-500 hover:bg-slate-200/60 hover:text-slate-800"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    ep.degradedIndices.length > 0
                      ? "bg-[#D97706]"
                      : "bg-[#16A34A]"
                  }`}
                />
                {ep.slug}
              </button>
            );
          })}
          <span className="ml-auto hidden text-[11px] text-slate-400 lg:inline">
            Hover or click bars to inspect telemetry
          </span>
        </div>

        {/* Card Body */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-3">
          <div className="space-y-4 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div key={activeEndpoint.id} className="transition-opacity duration-300">
                <p className="text-xs font-medium text-slate-500">
                  {activeEndpoint.name}
                </p>
                <p className="font-mono text-xs text-[#4F46E5]">
                  {activeEndpoint.url}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#15803D] tabular-nums">
                <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                {activeEndpoint.uptime} Uptime
              </span>
            </div>

            {/* Interactive Heartbeat Strip with Lazy Skeleton Hydration */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  {inspectedBar ? (
                    <span className="font-medium text-slate-700 tabular-nums">
                      Check #{inspectedBar.idx + 1} • {inspectedBar.timeLabel} •{" "}
                      <span
                        className={
                          inspectedBar.degraded
                            ? "text-[#D97706]"
                            : "text-[#15803D]"
                        }
                      >
                        {inspectedBar.ms}ms ({inspectedBar.status})
                      </span>
                    </span>
                  ) : (
                    "Last 30 checks"
                  )}
                </span>
                <span className="font-medium text-[#15803D]">
                  {activeEndpoint.uptimeNote}
                </span>
              </div>

              {!hydrated ? (
                <div className="flex h-8 items-center gap-1" aria-hidden="true">
                  {Array.from({ length: 30 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="pw-shimmer h-full flex-1 rounded-xs"
                    />
                  ))}
                </div>
              ) : (
                <div
                  key={`${activeEndpoint.id}-${sweepKey}`}
                  className="flex h-8 items-end gap-1"
                  role="list"
                  aria-label="Interactive uptime check history"
                >
                  {bars.map((bar) => {
                    const isFocused =
                      hoveredIdx === bar.idx || pinnedIdx === bar.idx;
                    const barColor = bar.degraded
                      ? "bg-[#D97706] hover:bg-[#B45309]"
                      : "bg-[#16A34A] hover:bg-[#15803D]";

                    return (
                      <button
                        key={bar.idx}
                        type="button"
                        role="listitem"
                        onMouseEnter={() => setHoveredIdx(bar.idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() =>
                          setPinnedIdx((prev) =>
                            prev === bar.idx ? null : bar.idx
                          )
                        }
                        title={`Check #${bar.idx + 1}: ${bar.ms}ms • ${bar.status} (${bar.timeLabel})`}
                        style={{
                          animationDelay: `${bar.idx * 18}ms`,
                        }}
                        className={`${
                          sweeping || sweepKey === 0 ? "pw-bar-sweep" : ""
                        } relative flex-1 origin-bottom cursor-pointer rounded-xs transition-all duration-150 ${barColor} ${
                          isFocused
                            ? "h-full scale-x-110 ring-2 ring-[#4F46E5]/50"
                            : "h-[88%] hover:h-full"
                        }`}
                        aria-label={`Check ${bar.idx + 1}, ${bar.ms} milliseconds, ${bar.status}`}
                      />
                    );
                  })}
                </div>
              )}

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>30m ago</span>
                <span className="font-mono text-[10px] text-slate-400">
                  {pinnedIdx !== null
                    ? `Pinned #${pinnedIdx + 1} (click again to release)`
                    : "Click a bar to pin metrics"}
                </span>
                <span>Now</span>
              </div>
            </div>
          </div>

          {/* Live Metrics Side Panel */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            {!hydrated ? (
              <div className="space-y-3" aria-hidden="true">
                <div className="pw-shimmer h-5 w-full rounded" />
                <div className="pw-shimmer h-5 w-full rounded" />
                <div className="pw-shimmer h-5 w-3/4 rounded" />
                <div className="border-t border-slate-200 pt-2.5">
                  <div className="pw-shimmer h-4 w-5/6 rounded" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {inspectedBar ? "Check Latency" : "Avg Latency"}
                  </span>
                  <span
                    className={`text-sm font-semibold tabular-nums transition-colors duration-200 ${
                      displayedDegraded ? "text-[#D97706]" : "text-slate-900"
                    }`}
                  >
                    {displayedLatency}ms
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status Code</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors duration-200 ${
                      displayedDegraded
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#DCFCE7] text-[#15803D]"
                    }`}
                  >
                    {displayedStatus}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Check Interval</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                    <Clock size={12} />
                    {activeEndpoint.interval}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
                  P95 Latency:{" "}
                  <strong className="text-slate-900">
                    {activeEndpoint.p95}
                  </strong>{" "}
                  • SSL Valid:{" "}
                  <strong className="text-[#15803D]">
                    {activeEndpoint.sslDays}
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
