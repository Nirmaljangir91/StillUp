import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe,
  Menu,
  Radio,
  ShieldCheck,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import InteractiveConsolePreview from "../components/landing/InteractiveConsolePreview";
import SpotlightCard from "../components/landing/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: Zap,
    title: "1-Minute Cadence Checks",
    desc: "Fast synthetic HTTP(S) probes check your endpoints every 1 to 30 minutes with configurable timeouts.",
    tag: "Core Telemetry",
  },
  {
    icon: Bell,
    title: "Instant Incident Alerts",
    desc: "Automatic email notifications when consecutive failure thresholds are breached, plus recovery alerts.",
    tag: "Flapping Guard",
  },
  {
    icon: Globe,
    title: "Branded Public Status Pages",
    desc: "Share clean public /s/your-slug pages with live uptime ribbons, response latency, and incident logs.",
    tag: "Customer Trust",
  },
  {
    icon: Activity,
    title: "Response-Time Telemetry",
    desc: "Track 24h, 7d, and 30d uptime percentages alongside latency area charts and p95 response benchmarks.",
    tag: "Deep Metrics",
  },
  {
    icon: ShieldCheck,
    title: "SSRF-Safe Probing",
    desc: "Strict URL validation and DNS-level IP filtering block loopback, private, and cloud metadata targets.",
    tag: "Built-In Security",
  },
  {
    icon: Terminal,
    title: "Automated Root Cause Logs",
    desc: "Capture HTTP status codes, timeout events, keyword assertion failures, and full outage duration timelines.",
    tag: "Incident History",
  },
];

const STEPS = [
  {
    step: "01",
    label: "SETUP",
    title: "Add Your Endpoint",
    desc: "Drop in your API or web URL, choose check intervals (1m to 30m), HTTP verbs, custom headers, and keyword checks.",
    badge: "GET /api/v1/health • HTTP 200",
  },
  {
    step: "02",
    label: "PROBING",
    title: "Continuous Heartbeat Checks",
    desc: "Our background probe worker monitors your endpoints on schedule and applies flapping prevention before alerting.",
    badge: "2 Consecutive Checks Rule",
  },
  {
    step: "03",
    label: "ACTION",
    title: "Alert & Share Status",
    desc: "Receive immediate incident notifications and keep customers informed on your hosted public status page.",
    badge: "Live Incident Timeline",
  },
];

const TRUSTED_BRANDS = [
  "Acme Cloud",
  "▲ Vercel",
  "Supabase",
  "Datadog",
  "Stripe",
  "Render",
  "Linear",
];

const FAQS = [
  {
    q: "How does StillUp prevent false downtime alerts?",
    a: "Every monitor includes a configurable flapping prevention rule (2 consecutive failed checks by default). Transient network hiccups are marked degraded without spamming your team unless failures persist.",
  },
  {
    q: "Do I need to install any agent software on my servers?",
    a: "No agent installation is required. StillUp runs external synthetic HTTP/HTTPS checks against any publicly reachable endpoint.",
  },
  {
    q: "What happens when a probe detects an error?",
    a: "StillUp records the HTTP status code, latency, and error reason in your 30-day check log. Once consecutive failures reach your threshold, an ongoing incident is opened and alerts are dispatched.",
  },
  {
    q: "Can I share a status page with my customers?",
    a: "Yes. You can create a public status page with a custom slug (/s/your-brand), attach any of your monitors, and share it without requiring visitors to log in.",
  },
  {
    q: "Is the Hobby plan really free?",
    a: "Yes. You can sign up for free with no credit card required. Paid Pro and Enterprise tiers shown in the pricing table are preview plans for future expansion.",
  },
];

const CURRENT_YEAR = new Date().getFullYear();

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const pageRef = useRef(null);
  const progressBarRef = useRef(null);
  const heroGlowRef = useRef(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // Header scroll state + top reading progress bar
  useEffect(() => {
    let rafId = null;

    const updateScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 12);

      if (progressBarRef.current) {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;
        progressBarRef.current.style.transform = `scaleX(${pct})`;
      }
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // GSAP entrance, lazy scroll-reveal, and parallax animations
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero staggered entrance on mount
      gsap.from("[data-hero-item]", {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // Subtle scroll-linked upward parallax on console preview
      gsap.to("[data-hero-console]", {
        y: -26,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-hero-section]",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Lazy scroll-reveal for individual headings/blocks
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.68,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Staggered lazy scroll-reveal for card grids & lists
      gsap.utils.toArray("[data-reveal-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-reveal-item]");
        if (!items.length) return;

        gsap.from(items, {
          y: 30,
          opacity: 0,
          scale: 0.98,
          duration: 0.62,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 84%",
            once: true,
          },
        });
      });

      // Animated connector line across the 3-step How It Works row
      const connector = pageRef.current?.querySelector("[data-steps-line]");
      if (connector) {
        gsap.fromTo(
          connector,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: connector,
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      // CTA subtle scale-in reveal
      const ctaBox = pageRef.current?.querySelector("[data-cta-box]");
      if (ctaBox) {
        gsap.from(ctaBox, {
          y: 24,
          opacity: 0,
          scale: 0.97,
          duration: 0.7,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ctaBox,
            start: "top 88%",
            once: true,
          },
        });
      }
    });

    return () => mm.revert();
  }, []);

  // Soft cursor-tracking glow behind the hero section
  const handleHeroMouseMove = (e) => {
    if (!heroGlowRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    heroGlowRef.current.style.background = `radial-gradient(560px circle at ${x}% ${y}%, rgba(79, 70, 229, 0.12), transparent 68%)`;
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen overflow-x-clip bg-[#f8f9ff] text-[#0b1c30]"
    >
      {/* Sticky Navbar */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-slate-200/90 bg-white/95 shadow-sm shadow-slate-900/5 backdrop-blur-md"
            : "border-slate-200/70 bg-white/85 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
              <Radio size={18} />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              StillUp
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            {[
              { href: "#features", label: "Features" },
              { href: "#how-it-works", label: "How it works" },
              { href: "#pricing", label: "Pricing" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 transition-colors hover:text-[#4F46E5] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-[#4F46E5] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="group inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-md hover:shadow-indigo-500/25 active:translate-y-0 active:scale-[0.98]"
              >
                Go to Dashboard
                <ArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-lg px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="group inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-md hover:shadow-indigo-500/25 active:translate-y-0 active:scale-[0.98]"
                >
                  Start Free Monitoring
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Scroll Progress Bar */}
        <div className="h-[2px] w-full bg-transparent">
          <div
            ref={progressBarRef}
            style={{ transform: "scaleX(0)" }}
            className="h-full w-full origin-left bg-gradient-to-r from-[#4F46E5] via-indigo-400 to-[#16A34A]"
          />
        </div>

        {/* Smooth Mobile Menu */}
        <div
          className={`pw-accordion-content md:hidden ${
            mobileMenuOpen ? "border-t border-slate-200 bg-white" : "bg-white"
          }`}
          data-open={mobileMenuOpen}
        >
          <div className="pw-accordion-inner">
            <div className="space-y-2 px-4 py-4">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                How it works
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Pricing
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                FAQ
              </a>
              <div className="flex gap-2 pt-2">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-semibold text-white"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        data-hero-section
        onMouseMove={handleHeroMouseMove}
        className="relative overflow-hidden"
      >
        {/* Ambient Dot Grid + Interactive Mouse Glow */}
        <div
          aria-hidden="true"
          className="pw-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        />
        <div
          ref={heroGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-[background] duration-300"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div
              data-hero-item
              className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3.5 py-1 text-xs font-semibold text-[#4F46E5] shadow-xs backdrop-blur-xs"
            >
              <span className="relative flex h-2 w-2">
                <span className="pw-ping-ring absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
              </span>
              Real-time HTTP(S) uptime &amp; status page telemetry
            </div>

            <h1
              data-hero-item
              className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
            >
              Know when your site goes down,{" "}
              <span className="bg-gradient-to-r from-[#4F46E5] to-indigo-500 bg-clip-text text-transparent">
                before your customers do
              </span>
            </h1>

            <p
              data-hero-item
              className="mt-5 text-base leading-7 text-slate-600 sm:text-lg"
            >
              Reliable synthetic heartbeat checks, automated outage detection,
              email alerts, and shareable public status pages that keep your
              engineering team one step ahead.
            </p>

            <div
              data-hero-item
              className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"
            >
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-6 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-lg hover:shadow-indigo-500/30 active:translate-y-0 active:scale-[0.98]"
              >
                {isAuthenticated ? "Open Dashboard" : "Start Free Monitoring"}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-slate-50 hover:text-[#4F46E5] active:translate-y-0 active:scale-[0.98]"
              >
                See How It Works
              </a>
            </div>

            <div
              data-hero-item
              className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-slate-500"
            >
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={14} className="text-[#16A34A]" />
                Free to start
              </span>
              <span>No credit card required</span>
              <span>60-second setup</span>
            </div>
          </div>

          {/* Interactive Live Console Preview Card */}
          <div data-hero-item data-hero-console>
            <InteractiveConsolePreview />
          </div>

          {/* Trusted By Infinite Marquee */}
          <div data-reveal className="mx-auto mt-14 max-w-5xl text-center">
            <p className="text-xs font-medium tracking-wide text-slate-400">
              Trusted by engineering &amp; SRE teams running critical
              infrastructure
            </p>
            <div className="pw-marquee-wrap relative mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              <div className="pw-marquee-track items-center gap-12 text-sm font-semibold text-slate-400">
                {[...TRUSTED_BRANDS, ...TRUSTED_BRANDS].map((brand, idx) => (
                  <span
                    key={`${brand}-${idx}`}
                    className="shrink-0 transition-colors duration-200 hover:text-slate-700"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-slate-200 bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Production Telemetry
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Engineered for zero false alarms and fast resolution
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Everything you need to monitor endpoints, validate responses, and
              communicate outages transparently.
            </p>
          </div>

          <div
            data-reveal-group
            className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} data-reveal-item>
                  <SpotlightCard className="h-full rounded-xl border border-slate-200 bg-[#f8f9ff] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-900/5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4F46E5] text-white transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon size={18} />
                      </span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5] transition-colors duration-200 group-hover:bg-indigo-100">
                        {feat.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {feat.desc}
                    </p>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200 bg-[#f8f9ff] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Instant Setup
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              How StillUp protects your uptime
            </h2>
          </div>

          <div className="relative mt-12">
            {/* Scroll-drawn progress line linking steps on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[52px] right-[16.5%] left-[16.5%] hidden h-[2px] bg-slate-200 md:block"
            >
              <div
                data-steps-line
                className="h-full w-full origin-left bg-gradient-to-r from-[#4F46E5] via-indigo-400 to-[#16A34A]"
              />
            </div>

            <div
              data-reveal-group
              className="relative grid grid-cols-1 gap-6 md:grid-cols-3"
            >
              {STEPS.map((s, idx) => {
                const isActive = activeStep === idx;
                return (
                  <div
                    key={s.step}
                    data-reveal-item
                    onMouseEnter={() => setActiveStep(idx)}
                    onClick={() => setActiveStep(idx)}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border bg-white p-6 transition-all duration-300 hover:-translate-y-1 ${
                      isActive
                        ? "border-indigo-300 shadow-lg shadow-indigo-900/5"
                        : "border-slate-200 hover:border-indigo-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#4F46E5]">
                          {s.step} • {s.label}
                        </span>
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                            isActive
                              ? "scale-125 bg-[#4F46E5] ring-4 ring-indigo-100"
                              : "bg-slate-200"
                          }`}
                        />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-slate-900">
                        {s.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {s.desc}
                      </p>
                    </div>
                    <div
                      className={`mt-5 flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-colors duration-300 ${
                        isActive
                          ? "bg-[#0F172A] text-emerald-300"
                          : "bg-[#F8FAFC] text-slate-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive
                            ? "bg-emerald-400"
                            : "bg-[#16A34A]/60"
                        }`}
                      />
                      {s.badge}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing (Static Preview per README) */}
      <section
        id="pricing"
        className="border-t border-slate-200 bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Simple Pricing
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Scale your uptime monitoring with zero hidden fees
            </h2>

            {/* Sliding Pill Toggle */}
            <div className="relative mt-6 inline-grid grid-cols-2 items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-md bg-white shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: annualBilling
                    ? "translateX(100%)"
                    : "translateX(0%)",
                }}
              />
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`relative z-10 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  !annualBilling ? "text-slate-900" : "text-slate-500"
                }`}
              >
                Monthly billing
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`relative z-10 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  annualBilling ? "text-slate-900" : "text-slate-500"
                }`}
              >
                Annual billing (-20%)
              </button>
            </div>
          </div>

          <div
            data-reveal-group
            className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            {/* Hobby */}
            <div
              data-reveal-item
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-900/5"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Hobby &amp; Starter
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  For indie hackers and side projects.
                </p>
                <p className="mt-5 text-3xl font-bold text-slate-900 tabular-nums">
                  $0{" "}
                  <span className="text-sm font-normal text-slate-500">
                    /mo forever
                  </span>
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                  {[
                    "HTTP(S) synthetic monitors",
                    "1-minute to 30-minute intervals",
                    "Instant email outage alerts",
                    "30-day check telemetry retention",
                    "Public hosted status pages",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check
                        size={15}
                        className="shrink-0 text-[#16A34A] transition-transform duration-200 group-hover:scale-110"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-semibold text-white transition-all duration-200 hover:bg-[#4338CA] hover:shadow-md hover:shadow-indigo-500/20 active:scale-[0.98]"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro (Static Post-Launch) */}
            <div
              data-reveal-item
              className="group relative flex flex-col justify-between rounded-xl border-2 border-[#4F46E5] bg-[#f8f9ff] p-6 shadow-md shadow-indigo-900/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-indigo-500/15"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Pro Fleet
                  </h3>
                  <span className="rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    Post-Launch
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  For growing teams requiring fast incident loops.
                </p>
                <p className="mt-5 flex items-baseline gap-1 text-3xl font-bold text-slate-900 tabular-nums">
                  <span
                    key={annualBilling ? "pro-yr" : "pro-mo"}
                    className="pw-price-pop inline-block"
                  >
                    ${annualBilling ? 23 : 29}
                  </span>
                  <span className="text-sm font-normal text-slate-500">
                    /month
                  </span>
                  {annualBilling && (
                    <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Save $72/yr
                    </span>
                  )}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                  {[
                    "50 high-frequency monitors",
                    "30-second ultra-fast checks",
                    "Slack, PagerDuty & SMS alerts",
                    "Custom domain status page with SSL",
                    "SSL certificate expiration radar",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check
                        size={15}
                        className="shrink-0 text-[#4F46E5] transition-transform duration-200 group-hover:scale-110"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled
                className="mt-8 inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-lg border border-indigo-200 bg-white text-sm font-semibold text-indigo-400"
              >
                Coming Post-Launch
              </button>
            </div>

            {/* Enterprise (Static Post-Launch) */}
            <div
              data-reveal-item
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-900/5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Enterprise &amp; Scale
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    Post-Launch
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  For mission-critical global systems.
                </p>
                <p className="mt-5 flex items-baseline gap-1 text-3xl font-bold text-slate-900 tabular-nums">
                  <span
                    key={annualBilling ? "ent-yr" : "ent-mo"}
                    className="pw-price-pop inline-block"
                  >
                    ${annualBilling ? 79 : 99}
                  </span>
                  <span className="text-sm font-normal text-slate-500">
                    /month
                  </span>
                  {annualBilling && (
                    <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Save $240/yr
                    </span>
                  )}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                  {[
                    "250+ tailored monitors",
                    "Private VPC probe agents",
                    "SAML SSO & Role-Based Access",
                    "99.99% service SLA",
                    "Dedicated account architect",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check
                        size={15}
                        className="shrink-0 text-[#16A34A] transition-transform duration-200 group-hover:scale-110"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled
                className="mt-8 inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-400"
              >
                Coming Post-Launch
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="border-t border-slate-200 bg-[#f8f9ff] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2
            data-reveal
            className="text-center text-3xl font-bold tracking-tight text-slate-900"
          >
            Frequently Asked Questions
          </h2>
          <div data-reveal-group className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  data-reveal-item
                  className={`overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
                    isOpen
                      ? "border-indigo-200 shadow-sm shadow-indigo-900/5"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:text-[#4F46E5]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? "rotate-180 text-[#4F46E5]"
                          : "text-slate-400"
                      }`}
                    />
                  </button>
                  <div className="pw-accordion-content" data-open={isOpen}>
                    <div className="pw-accordion-inner">
                      <p className="border-t border-slate-100 px-5 py-4 text-sm leading-6 text-slate-600">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA + Footer */}
      <section className="relative overflow-hidden bg-[#0F172A] py-16 text-white">
        <div
          aria-hidden="true"
          className="pw-dot-grid-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <div
          data-cta-box
          className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6"
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Stop finding out about downtime from users.
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Get set up in 60 seconds with real-time HTTP(S) checks and public
            status pages.
          </p>
          <Link
            to={isAuthenticated ? "/dashboard" : "/register"}
            className="group mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#4F46E5] px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4338CA] hover:shadow-indigo-500/40 active:translate-y-0 active:scale-[0.98]"
          >
            {isAuthenticated ? "Open Dashboard" : "Start Monitoring Free"}
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-800 bg-[#0F172A] py-8 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white">
            <Radio size={15} className="text-[#4F46E5]" />
            <span className="font-semibold">StillUp</span>
          </div>
          <p>© {CURRENT_YEAR} StillUp. Uptime Monitoring SaaS.</p>
        </div>
      </footer>
    </div>
  );
}
