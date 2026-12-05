import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, Download, Code2, BriefcaseBusiness, Mail, Menu, X } from 'lucide-react'
import portrait from '../Cinematic Warm-Cool Studio Portrait.png'
import resume from '../Monish Gowda GS Resume.pdf.pdf'
import { portfolio } from './portfolio.js'
import SkillOrbit from './SkillOrbit.jsx'
import './style.css'

const Orbit = lazy(() => import('./Orbit.jsx'))
const links = [['home', 'Home'], ['about', 'About'], ['projects', 'Projects'], ['skills', 'Skills'], ['journey', 'Journey']]
const sections = [...links.map(([id]) => id), 'contact']

const skillSections = [
  { id: 'skills', group: 'Development', title: 'Development' },
  { id: 'tools', group: 'Tools', title: 'Tools' },
  { id: 'collaborations', group: 'Collaboration', title: 'Collaborations' },
]

// Brand artwork from Devicon and Simple Icons.
const skillLogos = new Map([
  ['Python', ['python']],
  ['HTML', ['html']],
  ['CSS', ['css']],
  ['React.js', ['react']],
  ['Node.js', ['nodejs']],
  ['Express.js', ['express']],
  ['MongoDB', ['mongodb']],
  ['Git & GitHub', ['git', 'github']],
  ['GitHub Copilot', ['copilot']],
  ['VS Code', ['vscode']],
  ['Antigravity', ['antigravity']],
  ['Figma', ['figma']],
  ['Canva', ['canva']],
  ['Excel', ['excel']],
  ['PowerPoint', ['powerpoint']],
])

function App() {
  const [data, setData] = useState(portfolio)
  const [active, setActive] = useState('home')
  const [menu, setMenu] = useState(false)
  const [project, setProject] = useState(null)
  const dialog = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/portfolio', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((content) => { if (content) setData(content) })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const scroll = () => {
      const distance = root.scrollHeight - innerHeight
      root.style.setProperty('--progress', distance > 0 ? scrollY / distance : 0)
      root.style.setProperty('--hero-offset', `${Math.min(scrollY * .09, 48)}px`)
      const current = [...sections].reverse().find((id) => document.getElementById(id).getBoundingClientRect().top < innerHeight * .38)
      setActive(current || 'home')
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('entered')
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: .09 })
    document.querySelectorAll('.reveal').forEach((section) => observer.observe(section))
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    scroll()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [])

  useEffect(() => {
    if (project) dialog.current.showModal()
  }, [project])

  return <>
    <header className="header">
      <div className="progress" />
      <div className="nav shell">
        <a className="brand" href="#home" aria-label="Monish Gowda home">MG<span>.</span></a>
        <button className="menu icon-button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        <nav aria-label="Main navigation" className={menu ? 'open' : ''}>
          {links.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setMenu(false)}>{label}</a>)}
          <a className="mobile-contact" href="#contact" onClick={() => setMenu(false)}>Contact</a>
        </nav>
        <a className="button outline nav-contact" href="#contact">Let’s Talk <ArrowUpRight size={16} /></a>
      </div>
    </header>

    <main>
      <section id="home" className="hero">
        <div className="shell hero-inner">
          <div className="intro">
            <div className="eyebrow"><span /> SOFTWARE ENGINEERING PORTFOLIO</div>
            <h1>Monish<br />Gowda <em>GS.</em></h1>
            <p className="role">Aspiring Software Engineer</p>
            <p className="intro-description">I build full-stack web applications and explore how AI can solve everyday problems.</p>
            <div className="actions">
              <a href="#projects" className="button primary">Explore Projects <ArrowDown size={17} /></a>
              <a href={resume} download="Monish Gowda GS Resume.pdf" className="button outline"><Download size={17} /> Résumé</a>
            </div>
            <div className="socials">
              <a href={data.github} aria-label="GitHub"><Code2 size={19} /></a>
              <a href={data.linkedin} aria-label="LinkedIn"><BriefcaseBusiness size={19} /></a>
              <a href={`mailto:${data.email}`} aria-label="Email"><Mail size={19} /></a>
            </div>
          </div>
          <div className="visual">
            <div className="orbit-fallback" aria-hidden="true" />
            <Suspense fallback={null}><Orbit /></Suspense>
            <div className="portrait-ring"><img src={portrait} alt="Monish Gowda GS" fetchPriority="high" /></div>
            <span className="spark spark-top" aria-hidden="true">✦</span>
            <span className="spark spark-bottom" aria-hidden="true">✧</span>
          </div>
          <a href="#about" className="scroll-link"><ArrowDown size={14} /> Scroll to explore</a>
        </div>
      </section>

      <section className="about section" id="about">
        <div className="shell about-grid reveal">
          <div><div className="eyebrow"><span /> ABOUT ME</div><h2>Curious by nature.<br /><em>Builder by choice.</em></h2></div>
          <div className="about-copy"><p>I’m a Computer Science and Business Systems student at PES College of Engineering, Mandya. I enjoy taking a problem from the first idea to a working application, whether that means simplifying a medical report or pairing players in a chess tournament.</p><a className="text-link" href="#journey">See my journey <ArrowRight size={16} /></a></div>
        </div>
      </section>

      <section className="section projects" id="projects">
        <div className="shell reveal">
          <div className="eyebrow"><span /> SELECTED WORK</div>
          <h2>Featured <em>projects.</em></h2>
          <div className="project-grid">
            {data.projects.map((item) => <article className="card" key={item.name}>
                <div className={`art ${item.art}`} aria-hidden="true">
                  {item.art === 'pulse' ? <Activity /> : item.art === 'grid' ? <div className="grid-shape"><i /><i /><i /><i /><i /><i /></div> : <span className="knight">♞</span>}
                  <span className="card-arrow"><ArrowUpRight size={18} /></span>
                </div>
                <div className="card-body">
                  <small>{item.category}</small><h3>{item.name}</h3><p>{item.summary}</p>
                  <div className="tags">{item.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
                </div>
              <button className="card-hit" onClick={() => setProject(item)} aria-label={`View ${item.name} project details`} />
            </article>)}
          </div>
        </div>
      </section>

      {skillSections.map(({ id, group, title }) => {
        const skills = data.skills?.[group] ?? portfolio.skills[group]
        if (group !== 'Collaboration') {
          return <SkillOrbit key={id} id={id} title={title} skills={skills} logos={skillLogos} />
        }
        return (
          <section key={id} className="section skill-section" id={id} aria-labelledby={`${id}-title`}>
            <div className="shell skills-layout reveal">
              <h2 id={`${id}-title`}>{title}</h2>
              <ul className="skill-list">
                {skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          </section>
        )
      })}

      <section className="section journey" id="journey">
        <div className="shell journey-layout reveal">
          <div><div className="eyebrow"><span /> EDUCATION & RESEARCH</div><h2>My <em>journey.</em></h2></div>
          <div className="timeline">
            {data.journey.map(([date, title, detail], index) => <details key={title} open={index === 0 || undefined}><summary><span><small>{date}</small>{title}</span><span className="expand" aria-hidden="true">+</span></summary><p>{detail}</p></details>)}
          </div>
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="shell contact-panel reveal">
          <div className="eyebrow"><span /> CONTACT</div><h2>Let’s <em>connect.</em></h2>
          <p>Have a project or opportunity in mind? I’d like to hear from you.</p>
          <a className="button primary" href={`mailto:${data.email}`}>Send me an email <ArrowUpRight size={17} /></a>
        </div>
      </section>
    </main>

    <footer className="shell footer"><span>© {new Date().getFullYear()} Monish Gowda GS</span><a href="#home">Back to top ↑</a></footer>

    <dialog ref={dialog} onClose={() => setProject(null)} aria-labelledby="project-title">
      {project && <>
        <button className="icon-button close" aria-label="Close project details" onClick={() => dialog.current.close()}><X /></button>
        <div className="eyebrow"><span /> {project.category}</div>
        <h2 id="project-title">{project.name}</h2><p>{project.summary}</p>
        <ul>{project.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
        <div className="tags">{project.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
      </>}
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
