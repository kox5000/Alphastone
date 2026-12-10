"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Provider, useDispatch, useSelector } from "react-redux";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BrainCircuit, Cloud, Code2, Database, Gem, Mail,
  Menu, Settings, ShieldCheck, Smartphone, Users, X, Zap,
} from "lucide-react";
import { makeStore, setFeedback, type AppStore, type RootState } from "./store";

const navigation = [
  ["Home", "#home"], ["Services", "#services"], ["Portfolio", "#portfolio"],
  ["About", "#about"], ["Contact", "#contact"],
];

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61595136262773" },
  { label: "WhatsApp", href: "https://api.whatsapp.com/send?phone=%2B201128663120" },
  { label: "Instagram", href: "https://www.instagram.com/alphastone365/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/alpha-stone-a44604455/" },
  { label: "Behance", href: "https://www.behance.net/alphastone" },
];

const services = [
  { title: "Web Applications", text: "Fast, secure web experiences tailored to the way your business works.", icon: Code2, color: "gold" },
  { title: "Mobile Apps", text: "Intuitive iOS and Android experiences that feel at home on every screen.", icon: Smartphone, color: "violet" },
  { title: "Cloud Solutions", text: "Reliable cloud infrastructure designed to grow with your business.", icon: Cloud, color: "cyan" },
  { title: "Database Design", text: "Efficient, scalable data architecture built around your product.", icon: Database, color: "violet" },
  { title: "AI & Data Analysis", text: "Turn complex data into practical insights and smarter workflows.", icon: BrainCircuit, color: "cyan" },
  { title: "ERP & CRM Systems", text: "Connect teams, streamline operations, and build customer relationships.", icon: Settings, color: "gold" },
];

const benefits = [
  { title: "On-time delivery", text: "Clear milestones and regular updates.", icon: Zap },
  { title: "Security by design", text: "Protect your data from the start.", icon: ShieldCheck },
  { title: "Expert team", text: "Engineering, product, and design.", icon: Users },
  { title: "Long-term support", text: "Keep improving after launch.", icon: Gem },
];

const steps = [
  ["Discover", "Understand your goals and the people you're building for."],
  ["Plan", "Define the scope, priorities, and technical direction."],
  ["Build", "Design, develop, and test the product in stages."],
  ["Grow", "Measure results and improve with real feedback."],
];

const projects = [
  { title: "Business Dashboard", category: "Web app", image: "/dashboard.jpg", text: "A single view of the metrics teams use to make daily decisions.",
    detail: "This concept brings operational metrics and analytics into one workspace, with at-a-glance summaries and drill-down views for deeper analysis." },
  { title: "Health & Fitness", category: "Mobile app", image: "/fitness.jpg", text: "An app for tracking workouts and building consistent habits.",
    detail: "This concept pairs a simple activity log with progress trends so users can see how their habits change over time." },
  { title: "Cloud Infrastructure", category: "Cloud solution", image: "/cloud.jpg", text: "A scalable foundation for digital products and services.",
    detail: "This concept shows how deployment workflows, monitoring, and access controls can support a growing application." },
];

function Brand() {
  return <a href="#home" className="brand" aria-label="Alpha Stone home">
    <Image src="/alpha-stone.png" alt="" width={56} height={46} />
    <span>ALPHA<span className="brand-sub">STONE365</span></span>
  </a>;
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return <motion.div className={className}
    initial={reduced ? false : { y: 22, opacity: 0.65 }}
    whileInView={{ y: 0, opacity: 1 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>;
}

function ContactForm() {
  const dispatch = useDispatch<AppStore["dispatch"]>();
  const { status, message } = useSelector((state: RootState) => state.contact);
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    pending.current = true;
    dispatch(setFeedback({ status: "sending", message: "Sending your message…" }));
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details),
      });
      const result = await response.json();
      dispatch(setFeedback({ status: response.ok ? "success" : "error", message: result.message }));
      if (response.ok) form.reset();
    } catch {
      dispatch(setFeedback({ status: "error", message: "We couldn't send your message. Please try again or email us directly." }));
    } finally {
      pending.current = false;
    }
  }

  return <form className="contact-form" onSubmit={submit} aria-busy={status === "sending"}>
    <fieldset disabled={status === "sending"}>
      <div className="form-row">
        <label>Full name<input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" /></label>
        <label>Email address<input name="email" required type="email" maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
      </div>
      <label>Company <span>(optional)</span><input name="company" maxLength={150} autoComplete="organization" placeholder="Company name" /></label>
      <label>Tell us about your project<textarea name="message" rows={4} required minLength={10} maxLength={3000} placeholder="What would you like to build?" /></label>
      <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="button primary" type="submit">{status === "sending" ? "Sending…" : "Send message"} <ArrowRight size={17} /></button>
    </fieldset>
    <p className={"form-feedback " + status} role="status">{message}</p>
  </form>;
}

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState<(typeof projects)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  useEffect(() => {
    if (project && !dialog.current?.open) dialog.current?.showModal();
  }, [project]);

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <button className="menu-toggle icon-button" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label="Main navigation" className={menuOpen ? "navigation open" : "navigation"}
          onKeyDown={(event) => { if (event.key === "Escape") { setMenuOpen(false); event.currentTarget.parentElement?.querySelector("button")?.focus(); } }}>
          {navigation.map(([label, link]) => <a key={link} href={link} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <a href="#contact" className="button header-cta">Let’s Build Together <ArrowUpRight size={15} /></a>
      </div>
    </header>
    <main id="main">
      <section id="home" className="hero" ref={hero}>
        <motion.div className="hero-art" style={reduced ? undefined : { y: heroY, scale: heroScale }}>
          <Image src="/workspace.jpg" alt="" fill sizes="100vw" preload />
        </motion.div>
        <div className="hero-shade" />
        <div className="container hero-inner">
          <motion.div initial={reduced ? false : { y: 24, opacity: 0.65 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.75 }} className="hero-copy">
            <p className="eyebrow"><span /> Ideas × Technology × Real Impact</p>
            <h1>We Turn <em>Digital Ideas</em><br className="desktop-break" /> into Real Solutions</h1>
            <p className="hero-description">Alpha Stone is your technology partner for web and mobile applications, business systems, and data-driven products.</p>
            <div className="hero-actions"><a className="button primary" href="#services">Explore Our Services <ArrowRight size={17} /></a>
              <a className="story-link" href="#about"><span className="icon-button"><ArrowDown size={17} /></span> Meet Alpha Stone</a></div>
          </motion.div>
        </div>
      </section>
      <section className="section services-section" id="services">
        <div className="container services-layout">
          <Reveal className="section-intro">
            <p className="eyebrow">Our Services <span /></p>
            <h2>Complete Digital<br /> Solutions</h2>
            <p>Build, scale, and manage your digital products with a team that understands your business.</p>
            <a href="#contact" className="button outline">Discuss your project <ArrowRight size={16} /></a>
          </Reveal>
          <div className="service-grid">{services.map(({ title, text, icon: Icon, color }, index) =>
            <Reveal key={title} delay={index * 0.035}><motion.article className="service-card" whileHover={reduced ? undefined : { y: -7, scale: 1.025 }}>
              <span className={"service-icon " + color}><Icon size={23} /></span>
              <h3>{title}</h3><p>{text}</p>
              <a className="icon-button" href="#contact" aria-label={"Ask about " + title}><ArrowUpRight size={15} /></a>
            </motion.article></Reveal>)}</div>
        </div>
      </section>
      <section className="section about-section" id="about">
        <div className="container about-layout">
          <Reveal className="stone-art"><Image src="/alpha-stone.png" alt="" width={380} height={310} /></Reveal>
          <Reveal className="about-copy">
            <p className="eyebrow">Why Choose Us</p><h2>More Than Just<br /> a Tech Company</h2>
            <p>We bring design and engineering together to build software that solves real business problems.</p>
            <div className="benefits">{benefits.map(({ title, text, icon: Icon }) =>
              <div className="benefit" key={title}><span className="icon-button"><Icon size={18} /></span>
                <div><h3>{title}</h3><p>{text}</p></div></div>)}</div>
          </Reveal>
          <Reveal className="process" delay={0.1}>
            <p className="eyebrow">Our Process</p><h2>From Idea to Impact</h2>
            <ol>{steps.map(([title, text], index) => <li key={title}>
              <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>)}</ol>
          </Reveal>
        </div>
      </section>
      <section className="section projects-section" id="portfolio">
        <div className="container projects-layout">
          <Reveal className="section-intro"><p className="eyebrow">Our Work <span /></p><h2>Featured Projects</h2>
            <p>Explore sample projects across web, mobile, and cloud.</p></Reveal>
          <div className="project-grid">{projects.map((item, index) => <Reveal key={item.title} delay={index * 0.055}>
            <motion.button type="button" className="project-card" onClick={() => setProject(item)} whileHover={reduced ? undefined : { y: -6 }}>
              <Image src={item.image} fill alt="" sizes="(min-width: 1000px) 24vw, (min-width: 640px) 33vw, 100vw" />
              <span className="project-details"><span className="project-category">{item.category}</span>
                <strong>{item.title}</strong><span>{item.text}</span></span>
              <span className="icon-button"><ArrowUpRight size={16} /></span>
            </motion.button>
          </Reveal>)}</div>
        </div>
      </section>
      <section className="section contact-section" id="contact">
        <div className="container contact-layout">
          <Reveal className="section-intro"><p className="eyebrow">Contact Us <span /></p><h2>Let’s Build Together</h2>
            <p>Tell us what you’re working on and how we can help.</p>
            <a className="email-link" href="mailto:alphastone365@gmail.com"><Mail size={19} /> alphastone365@gmail.com</a>
          </Reveal>
          <Reveal><ContactForm /></Reveal>
        </div>
      </section>
    </main>
    <footer><div className="container footer-inner"><Brand /><p>© {new Date().getFullYear()} Alpha Stone.</p>
      <nav className="footer-social" aria-label="Social media">
        {socialLinks.map(({ label, href }) => (
          <a key={label} className="story-link" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        ))}
      </nav>
      <a href="#home" className="story-link">Back to top <ArrowUpRight size={16} /></a></div></footer>
    <dialog ref={dialog} onClose={() => setProject(null)} aria-labelledby="project-title">
      {project && <><button type="button" className="icon-button close-dialog" onClick={() => dialog.current?.close()} aria-label="Close project details" autoFocus><X size={19} /></button>
        <p className="eyebrow">{project.category}</p><h2 id="project-title">{project.title}</h2><p>{project.detail}</p>
        <a className="button primary" href="#contact" onClick={() => dialog.current?.close()}>Discuss a similar project <ArrowRight size={16} /></a></>}
    </dialog>
  </>;
}

export default function Page() {
  const [store] = useState(makeStore);
  return <Provider store={store}><MotionConfig reducedMotion="user"><Portfolio /></MotionConfig></Provider>;
}
