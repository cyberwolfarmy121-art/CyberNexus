import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen,
  Check, CircleDot, Copy, Cpu, Database, Download,
  Fingerprint, Globe2, GraduationCap, LockKeyhole,
  Menu, Network, Radio, ScanLine, Shield, ShieldAlert, ShieldCheck, Sparkles,
  Terminal, Users, X, Zap,
} from 'lucide-react'
import QRCode from 'qrcode'
import { supabase, isBackendConfigured } from './lib/supabase'
import './App.css'

type Member = {
  id: string
  full_name: string
  role: string
  college: string
  membership_id: string
  issued_at: string
  status: 'active' | 'suspended' | 'revoked'
  photo_url: string | null
}

type Application = {
  id: string
  full_name: string
  email: string
  college: string
  department: string
  year_of_study: string
  interests: string[]
  skill_level: string
  motivation: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

const divisions = [
  { n: '01', title: 'Red team', text: 'Ethical hacking, penetration testing, and learning how systems can be strengthened.', icon: Terminal, tag: 'OFFENSIVE SECURITY' },
  { n: '02', title: 'Blue team', text: 'Monitoring, threat detection, incident response, and building a more resilient defense.', icon: Shield, tag: 'DEFENSIVE SECURITY' },
  { n: '03', title: 'Purple team', text: 'Bringing offense and defense together through shared learning and thoughtful collaboration.', icon: Network, tag: 'COLLABORATIVE' },
  { n: '04', title: 'Digital forensics', text: 'Explore evidence handling, investigation workflows, and incident timelines.', icon: Fingerprint, tag: 'INVESTIGATION' },
  { n: '05', title: 'OSINT', text: 'Practice responsible open-source research, verification, and digital context.', icon: Globe2, tag: 'OPEN-SOURCE INTELLIGENCE' },
  { n: '06', title: 'CTF division', text: 'Learn by solving carefully scoped capture-the-flag challenges as a team.', icon: FlagIcon, tag: 'LEARN BY SOLVING' },
  { n: '07', title: 'Hardware security', text: 'Discover the security principles behind connected devices and embedded systems.', icon: Cpu, tag: 'IOT & EMBEDDED' },
  { n: '08', title: 'Research & development', text: 'Turn curious questions into responsible research, tools, and shared knowledge.', icon: Database, tag: 'BUILD & EXPLORE' },
]

const principles = [
  { title: 'Learn', text: 'Make practical cybersecurity education approachable, inclusive, and continuous.', icon: BookOpen },
  { title: 'Collaborate', text: 'Connect curious students across campuses and learn better together.', icon: Users },
  { title: 'Innovate', text: 'Explore ideas, conduct responsible research, and build useful things.', icon: Sparkles },
  { title: 'Defend', text: 'Put ethics first and use technical skills to make digital spaces safer.', icon: ShieldCheck },
]

const eventTypes = ['Workshops', 'CTF competitions', 'Expert sessions', 'Hackathons', 'Technical webinars', 'Community meetups']
const sampleEvents = [
  { date: 'DATE TBD', type: 'Workshops', title: 'Security foundations lab', copy: 'Sample event card. Replace this with a confirmed workshop description before publishing.' },
  { date: 'DATE TBD', type: 'CTF competitions', title: 'Community CTF night', copy: 'Sample event card. Add a real date, format, and registration destination when confirmed.' },
  { date: 'DATE TBD', type: 'Expert sessions', title: 'Inside the security industry', copy: 'Sample event card. Publish only after a speaker and session details are confirmed.' },
]
const projectTypes = ['Networking', 'Ethical hacking', 'Digital forensics', 'Hardware security', 'Security automation', 'Open source']
const teamRoles = ['Founder & Community Director', 'Co-Founder / Deputy Director', 'Technical Director', 'Operations Director', 'Research Director', 'Outreach Director', 'Media Director']
const interestsList = ['Red team', 'Blue team', 'CTF', 'Digital forensics', 'OSINT', 'Hardware security', 'Security research', 'Networking']
const COPYRIGHT_YEAR = new Date().getFullYear()

function FlagIcon({ size = 22 }: { size?: number }) {
  return <Radio size={size} />
}

function WolfMark({ small = false }: { small?: boolean }) {
  return (
    <span className={`wolf-mark${small ? ' wolf-mark-small' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path d="M7 6.5 18.5 12 24 9l5.5 3 11.5-5.5-3 15.2L24 40 10 21.7 7 6.5Z" />
        <path d="m15 17 6.3 2.4L24 17l2.7 2.4L33 17l-3.5 8.2L24 29l-5.5-3.8L15 17Z" />
        <path d="m20.3 32 3.7 3 3.7-3" />
      </svg>
    </span>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return <Link className={`brand${compact ? ' brand-compact' : ''}`} to="/" aria-label="CyberNexus home">
    <WolfMark small={compact} />
    <span className="brand-word">CYBER<span>NEXUS</span><small>CONNECT. LEARN. BUILD. DEFEND.</small></span>
  </Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const closeMenu = () => setOpen(false)
  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
    <div className="nav-shell">
      <Brand />
      <button className="mobile-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
        <NavLink to="/#about" onClick={closeMenu}>About</NavLink>
        <NavLink to="/#divisions" onClick={closeMenu}>Divisions</NavLink>
        <NavLink to="/#events" onClick={closeMenu}>Events</NavLink>
        <NavLink to="/#network" onClick={closeMenu}>Community</NavLink>
        <NavLink to="/#team" onClick={closeMenu}>Team</NavLink>
        <Link className="nav-login" to="/member" onClick={closeMenu}>Member portal <ArrowUpRight size={14} /></Link>
        <Link className="button button-small button-solid" to="/join" onClick={closeMenu}>Join the network <ArrowRight size={15} /></Link>
      </nav>
    </div>
  </header>
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.13 }} transition={{ duration: reduce ? 0 : .58, delay, ease: [.22, 1, .36, 1] }}>{children}</motion.div>
}

function SectionTitle({ eyebrow, title, copy, light = false }: { eyebrow: string; title: string; copy?: string; light?: boolean }) {
  return <div className={`section-title${light ? ' section-title-light' : ''}`}>
    <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>
    <h2>{title}</h2>
    {copy && <p>{copy}</p>}
  </div>
}

function EventCard({ event }: { event: (typeof sampleEvents)[number] }) {
  return <article className="event-card">
    <div className="event-card-top"><span className="event-date">{event.date}</span><span className="sample-badge">SAMPLE CONTENT</span></div>
    <span className="event-type">{event.type}</span>
    <h3>{event.title}</h3>
    <p>{event.copy}</p>
    <div className="event-card-bottom"><span>REGISTRATION LINK PENDING</span><button type="button" disabled aria-label="Registration link pending">Registration soon <ArrowUpRight size={13} /></button></div>
  </article>
}

function HomePage() {
  const [activeEvent, setActiveEvent] = useState('All')
  const categoryChoices = ['All', ...eventTypes]
  const visibleEvents = sampleEvents.filter((event) => activeEvent === 'All' || event.type === activeEvent)
  return <>
    <Header />
    <main>
      <section id="top" className="hero">
        <div className="hero-grid" />
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-glow" />
        <div className="hero-content">
          <Reveal>
            <div className="hero-kicker"><span className="live-dot" /> INDEPENDENT. STUDENT-LED. INDIA-WIDE.</div>
            <h1>THE NEXT GENERATION<br />OF CYBERSECURITY<br /><em>STARTS HERE.</em></h1>
            <p className="hero-copy">A student-led community connecting curious minds across India to learn, collaborate, build, and make the digital world safer.</p>
            <div className="hero-actions">
              <a href="#about" className="button button-solid">Explore community <ArrowDown size={16} /></a>
              <Link to="/join" className="button button-outline">Join CyberNexus <ArrowRight size={16} /></Link>
            </div>
            <div className="hero-footnote"><span><span className="tiny-cross">+</span> ETHICS FIRST</span><span><span className="tiny-cross">+</span> BUILT TOGETHER</span><span><span className="tiny-cross">+</span> OPEN TO EVERY CAMPUS</span></div>
          </Reveal>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-ring ring-c" />
          <div className="art-vertical" /><div className="art-horizontal" />
          <div className="art-core"><WolfMark /><span>CNX<span className="core-dot">.</span></span></div>
          <span className="art-coordinate coordinate-one">17° 23' N<br />78° 29' E</span>
          <span className="art-coordinate coordinate-two">SYSTEM // READY</span>
          <div className="signal signal-one" /><div className="signal signal-two" /><div className="signal signal-three" />
        </div>
        <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><i><ArrowDown size={15} /></i></a>
      </section>

      <section className="ticker" aria-label="Community values"><div className="ticker-track">{Array.from({ length: 2 }).map((_, i) => <div className="ticker-row" key={i}><span>ETHICS FIRST</span><b>✳</b><span>LEARN IN PUBLIC</span><b>✳</b><span>BUILD TOGETHER</span><b>✳</b><span>DEFEND THE DIGITAL</span><b>✳</b><span>STUDENT LED</span><b>✳</b></div>)}</div></section>

      <section id="about" className="section about-section">
        <div className="section-inner">
          <div className="about-heading">
            <Reveal><SectionTitle eyebrow="01 / THE MOVEMENT" title="MORE THAN A COMMUNITY. A CYBERSECURITY MOVEMENT." /></Reveal>
            <Reveal delay={.1}><p className="about-intro">CyberNexus is an independent, student-led community creating room for the next generation of security thinkers to grow — together.</p><p className="muted-copy">We believe cybersecurity should be accessible, practical, and rooted in responsibility. Wherever you study, there is a place for you to learn, contribute, and find your people.</p></Reveal>
          </div>
          <div className="principle-grid">{principles.map(({ title, text, icon: Icon }, index) => <Reveal key={title} delay={index * .07}><article className="principle-card"><div className="principle-icon"><Icon size={20} /></div><span className="card-index">0{index + 1}</span><h3>{title}</h3><p>{text}</p><span className="card-plus">↗</span></article></Reveal>)}</div>
          <div className="mission-band"><div className="mission-symbol"><WolfMark small /></div><div><span className="eyebrow">OUR NORTH STAR</span><p>A connected cybersecurity ecosystem where students can <strong>learn with purpose, collaborate across campuses, and build skills that matter.</strong></p></div><span className="mission-mark">CNX / INDIA</span></div>
        </div>
      </section>

      <section id="divisions" className="section division-section">
        <div className="section-inner">
          <Reveal><SectionTitle eyebrow="02 / FIND YOUR DOMAIN" title="CURIOSITY, WITH A CLEAR DIRECTION." copy="Explore a domain, meet your people, and grow your skills with an ethical mindset." /></Reveal>
          <div className="division-grid">{divisions.map(({ n, title, text, icon: Icon }, index) => <Reveal key={title} delay={(index % 4) * .045}><article className="division-card"><div className="division-top"><span className="division-index">{n} / 08</span><Icon size={21} strokeWidth={1.6} /></div><h3>{title}</h3><p>{text}</p><span className="division-link">EXPLORE DOMAIN <ArrowUpRight size={14} /></span></article></Reveal>)}</div>
        </div>
      </section>

      <section className="statement-band">
        <div className="statement-grid" />
        <Reveal><div className="statement-content"><span className="eyebrow"><span className="eyebrow-line" />THE CYBERNEXUS WAY</span><p>Knowledge is powerful.<br /><span>Shared knowledge</span> is transformative.</p><Link to="/join" className="text-link">Find your place in the network <ArrowRight size={16} /></Link></div></Reveal>
        <span className="statement-watermark" aria-hidden="true">CNX</span>
      </section>

      <section id="events" className="section events-section">
        <div className="section-inner">
          <div className="events-heading"><Reveal><SectionTitle eyebrow="03 / WHAT'S HAPPENING" title="MAKE ROOM FOR WHAT'S NEXT." copy="Learning happens everywhere. Find a format that sparks your curiosity." /></Reveal><Link to="/join" className="button button-outline">Get event updates <ArrowRight size={15} /></Link></div>
          <div className="event-filter" role="group" aria-label="Filter event types">{categoryChoices.map((category) => <button key={category} className={activeEvent === category ? 'filter-chip active' : 'filter-chip'} onClick={() => setActiveEvent(category)}>{category}</button>)}</div>
          <div className="event-card-grid">{visibleEvents.length ? visibleEvents.map((event) => <EventCard key={event.title} event={event} />) : <div className="events-empty"><div className="empty-icon"><CircleDot size={22} /></div><h3>No sample cards in this category.</h3><p>Use this category when you have a confirmed event to publish.</p></div>}</div>
          <p className="sample-note">ALL EVENT CARDS ABOVE ARE EXAMPLES ONLY. NO EVENTS OR DATES HAVE BEEN ANNOUNCED. REPLACE SAMPLE DATA AND ADD A REAL REGISTRATION URL BEFORE PUBLISHING.</p>
        </div>
      </section>

      <section id="network" className="section network-section">
        <div className="section-inner network-layout">
          <Reveal><SectionTitle eyebrow="04 / ONE CONNECTED NETWORK" title="YOUR CAMPUS IS A STARTING POINT. NOT A BOUNDARY." copy="CyberNexus is building a network that connects student members, campus ambassadors, technical mentors, and future college chapters — across India." /><Link to="/join" className="button button-solid">Become a campus ambassador <ArrowRight size={15} /></Link></Reveal>
          <Reveal delay={.1}><div className="network-visual"><div className="network-map"><span className="map-pulse p1" /><span className="map-pulse p2" /><span className="map-pulse p3" /><span className="map-pulse p4" /><span className="map-pulse p5" /><svg viewBox="0 0 500 360" preserveAspectRatio="none" aria-hidden="true"><path d="M42 274 137 204 205 256 279 119 390 163 454 61M137 204l63-128 79 43 111 44M205 256l137 45 48-138M200 76l-63 128M279 119l63 182" /></svg><div className="map-center"><WolfMark /><span>CYBER<br />NEXUS</span></div></div><div className="network-label"><span>CONNECTED BY CURIOSITY</span><span>INDEPENDENT BY DESIGN</span></div><div className="network-legend"><span><i /> CAMPUS AMBASSADORS</span><span><i /> STUDENT MEMBERS</span><span><i /> TECHNICAL MENTORS</span></div></div></Reveal>
        </div>
        <div className="network-disclaimer">A VISION FOR THE NETWORK — NOT A CLAIM OF CURRENT CHAPTERS OR INSTITUTIONAL PARTNERSHIPS.</div>
      </section>

      <section id="projects" className="section projects-section">
        <div className="section-inner">
          <Reveal><SectionTitle eyebrow="05 / IDEAS INTO PRACTICE" title="BUILD THE THINGS YOU WISH EXISTED." copy="An open canvas for community-led projects, responsible research, and shared learning." /></Reveal>
          <div className="project-categories">{projectTypes.map((type, i) => <div className="project-category" key={type}><span>0{i + 1}</span><h3>{type}</h3><ArrowUpRight size={15} /></div>)}</div>
          <div className="projects-empty"><span className="project-orbit"><Zap size={24} /></span><div><strong>The project shelf is waiting for its first contribution.</strong><p>No projects have been published yet. Have an idea? Bring it to the community.</p></div><Link to="/join" className="text-link">Start something <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section id="team" className="section team-section">
        <div className="section-inner">
          <div className="team-head"><Reveal><SectionTitle eyebrow="06 / PEOPLE BEHIND THE PURPOSE" title="BUILT BY PEOPLE WHO CARE." copy="A student-led initiative, shaped by the community it serves." /></Reveal><div className="founder-card"><div className="founder-avatar"><WolfMark /></div><div><span className="eyebrow">FOUNDER</span><h3>Cyber Wolf</h3><p>Community Director</p></div><span className="founder-mark">CNX / 01</span></div></div>
          <div className="team-roles">{teamRoles.slice(1).map((role, i) => <div className="role-row" key={role}><span>0{i + 2}</span><strong>{role}</strong><span className="role-open">ROLE PROFILE OPEN <ArrowUpRight size={13} /></span></div>)}</div>
          <p className="team-note">Leadership profiles will be added with permission. No unconfirmed names, affiliations, or credentials are displayed.</p>
        </div>
      </section>

      <section className="section partners-section">
        <div className="section-inner partner-inner"><Reveal><SectionTitle eyebrow="07 / POWERED BY COLLABORATION" title="BETTER, TOGETHER." copy="We welcome thoughtful collaborations with cybersecurity communities, industry professionals, educational institutions, and technology organizations." /></Reveal><Reveal delay={.1}><div className="partner-cta"><div className="partner-stamp"><Globe2 size={26} /></div><div><span className="eyebrow">OPEN TO MEANINGFUL PARTNERSHIPS</span><h3>Have a shared mission?</h3><p>Let's create more opportunities for students to learn and contribute.</p></div><a href="mailto:hello@cybernexus.community?subject=CyberNexus%20collaboration" className="button button-outline">Start a conversation <ArrowUpRight size={15} /></a></div></Reveal></div>
      </section>

      <section className="join-banner"><div className="join-banner-grid" /><Reveal><div className="join-banner-content"><span className="eyebrow"><span className="eyebrow-line" />YOUR NEXT CHAPTER STARTS HERE</span><h2>CURIOUS BY NATURE.<br /><em>CONNECTED BY CYBERNEXUS.</em></h2><p>Bring your questions, your ideas, and your point of view. There is a place for you here.</p><Link to="/join" className="button button-solid">Join the community <ArrowRight size={16} /></Link></div></Reveal></section>
    </main>
    <Footer />
  </>
}

function Footer() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('hello@cybernexus.community')
      setCopyState('copied')
    } catch {
      setCopyState('error')
    }
    window.setTimeout(() => setCopyState('idle'), 1800)
  }
  return <footer className="footer"><div className="section-inner">
    <div className="footer-main"><div className="footer-brand"><Brand /><p>An independent student-led cybersecurity community, connecting curious minds across India.</p><span className="footer-ethics"><ShieldCheck size={14} /> ETHICS FIRST. ALWAYS.</span></div><div className="footer-links"><div><span className="footer-label">EXPLORE</span><a href="/#about">About</a><a href="/#divisions">Divisions</a><a href="/#events">Events</a><a href="/#projects">Projects</a></div><div><span className="footer-label">COMMUNITY</span><Link to="/join">Join CyberNexus</Link><Link to="/member">Member portal</Link><a href="/#network">Campus network</a><a href="/#team">Leadership</a></div><div><span className="footer-label">SAY HELLO</span><button className="footer-email" onClick={copyEmail}>{copyState === 'copied' ? 'Email copied!' : copyState === 'error' ? 'Clipboard unavailable' : 'hello@cybernexus.community'} {copyState === 'copied' ? <Check size={13} /> : <Copy size={13} />}</button><div className="social-links"><a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub placeholder">GH</a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn placeholder">in</a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram placeholder">IG</a></div><span className="social-placeholder">PLACEHOLDER LINKS — UPDATE BEFORE LAUNCH</span></div></div></div>
    <div className="footer-bottom"><span>© {COPYRIGHT_YEAR} CYBERNEXUS. MADE FOR THE CURIOUS.</span><span>INDEPENDENT COMMUNITY <i /> NOT AFFILIATED WITH ANY INSTITUTION</span><a href="/#top">BACK TO TOP ↑</a></div>
  </div></footer>
}

function AppFrame({ children }: { children: ReactNode }) {
  return <><Header />{children}<Footer /></>
}

function BackendNotice() {
  return <div className="notice notice-info"><LockKeyhole size={17} /><div><strong>Membership services aren't connected yet.</strong><p>Set the Supabase environment variables and apply the database setup in <code>supabase/schema.sql</code> to enable secure submissions and verification.</p></div></div>
}

function FormMessage({ kind, children }: { kind: 'success' | 'error' | 'info'; children: ReactNode }) {
  return <div role={kind === 'error' ? 'alert' : 'status'} className={`notice notice-${kind}`}><span className="notice-symbol">{kind === 'success' ? <Check size={16} /> : kind === 'error' ? <ShieldAlert size={16} /> : <CircleDot size={16} />}</span><div>{children}</div></div>
}

function JoinPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [interests, setInterests] = useState<string[]>([])
  const [photoUrl, setPhotoUrl] = useState('')
  const toggleInterest = (interest: string) => setInterests((old) => old.includes(interest) ? old.filter((item) => item !== interest) : [...old, interest])
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    setMessage('')
    if (!isBackendConfigured || !supabase) { setMessage('Membership applications are unavailable until the backend is connected. Your information has not been submitted.'); return }
    const form = new FormData(formElement)
    setLoading(true)
    const { error } = await supabase.from('applications').insert({
      full_name: String(form.get('full_name')).trim(),
      email: String(form.get('email')).trim(),
      college: String(form.get('college')).trim(),
      department: String(form.get('department')).trim(),
      year_of_study: String(form.get('year_of_study')),
      interests,
      skill_level: String(form.get('skill_level')),
      motivation: String(form.get('motivation')).trim(),
      photo_url: photoUrl.trim() || null,
    })
    setLoading(false)
    if (error) { setMessage(`Application could not be submitted: ${error.message}`); return }
    setSent(true)
    setMessage('Your application has been received and is pending administrator review. You will be able to access a membership card only after approval.')
    formElement.reset()
    setInterests([])
    setPhotoUrl('')
  }
  return <AppFrame><main className="subpage">
    <div className="subpage-hero"><div className="section-inner"><Link to="/" className="back-link"><ArrowLeft size={14} /> BACK TO CYBERNEXUS</Link><span className="eyebrow"><span className="eyebrow-line" />APPLICATION / COMMUNITY MEMBERSHIP</span><h1>START WITH<br /><em>A QUESTION.</em></h1><p>Bring your curiosity. We'll bring a community that helps it grow.</p></div><div className="subpage-orbit" /></div>
    <div className="section-inner join-layout"><div className="join-aside"><div className="aside-number">01<span> / 03</span></div><h2>A community<br />built on <em>curiosity.</em></h2><p>Applications are reviewed by the CyberNexus team. Membership is not automatic, and submitting an application does not guarantee approval.</p><div className="aside-checks"><span><ShieldCheck size={16} /> Ethical learning, always</span><span><Users size={16} /> Students across campuses</span><span><GraduationCap size={16} /> Open to all skill levels</span></div><div className="aside-callout"><span className="eyebrow">YOUR PRIVACY MATTERS</span><p>Your details are used only for application review and community membership. Do not include passwords or sensitive personal information.</p></div></div>
      <div className="form-panel"><div className="form-panel-heading"><span className="eyebrow">CYBERNEXUS / JOIN REQUEST</span><h2>Tell us about yourself.</h2><p>Fields marked <b>*</b> are required.</p></div>
        {!isBackendConfigured && <BackendNotice />}
        {message && <FormMessage kind={sent ? 'success' : 'error'}>{message}</FormMessage>}
        <form className="join-form" onSubmit={submit}>
          <div className="form-grid"><label>Full name <b>*</b><input name="full_name" required maxLength={100} autoComplete="name" placeholder="How should we address you?" /></label><label>Email address <b>*</b><input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" /></label><label>College / university <b>*</b><input name="college" required maxLength={160} placeholder="Institution name" /></label><label>Department <b>*</b><input name="department" required maxLength={120} placeholder="e.g. Computer Science" /></label><label>Year of study <b>*</b><select name="year_of_study" required defaultValue=""><option value="" disabled>Select your year</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>Postgraduate</option><option>Other</option></select></label><label>Current skill level <b>*</b><select name="skill_level" required defaultValue=""><option value="" disabled>Choose your starting point</option><option>Just getting started</option><option>Learning the fundamentals</option><option>Building practical experience</option><option>Experienced and ready to contribute</option></select></label></div>
          <fieldset className="interest-field"><legend>Technical interests <span>(choose all that apply)</span></legend><div className="interest-options">{interestsList.map((interest) => <button key={interest} type="button" className={interests.includes(interest) ? 'interest-option selected' : 'interest-option'} aria-pressed={interests.includes(interest)} onClick={() => toggleInterest(interest)}>{interests.includes(interest) && <Check size={12} />}{interest}</button>)}</div></fieldset>
          <label className="full-field">Why do you want to join? <b>*</b><textarea name="motivation" required maxLength={1200} rows={4} placeholder="What are you curious about? What would you like to learn or contribute?" /></label>
          <label className="full-field">Profile photo URL <span className="optional">(optional — used on your member ID if approved)</span><input type="url" maxLength={500} value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." /></label>
          <div className="form-submit"><p><LockKeyhole size={14} /> Your application will be reviewed before any membership is issued.</p><button className="button button-solid" type="submit" disabled={loading || sent}>{loading ? 'Submitting…' : sent ? 'Application received' : 'Submit application'} {loading ? <span className="spinner" /> : <ArrowRight size={15} />}</button></div>
          <p className="form-terms">By submitting, you confirm that the information is accurate and consent to its use for membership application review.</p>
        </form>
      </div>
    </div>
  </main></AppFrame>
}

function MemberPortal() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [member, setMember] = useState<Member | null>(null)
  const [authLoading, setAuthLoading] = useState(isBackendConfigured)
  const navigate = useNavigate()
  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session && active) {
        const { data: record, error: queryError } = await supabase!.from('members').select('id,full_name,role,college,membership_id,issued_at,status,photo_url').eq('email', data.session.user.email).maybeSingle()
        if (queryError) { setError(true); setMessage(queryError.message) }
        else if (record && active) setMember(record as Member)
      }
      if (active) setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setMember(null); setAuthLoading(false); return }
      setTimeout(async () => {
        const { data: record } = await supabase!.from('members').select('id,full_name,role,college,membership_id,issued_at,status,photo_url').eq('email', session.user.email).maybeSingle()
        if (active && record) setMember(record as Member)
      }, 0)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])
  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setMessage('')
    const { error: authError } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/member` } })
    setBusy(false)
    if (authError) { setError(true); setMessage(authError.message) }
    else { setError(false); setMessage('Check your inbox for a secure sign-in link. For privacy, the same message appears whether or not an approved membership matches this email.') }
  }
  const signOut = async () => { await supabase?.auth.signOut(); setMember(null); navigate('/member') }
  return <AppFrame><main className="subpage portal-page">
    <div className="subpage-hero"><div className="section-inner"><Link to="/" className="back-link"><ArrowLeft size={14} /> BACK TO CYBERNEXUS</Link><span className="eyebrow"><span className="eyebrow-line" />MEMBER ACCESS</span><h1>YOUR PLACE<br />IN THE <em>NETWORK.</em></h1><p>Secure access to your approved membership identity.</p></div></div>
    <div className="section-inner portal-wrap">
      {member && member.status === 'active' ? <MemberCard member={member} onSignOut={signOut} /> : member ? <div className="portal-message"><div className="portal-lock"><ShieldAlert size={22} /></div><span className="eyebrow">MEMBERSHIP STATUS / {member.status.toUpperCase()}</span><h2>Your membership is not active.</h2><p>Please contact the community team if you believe this is incorrect. A verified card is available only to active members.</p><button className="text-link-button" onClick={signOut}>Sign out <ArrowRight size={14} /></button></div> : <div className="portal-login">
        <div className="portal-lock"><LockKeyhole size={22} /></div><span className="eyebrow">MEMBER PORTAL / SECURE SIGN-IN</span><h2>Welcome back.</h2><p>Enter the email address associated with your approved membership. We'll send you a secure, one-time sign-in link.</p>
        {!isBackendConfigured && <BackendNotice />}
        {message && <FormMessage kind={error ? 'error' : 'info'}>{message}</FormMessage>}
        <form onSubmit={signIn}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><button className="button button-solid" disabled={busy || !isBackendConfigured}>{busy ? 'Sending link…' : 'Send secure sign-in link'} {!busy && <ArrowRight size={15} />}</button></form>
        {authLoading && <span className="small-status"><span className="spinner" /> Checking your session…</span>}
        <p className="portal-footnote"><ShieldCheck size={14} /> Membership status and roles are controlled by authorized administrators.</p>
      </div>}
    </div>
  </main></AppFrame>
}

function MemberCard({ member, onSignOut }: { member: Member; onSignOut: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [qr, setQr] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const [busy, setBusy] = useState(false)
  const [issue, setIssue] = useState('')
  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(member.membership_id)}`
  useEffect(() => { QRCode.toDataURL(verifyUrl, { width: 400, margin: 1, color: { dark: '#12251c', light: '#ffffff' }, errorCorrectionLevel: 'H' }).then(setQr).catch(() => setIssue('QR verification code could not be generated.')) }, [verifyUrl])
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(member.membership_id)
      setCopied(true)
      setCopyError('')
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopyError('Clipboard access is unavailable in this browser.')
    }
  }
  const downloadPng = async () => {
    if (!cardRef.current) return
    setBusy(true); setIssue('')
    try { const { toPng } = await import('html-to-image'); const data = await toPng(cardRef.current, { pixelRatio: 3, cacheBust: true }); const link = document.createElement('a'); link.download = `${member.membership_id}.png`; link.href = data; link.click() }
    catch (err) { setIssue(`PNG download failed: ${err instanceof Error ? err.message : 'unknown error'}`) }
    finally { setBusy(false) }
  }
  const downloadPdf = async () => {
    if (!cardRef.current) return
    setBusy(true); setIssue('')
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
      const data = await toPng(cardRef.current, { pixelRatio: 3, cacheBust: true })
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [170, 105] })
      pdf.addImage(data, 'PNG', 5, 5, 160, 95); pdf.save(`${member.membership_id}.pdf`)
    } catch (err) { setIssue(`PDF download failed: ${err instanceof Error ? err.message : 'unknown error'}`) }
    finally { setBusy(false) }
  }
  const initials = member.full_name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <div className="member-dashboard"><div className="dashboard-heading"><div><span className="eyebrow">MEMBER ID / ACTIVE</span><h2>Your CyberNexus identity.</h2></div><button className="text-link-button" onClick={onSignOut}>Sign out <ArrowRight size={14} /></button></div>
    <motion.div className="membership-card" ref={cardRef} initial={{ opacity: 0, y: 20, rotateX: 3 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: .65 }}>
      <div className="id-card-top"><Brand compact /><span className="id-card-type">DIGITAL MEMBER ID <i /> INDIA</span></div>
      <div className="id-card-content">
        <div className="id-photo-wrap">{member.photo_url ? <img src={member.photo_url} alt={`${member.full_name} profile`} referrerPolicy="no-referrer" /> : <div className="id-photo-placeholder">{initials}</div>}<span>MEMBER PROFILE</span></div>
        <div className="id-details"><span className="eyebrow">CYBERNEXUS COMMUNITY MEMBER</span><h3>{member.full_name}</h3><p className="id-role">{member.role}</p><div className="id-facts"><div><span>MEMBERSHIP ID</span><strong>{member.membership_id}</strong></div><div><span>COLLEGE</span><strong>{member.college}</strong></div><div><span>ISSUED</span><strong>{new Date(member.issued_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}</strong></div></div></div>
        <div className="id-verification"><div className="verify-emblem"><WolfMark /></div><span>NEXUS VERIFIED</span><small>ACTIVE MEMBER</small>{qr && <img className="id-qr" src={qr} alt="QR code linking to membership verification" />}</div>
      </div>
      <div className="id-card-bottom"><span>CONNECT. LEARN. BUILD. DEFEND.</span><span><i /> STATUS: ACTIVE</span><span>CNX / MEMBER IDENTITY</span></div>
    </motion.div>
    <div className="member-actions"><button className="button button-outline" onClick={copyId}><Copy size={15} /> {copied ? 'Copied' : 'Copy membership ID'}</button><button className="button button-outline" disabled={busy} onClick={downloadPng}><Download size={15} /> Download PNG</button><button className="button button-solid" disabled={busy} onClick={downloadPdf}><Download size={15} /> Download PDF</button></div>
    {issue && <FormMessage kind="error">{issue}</FormMessage>}
    {copyError && <FormMessage kind="error">{copyError}</FormMessage>}
    <p className="verification-note"><ShieldCheck size={15} /> The QR code opens a live verification page. Current membership status is retrieved from the CyberNexus backend.</p>
  </div>
}

function VerifyPage() {
  const { membershipId = '' } = useParams()
  const [result, setResult] = useState<Member | null>(null)
  const [loading, setLoading] = useState(isBackendConfigured)
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    if (!isBackendConfigured || !supabase) return
    supabase.rpc('verify_membership', { p_membership_id: membershipId }).then(({ data, error: fetchError }) => {
      if (!current) return
      if (fetchError) setError(fetchError.message)
      else if (data?.length) setResult(data[0] as Member)
      setLoading(false)
    })
    return () => { current = false }
  }, [membershipId])
  return <AppFrame><main className="subpage verify-page"><div className="section-inner verify-wrap"><Link to="/" className="back-link"><ArrowLeft size={14} /> BACK TO CYBERNEXUS</Link><div className="verify-panel">
    <div className="verify-emblem verify-emblem-large"><WolfMark /></div><span className="eyebrow">CYBERNEXUS / MEMBERSHIP LOOKUP</span>
    {loading ? <><div className="spinner spinner-large" /><h1>Checking current status…</h1></> : !isBackendConfigured ? <><h1>Verification unavailable.</h1><p>The membership verification service is not configured. This ID has not been verified.</p></> : error ? <><h1>We couldn't verify this ID.</h1><p>{error}</p></> : result?.status === 'active' ? <><div className="verify-status"><i /> ACTIVE MEMBERSHIP</div><h1>NEXUS VERIFIED</h1><p className="verified-name">{result.full_name}</p><div className="verify-facts"><span>COMMUNITY ROLE<strong>{result.role}</strong></span><span>COLLEGE<strong>{result.college}</strong></span><span>MEMBER ID<strong>{membershipId}</strong></span><span>ISSUED<strong>{new Date(result.issued_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}</strong></span></div><p className="verify-disclaimer">This status reflects the current record at the time of this lookup.</p></> : <><div className="verify-status verify-status-off"><i /> NOT VERIFIED</div><h1>No active membership found.</h1><p>This membership ID is not active or could not be found in the current CyberNexus records.</p></>}
  </div></div></main></AppFrame>
}

function AdminPage() {
  const [session, setSession] = useState<boolean | null>(isBackendConfigured ? null : false)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('')
  const [applications, setApplications] = useState<Application[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'applications' | 'members'>('applications')
  const [roleEdits, setRoleEdits] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(Boolean(data.session)))
  }, [])
  const loadData = async () => {
    if (!supabase) return
    setError('')
    const [apps, people] = await Promise.all([
      supabase.from('applications').select('*').order('created_at', { ascending: false }),
      supabase.from('members').select('id,full_name,role,college,membership_id,issued_at,status,photo_url').order('issued_at', { ascending: false }),
    ])
    if (apps.error || people.error) { setError(apps.error?.message ?? people.error?.message ?? 'Could not load records.'); return }
    setApplications((apps.data ?? []) as Application[])
    setMembers((people.data ?? []) as Member[])
  }
  // Loading administrator records is an external synchronization with the authenticated session.
  // eslint-disable-next-line react/set-state-in-effect
  useEffect(() => { if (session) void loadData() }, [session])
  const adminSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setBusyId('login'); setError('')
    const { error: loginError } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/admin` } })
    setBusyId('')
    if (loginError) setError(loginError.message)
    else setStatus('If this email has administrator access, a secure sign-in link will arrive shortly.')
  }
  const doRpc = async (name: string, args: Record<string, string>, id: string) => {
    if (!supabase) return
    setBusyId(id); setError(''); setStatus('')
    const { error: rpcError } = await supabase.rpc(name, args)
    if (rpcError) setError(rpcError.message)
    else { setStatus('Change saved.'); await loadData() }
    setBusyId('')
  }
  const signOut = async () => { await supabase?.auth.signOut(); setSession(false) }
  const visibleApplications = applications.filter((app) => `${app.full_name} ${app.email} ${app.college} ${app.status}`.toLowerCase().includes(query.toLowerCase()))
  const visibleMembers = members.filter((person) => `${person.full_name} ${person.membership_id} ${person.college} ${person.status}`.toLowerCase().includes(query.toLowerCase()))
  return <AppFrame><main className="subpage admin-page"><div className="section-inner admin-wrap"><div className="admin-head"><div><Link to="/" className="back-link"><ArrowLeft size={14} /> BACK TO CYBERNEXUS</Link><span className="eyebrow">CYBERNEXUS / ADMINISTRATION</span><h1>Community<br /><em>operations.</em></h1></div><div className="admin-security"><ShieldCheck size={20} /><span>ADMINISTRATOR ACCESS<br /><small>Protected by server-side policies</small></span></div></div>
      {!isBackendConfigured && <BackendNotice />}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      {status && <FormMessage kind="success">{status}</FormMessage>}
      {session ? <><div className="admin-toolbar"><div className="admin-tabs"><button className={tab === 'applications' ? 'active' : ''} onClick={() => setTab('applications')}>Applications <span>{applications.length}</span></button><button className={tab === 'members' ? 'active' : ''} onClick={() => setTab('members')}>Members <span>{members.length}</span></button></div><div className="admin-tools"><label className="search-box"><ScanLine size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records…" /></label><button className="admin-refresh" onClick={() => void loadData()}>Refresh</button><button className="text-link-button" onClick={signOut}>Sign out</button></div></div>
        {tab === 'applications' ? <div className="admin-list">{visibleApplications.length ? visibleApplications.map((app) => <article className="admin-record" key={app.id}><div className="record-person"><span className={`record-status status-${app.status}`}>{app.status}</span><h3>{app.full_name}</h3><span>{app.email}</span></div><div className="record-info"><span>{app.college} · {app.department}</span><span>{app.year_of_study} · {app.skill_level}</span><span>{app.interests.join(', ') || 'No interests listed'}</span><p>{app.motivation}</p></div><div className="record-actions">{app.status === 'pending' ? <><label>Role<select value={roleEdits[app.id] ?? 'Member'} onChange={(e) => setRoleEdits((old) => ({ ...old, [app.id]: e.target.value }))}><option>Member</option>{teamRoles.map((role) => <option key={role}>{role}</option>)}</select></label><button className="button button-solid button-small" disabled={busyId === app.id} onClick={() => void doRpc('admin_review_application', { p_application_id: app.id, p_decision: 'approve', p_role: roleEdits[app.id] ?? 'Member' }, app.id)}>{busyId === app.id ? 'Saving…' : 'Approve'}</button><button className="button button-danger button-small" disabled={busyId === app.id} onClick={() => void doRpc('admin_review_application', { p_application_id: app.id, p_decision: 'reject', p_role: 'Member' }, app.id)}>Reject</button></> : <span className="record-processed">REVIEWED {new Date(app.created_at).toLocaleDateString()}</span>}</div></article>) : <div className="admin-empty">No applications match this search.</div>}</div> : <div className="admin-list">{visibleMembers.length ? visibleMembers.map((person) => <article className="admin-record member-record" key={person.id}><div className="record-person"><span className={`record-status status-${person.status}`}>{person.status}</span><h3>{person.full_name}</h3><span>{person.membership_id}</span></div><div className="record-info"><span>{person.college}</span><span>Issued {new Date(person.issued_at).toLocaleDateString()}</span></div><div className="record-actions"><label>Role<input value={roleEdits[person.id] ?? person.role} onChange={(e) => setRoleEdits((old) => ({ ...old, [person.id]: e.target.value }))} /></label>{roleEdits[person.id] && roleEdits[person.id] !== person.role && <button className="button button-outline button-small" onClick={() => void doRpc('admin_update_member_role', { p_member_id: person.id, p_role: roleEdits[person.id] }, person.id)}>Save role</button>}<select value={person.status} onChange={(e) => void doRpc('admin_set_member_status', { p_member_id: person.id, p_status: e.target.value }, person.id)}><option value="active">Active</option><option value="suspended">Suspended</option><option value="revoked">Revoked</option></select></div></article>) : <div className="admin-empty">No members match this search.</div>}</div>}
      </> : <div className="admin-login"><div className="portal-lock"><LockKeyhole size={22} /></div><span className="eyebrow">RESTRICTED AREA</span><h2>Authorized administrators only.</h2><p>Sign in with the administrator email configured in Supabase. Unauthorized accounts cannot read or change membership records.</p><form onSubmit={adminSignIn}><label>Administrator email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" /></label><button className="button button-solid" disabled={!isBackendConfigured || busyId === 'login'}>{busyId === 'login' ? 'Sending…' : 'Send secure sign-in link'} <ArrowRight size={15} /></button></form></div>}
    </div></main></AppFrame>
}

function NotFound() {
  return <AppFrame><main className="subpage not-found"><div className="section-inner"><span className="eyebrow">404 / OFF THE MAP</span><h1>THIS ROUTE<br /><em>DOESN'T EXIST.</em></h1><Link to="/" className="button button-solid">Back to home <ArrowRight size={15} /></Link></div></main></AppFrame>
}

function AppRoutes() {
  const location = useLocation()
  const { hash, pathname } = location
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!hash) return
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 40)
    return () => window.clearTimeout(id)
  }, [hash, pathname, reduce])
  return <AnimatePresence mode="wait"><motion.div key={pathname} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .18 }}><Routes location={location}><Route path="/" element={<HomePage />} /><Route path="/join" element={<JoinPage />} /><Route path="/member" element={<MemberPortal />} /><Route path="/verify/:membershipId" element={<VerifyPage />} /><Route path="/admin" element={<AdminPage />} /><Route path="*" element={<NotFound />} /></Routes></motion.div></AnimatePresence>
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}
