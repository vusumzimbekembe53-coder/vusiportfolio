import { Component, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "motion/react";
import Hero3DScene from "./components/Hero3DScene";
import TiltCard from "./components/TiltCard";
import {
  additionalProjects,
  languages,
  profile,
  projects,
  references,
  skillGroups,
  stats,
  timeline,
} from "./data/portfolioData";

const FILTERS = [
  { key: "all", label: "All Work" },
  { key: "mern", label: "Full-Stack MERN" },
  { key: "3d", label: "3D & Interactive" },
  { key: "ecommerce", label: "E-Commerce" },
];

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "background", label: "Background" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
};

function isValidHttpUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function ArrowUpRightIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

function CopyIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function MenuIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

function CloseIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="font-mono text-xs text-sky-400">{profile.handle}</span>
          <p className="text-sm font-medium text-zinc-200">3D scene fallback active</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            Retry 3D Viewport
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function useActiveSection(ids) {
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef(null);
  const menuToggleRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 30, restDelta: 0.001 });
  const navIds = useMemo(() => NAV_LINKS.map((n) => n.id), []);
  const activeSection = useActiveSection(["top", ...navIds, "contact"]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };

    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [mobileMenuOpen]);

  const visibleProjects = useMemo(() => {
    const safeProjects = Array.isArray(projects) ? projects : [];
    if (activeFilter === "all") return safeProjects;
    return safeProjects.filter(
      (p) => Array.isArray(p?.categories) && p.categories.includes(activeFilter)
    );
  }, [activeFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormState({ name: "", email: "", message: "" });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setSubmitted(false), 6000);
  };

  const handleCopy = async (value, field) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";

  const whatsappDigits = (profile.whatsapp || "27699303923").replace(/\D/g, "");
  const whatsappDisplay = profile.phone || "069 930 3923";
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    "Hi Vusumzi, I saw your portfolio and would like to connect."
  )}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#070709] text-zinc-100 antialiased selection:bg-sky-500/30 selection:text-sky-200">
        {/* Scroll Progress Bar */}
        <motion.div
          style={{ scaleX }}
          className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400"
        />

        {/* Ambient Grid & Glow Background */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage: "radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <div className="absolute -top-40 left-1/2 h-[540px] w-[720px] -translate-x-1/2 rounded-full bg-sky-500/15 blur-[140px]" />
          <div className="absolute top-[45%] -right-40 h-[420px] w-[420px] rounded-full bg-indigo-500/10 blur-[130px]" />
        </div>

        {/* Floating Pill Navbar */}
        <motion.header
          ref={headerRef}
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-x-0 top-5 z-50 flex justify-center px-4"
        >
          <div className="flex w-full max-w-4xl items-center justify-between rounded-full border border-white/10 bg-zinc-950/85 px-4 py-2.5 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <a
              href="#top"
              aria-current={activeSection === "top" ? "location" : undefined}
              className={`flex items-center gap-2.5 rounded-full font-mono text-xs font-semibold text-white ${focusRing}`}
            >
              <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-sky-300 ring-1 ring-sky-500/30">
                {profile.handle}
              </span>
              <span className="hidden tracking-tight sm:inline">{profile.name}</span>
            </a>

            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition ${focusRing} ${
                      isActive ? "text-white" : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white/10 ring-1 ring-white/15"
                      />
                    )}
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <a
                href="#contact"
                aria-current={activeSection === "contact" ? "location" : undefined}
                className={`rounded-full bg-sky-400 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-sky-300 ${focusRing}`}
              >
                Hire Me
              </a>
              <button
                ref={menuToggleRef}
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-100 transition hover:bg-white/20 md:hidden ${focusRing}`}
              >
                {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                id="mobile-nav-drawer"
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="absolute top-16 w-[calc(100%-2rem)] max-w-4xl rounded-2xl border border-white/15 bg-zinc-950/95 p-3 shadow-2xl backdrop-blur-xl md:hidden"
              >
                <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                  {[...NAV_LINKS, { id: "contact", label: "Contact" }].map((link) => {
                    const isActive = activeSection === link.id;
                    return (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        aria-current={isActive ? "location" : undefined}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${focusRing} ${
                          isActive
                            ? "bg-sky-500/15 text-sky-300"
                            : "text-zinc-200 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {link.label}
                      </a>
                    );
                  })}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        <main className="relative z-10">
          {/* Hero */}
          <section id="top" className="flex min-h-screen items-center pt-24 pb-12">
            <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="text-center lg:col-span-7 lg:text-left"
              >
                <motion.div
                  variants={fadeUp}
                  className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-sm"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  {profile.availability}
                </motion.div>

                <motion.h1
                  variants={fadeUp}
                  className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[4.1rem] lg:leading-[1.08]"
                >
                  Full-Stack <span className="gradient-text">Software Developer</span>
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  className="mx-auto mb-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg lg:mx-0"
                >
                  Building scalable web apps with the{" "}
                  <span className="font-medium text-white">MERN stack</span>, clean RESTful APIs, and
                  interactive 3D experiences in{" "}
                  <span className="font-medium text-white">Three.js &amp; React Three Fiber</span>.
                </motion.p>

                <motion.p variants={fadeUp} className="mb-9 font-mono text-xs text-zinc-400">
                  {profile.location} &bull; {whatsappDisplay}
                </motion.p>

                <motion.div
                  variants={fadeUp}
                  className="mb-10 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start"
                >
                  <a
                    href="#projects"
                    className={`rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-sky-500/25 transition hover:-translate-y-0.5 hover:bg-sky-300 ${focusRing}`}
                  >
                    View Selected Projects
                  </a>
                  <a
                    href="#contact"
                    className={`rounded-xl border border-white/20 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15 ${focusRing}`}
                  >
                    Get in Touch
                  </a>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-zinc-300 lg:justify-start"
                >
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 rounded transition hover:text-sky-300 ${focusRing}`}
                  >
                    GitHub <ArrowUpRightIcon />
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 rounded transition hover:text-sky-300 ${focusRing}`}
                  >
                    LinkedIn <ArrowUpRightIcon />
                  </a>
                  <a
                    href={`mailto:${profile.email}`}
                    className={`rounded transition hover:text-sky-300 ${focusRing}`}
                  >
                    {profile.email}
                  </a>
                </motion.div>
              </motion.div>

              {/* Framed 3D Scene */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="lg:col-span-5"
              >
                <div className="glass-panel relative h-[340px] w-full overflow-hidden rounded-3xl bg-gradient-to-b from-white/[0.04] to-transparent shadow-2xl shadow-sky-950/30 sm:h-[420px] lg:h-[470px]">
                  <SceneErrorBoundary>
                    <Hero3DScene />
                  </SceneErrorBoundary>
                  <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                    <span className="rounded-full border border-white/15 bg-black/65 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-200 backdrop-blur-md">
                      Drag to orbit 3D scene
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* About */}
          <motion.section
            id="about"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="mx-auto max-w-6xl px-6 py-24"
          >
            <div className="glass-panel rounded-3xl p-8 shadow-xl sm:p-12">
              <div className="grid items-start gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="mb-3 font-mono text-xs uppercase tracking-widest text-sky-400">
                    01 / About Me
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Clean UI meets scalable full-stack engineering.
                  </h2>
                </div>
                <div className="space-y-5 lg:col-span-7">
                  <p className="text-base leading-relaxed text-zinc-200">{profile.summary}</p>
                  <p className="text-sm leading-relaxed text-zinc-300">{profile.secondarySummary}</p>
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid gap-4 pt-4 sm:grid-cols-3"
                  >
                    {stats.map((item) => (
                      <motion.div
                        key={item.label}
                        variants={fadeUp}
                        whileHover={{ y: -3 }}
                        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <p className="text-base font-bold text-white">{item.label}</p>
                        <p className="mt-1 text-xs text-zinc-300">{item.detail}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Skills */}
          <section id="skills" className="py-24">
            <div className="mx-auto max-w-6xl px-6">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                className="mb-12 flex flex-col gap-2"
              >
                <p className="font-mono text-xs uppercase tracking-widest text-sky-400">
                  02 / Technical Skills
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Tools &amp; Technologies
                </h2>
              </motion.div>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid gap-5 md:grid-cols-2"
              >
                {skillGroups.map((group) => (
                  <motion.div
                    key={group.title}
                    variants={fadeUp}
                    whileHover={{ borderColor: "rgba(56,189,248,0.35)" }}
                    className="glass-panel rounded-2xl p-6 transition-colors"
                  >
                    <h3 className="mb-5 flex items-center gap-2.5 text-base font-semibold text-white">
                      <span className={`h-2.5 w-2.5 rounded-full ${group.dotClass}`} />
                      {group.title}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((skill) => (
                        <motion.span
                          key={skill}
                          whileHover={{ scale: 1.05, y: -1 }}
                          className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 font-mono text-xs text-zinc-100 transition hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-sky-200"
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>

          {/* Projects */}
          <section id="projects" className="py-24" style={{ perspective: 1200 }}>
            <div className="mx-auto max-w-6xl px-6">
              <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                >
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest text-sky-400">
                    03 / Selected Projects
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Featured Work
                  </h2>
                </motion.div>
                <div
                  role="tablist"
                  aria-label="Project filters"
                  className="glass-panel flex flex-wrap gap-1.5 rounded-xl p-1.5"
                >
                  {FILTERS.map((filter) => {
                    const active = activeFilter === filter.key;
                    return (
                      <button
                        key={filter.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveFilter(filter.key)}
                        className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${focusRing} ${
                          active ? "text-zinc-950" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="activeProjectFilter"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-lg bg-sky-400 shadow-sm"
                          />
                        )}
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <motion.div layout className="grid gap-6 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {visibleProjects.map((project) => {
                    const hasLiveUrl = isValidHttpUrl(project?.liveUrl);
                    const hasGithubUrl = isValidHttpUrl(project?.githubUrl);

                    return (
                      <motion.div
                        layout
                        key={project.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                      >
                        <TiltCard className="glass-panel group flex h-full flex-col overflow-hidden rounded-3xl shadow-2xl shadow-black/40">
                          <div
                            className={`flex h-44 flex-col justify-between border-b border-white/10 bg-gradient-to-br ${project.bannerClass} p-6`}
                          >
                            <span
                              className={`font-mono text-[11px] font-medium uppercase tracking-wider ${project.accentClass}`}
                            >
                              {project.subtitle}
                            </span>
                            <div className="w-fit rounded-lg border border-white/15 bg-black/60 px-3 py-1.5 font-mono text-[11px] text-zinc-100 backdrop-blur-md">
                              {project.bannerLabel}
                            </div>
                          </div>
                          <div className="flex flex-1 flex-col justify-between p-6">
                            <div>
                              <h3 className="mb-2 text-xl font-bold text-white transition group-hover:text-sky-300">
                                {project.title}
                              </h3>
                              <p className="mb-5 text-sm leading-relaxed text-zinc-300">
                                {project.description}
                              </p>
                            </div>

                            <div className="space-y-4">
                              {(hasLiveUrl || hasGithubUrl) && (
                                <div className="flex flex-wrap gap-2.5">
                                  {hasLiveUrl && (
                                    <a
                                      href={project.liveUrl.trim()}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`Open live demo for ${project.title}`}
                                      className={`inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-sky-300 ${focusRing}`}
                                    >
                                      Live Demo <ArrowUpRightIcon />
                                    </a>
                                  )}
                                  {hasGithubUrl && (
                                    <a
                                      href={project.githubUrl.trim()}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`View GitHub repository for ${project.title}`}
                                      className={`inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-white/15 ${focusRing}`}
                                    >
                                      GitHub Repo <ArrowUpRightIcon />
                                    </a>
                                  )}
                                </div>
                              )}

                              <div className="flex flex-wrap gap-2">
                                {(Array.isArray(project?.tech) ? project.tech : []).map((t) => (
                                  <span
                                    key={t}
                                    className="rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </TiltCard>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass-panel mt-8 flex flex-col justify-between gap-4 rounded-2xl px-6 py-4 sm:flex-row sm:items-center"
              >
                <span className="font-mono text-xs uppercase tracking-wider text-zinc-300">
                  Additional Builds
                </span>
                <div className="flex flex-wrap gap-2 text-xs text-zinc-100">
                  {additionalProjects.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-white/10 bg-white/10 px-3 py-1"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </section>

          {/* Background */}
          <section id="background" className="py-24">
            <div className="mx-auto max-w-6xl px-6">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="mb-12"
              >
                <p className="mb-2 font-mono text-xs uppercase tracking-widest text-sky-400">
                  04 / Experience &amp; Focus
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Engineering Track Record
                </h2>
              </motion.div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="grid gap-5 md:grid-cols-2"
              >
                {timeline.map((item) => (
                  <motion.div
                    key={item.title}
                    variants={fadeUp}
                    whileHover={{ y: -3 }}
                    className={`glass-panel rounded-2xl border-l-4 ${item.barClass} p-6`}
                  >
                    <span className={`font-mono text-xs font-medium ${item.periodClass}`}>
                      {item.period}
                    </span>
                    <h3 className="mt-1.5 text-lg font-semibold text-white">{item.title}</h3>
                    <p className="text-sm text-zinc-200">{item.org}</p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">{item.detail}</p>
                  </motion.div>
                ))}
              </motion.div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="glass-panel rounded-2xl p-6"
                >
                  <h3 className="mb-4 font-semibold text-white">Languages</h3>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-100"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </motion.div>
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="glass-panel rounded-2xl p-6"
                >
                  <h3 className="mb-3 font-semibold text-white">References</h3>
                  <div className="space-y-2 text-sm text-zinc-300">
                    {references.map((ref) => (
                      <p key={ref.name}>
                        <strong className="text-white">{ref.name}</strong> — {ref.role} &bull;{" "}
                        {ref.contact}
                      </p>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Contact */}
          <motion.section
            id="contact"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="py-24"
          >
            <div className="mx-auto max-w-5xl px-6">
              <div className="glass-panel grid gap-10 rounded-3xl p-8 shadow-2xl sm:p-12 lg:grid-cols-12">
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <p className="mb-3 font-mono text-xs uppercase tracking-widest text-sky-400">
                      05 / Contact
                    </p>
                    <h2 className="text-3xl font-bold tracking-tight text-white">
                      Let’s build something great.
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                      {profile.availability}
                    </p>
                  </div>
                  <div className="mt-8 space-y-3 text-sm text-zinc-200">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${profile.email}`}
                        className={`rounded transition hover:text-sky-300 ${focusRing}`}
                      >
                        {profile.email}
                      </a>
                      <button
                        type="button"
                        aria-label="Copy email address"
                        onClick={() => handleCopy(profile.email, "email")}
                        className={`inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-sky-200 transition hover:bg-white/20 ${focusRing}`}
                      >
                        {copiedField === "email" ? (
                          <CheckIcon className="h-3 w-3" />
                        ) : (
                          <CopyIcon className="h-3 w-3" />
                        )}
                        {copiedField === "email" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-300">
                      <span>{whatsappDisplay}</span>
                      <button
                        type="button"
                        aria-label="Copy phone number"
                        onClick={() => handleCopy(whatsappDisplay, "phone")}
                        className={`inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-sky-200 transition hover:bg-white/20 ${focusRing}`}
                      >
                        {copiedField === "phone" ? (
                          <CheckIcon className="h-3 w-3" />
                        ) : (
                          <CopyIcon className="h-3 w-3" />
                        )}
                        {copiedField === "phone" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat on WhatsApp at 069 930 3923"
                      className={`inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 ${focusRing}`}
                    >
                      <WhatsAppIcon className="h-4 w-4 text-emerald-300" />
                      WhatsApp ({whatsappDisplay})
                    </a>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs text-zinc-300">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        placeholder="Your name"
                        className={`w-full rounded-xl border border-white/15 bg-black/55 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none ${focusRing}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs text-zinc-300">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        placeholder="you@company.com"
                        className={`w-full rounded-xl border border-white/15 bg-black/55 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none ${focusRing}`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs text-zinc-300">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      placeholder="Tell me about the role or project..."
                      className={`w-full rounded-xl border border-white/15 bg-black/55 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none ${focusRing}`}
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className={`rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-300 ${focusRing}`}
                  >
                    Send Message
                  </motion.button>
                  <AnimatePresence>
                    {submitted && (
                      <motion.p
                        role="status"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="pt-1 text-xs font-medium text-emerald-300"
                      >
                        Message noted. You can also email me directly at {profile.email}.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </form>
              </div>
            </div>
          </motion.section>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/10 py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-zinc-400 sm:flex-row">
            <p>&copy; 2026 {profile.name}. Built with React, Three.js &amp; Motion.</p>
            <div className="flex flex-wrap items-center gap-5">
              <span>{profile.portfolioLabel}</span>
              <a
                href={`mailto:${profile.email}`}
                className={`rounded transition hover:text-zinc-100 ${focusRing}`}
              >
                Email
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className={`rounded transition hover:text-zinc-100 ${focusRing}`}
              >
                GitHub
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className={`rounded transition hover:text-zinc-100 ${focusRing}`}
              >
                LinkedIn
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}