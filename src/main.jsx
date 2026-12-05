import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, ArrowUpRight, ChessKnight, Code2, Copy, CodeXml, GraduationCap, Landmark, BriefcaseBusiness, Mail, MapPin, Plus, X } from 'lucide-react';
import bundled from './content.json';
import Skills from './Skills.jsx';
import Achievements from './Achievements.jsx';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import './style.css';

const sections = [
  ['home', 'Home'], ['about', 'About'], ['projects', 'Projects'], ['skills', 'Skills'],
  ['education', 'Education'], ['achievements', 'Achievements'], ['contact', 'Contact'],
];
const projectIcons = { medical: Activity, civic: Landmark, chess: ChessKnight };
const resume = '/monish-gowda-resume.pdf';

function tilt(event, amount) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget;
  const bounds = el.getBoundingClientRect();
  el.style.setProperty('--rx', `${(0.5 - (event.clientY - bounds.top) / bounds.height) * amount}deg`);
  el.style.setProperty('--ry', `${((event.clientX - bounds.left) / bounds.width - 0.5) * amount}deg`);
}
function resetTilt(event) {
  event.currentTarget.style.removeProperty('--rx');
  event.currentTarget.style.removeProperty('--ry');
}

function usePageScene() {
  useLayoutEffect(() => {
    const id = location.hash === '#journey' ? 'education' : location.hash.slice(1);
    document.getElementById(id)?.scrollIntoView({behavior: 'instant'});
  }, []);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const nodes = sections.map(([id]) => document.getElementById(id));
    const links = [...document.querySelectorAll('.navlinks a')];
    let scene;
    let pendingFrame = 0;
    let revision = 0;

    function update() {
      pendingFrame = 0;
      const height = window.innerHeight;
      const y = window.scrollY;
      const max = Math.max(1, root.scrollHeight - height);
      const headerOffset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const offsets = nodes.map(node => Math.max(0, node.getBoundingClientRect().top + y - headerOffset));
      offsets[offsets.length - 1] = Math.min(offsets.at(-1), max);
      const current = Math.max(0, offsets.findLastIndex(offset => offset <= y + 12));
      links.forEach((link, index) => link.toggleAttribute('data-active', index === current));
      links.forEach((link, index) => index === current ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
      root.style.setProperty('--progress', Math.min(1, y / max));
      const base = current;
      const fraction = base < offsets.length - 1 ? Math.min(1, Math.max(0, y - offsets[base]) / Math.max(1, offsets[base + 1] - offsets[base])) : 0;
      scene?.render((base + fraction) / (nodes.length - 1));
    }
    function schedule() {
      if (!pendingFrame) pendingFrame = requestAnimationFrame(update);
    }
    async function configure() {
      const version = ++revision;
      scene?.destroy();
      scene = undefined;
      if (motion.matches) return;
      try {
        const { createScene } = await import('./scene.js');
        if (version !== revision) return;
        scene = createScene(document.querySelector('#spiral'), schedule, nodes.length);
        schedule();
      } catch {
        // The static background remains visible when WebGL is unavailable.
      }
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('seen');
        reveal.unobserve(entry.target);
      }
    }, {threshold: 0.15});
    document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));
    addEventListener('scroll', schedule, {passive: true});
    addEventListener('resize', schedule);
    motion.addEventListener('change', configure);
    update();
    configure();
    return () => {
      revision++;
      scene?.destroy();
      cancelAnimationFrame(pendingFrame);
      resize.disconnect();
      reveal.disconnect();
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      motion.removeEventListener('change', configure);
    };
  }, []);
}

function ProjectCard({project, onOpen}) {
  const Icon = projectIcons[project.id] ?? Code2;
  return <button type="button" className="project glass" onClick={onOpen} onPointerMove={e => tilt(e, 7)} onPointerLeave={resetTilt}>
    <div className={`project-art ${project.id}`} aria-hidden="true"><div className="art-core"><Icon size={43} strokeWidth={1.5}/></div><span/><span/></div>
    <div className="project-body">
      <div className="eyebrow">{project.category}</div>
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      <div className="tags">{project.stack.map(item => <span key={item}>{item}</span>)}</div>
      <span className="text-link">Project details <ArrowUpRight size={16}/></span>
    </div>
  </button>;
}

function ProjectDialog({project, onClose}) {
  const dialog = useRef(null);
  useEffect(() => {
    if (project && !dialog.current.open) dialog.current.showModal();
  }, [project]);
  return <dialog aria-labelledby="project-title" ref={dialog} onClose={onClose} onClick={event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }}>
    {project && <div className="dialog-content">
      <button className="icon-button close" aria-label="Close project details" onClick={() => dialog.current.close()} autoFocus><X/></button>
      <div className="eyebrow">{project.category}</div>
      <h2 id="project-title">{project.name}</h2>
      <h3>The problem</h3><p>{project.problem}</p>
      <h3>What I built</h3><p>{project.summary}</p>
      <ul>{project.features.map(item => <li key={item}>{item}</li>)}</ul>
      <h3>Tech stack</h3><div className="tags">{project.stack.map(item => <span key={item}>{item}</span>)}</div>
      {project.outcome && <><h3>Research outcome</h3><p>{project.outcome}</p></>}
    </div>}
  </dialog>;
}

function Timeline({entries}) {
  return <div className="timeline">{entries.map((item, index) => <details key={item.title} className="glass" open={index === 0}>
    <summary><span><span className="eyebrow">{item.period} · {item.kind}</span><strong>{item.title}</strong></span><Plus size={19}/></summary>
    <p>{item.description}</p>
  </details>)}</div>;
}

function App() {
  const [data, setData] = useState(bundled);
  const [project, setProject] = useState(null);
  const [copy, setCopy] = useState('');
  const opener = useRef(null);
  usePageScene();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/portfolio', {signal: controller.signal}).then(response => {
      if (!response.ok) throw new Error('Portfolio API unavailable');
      return response.json();
    }).then(setData).catch(() => {});
    return () => controller.abort();
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopy('Email copied');
    } catch {
      setCopy('Copy unavailable. Select the email address to copy it.');
    }
  }

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div className="atmosphere" aria-hidden="true"><div className="fallback-orbits"/><canvas id="spiral"/></div>
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#home" aria-label="Monish Gowda GS home"><span>MG<span className="brand-dot">.</span></span></a>
        <nav className="navlinks" aria-label="Portfolio sections">{sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
        <a className="header-contact" href="#contact">Get in touch <ArrowUpRight size={15}/></a>
      </div>
      <div className="progress" aria-hidden="true"/>
    </header>
    <main id="main" tabIndex={-1}>
      <section className="hero section" id="home" aria-labelledby="hero-name">
        <div className="hero-copy">
          <p className="hero-label"><span/> HELLO, I’M</p>
          <h1 id="hero-name">{data.name === bundled.name ? <>Monish<br/><em>Gowda GS</em></> : data.name}</h1>
          <p className="role">{data.role}</p>
          <p className="intro">{data.education}. I build web applications and explore how applied AI can make them more useful.</p>
          <div className="actions">
            <a className="button primary" href="#projects">Explore projects <ArrowRight size={18}/></a>
            <a className="button secondary" href={resume} download><ArrowDownToLine size={17}/> Résumé</a>
          </div>
        </div>
        <div className="hero-visual" onPointerMove={e => tilt(e, 13)} onPointerLeave={resetTilt}>
          <div className="orbit-field">
            <div className="ring ring-a"/><div className="ring ring-b"/><div className="ring ring-c"/>
            <figure className="portrait">
              <img src="/portrait.webp" width="900" height="1125" alt="Monish Gowda GS" fetchPriority="high"/>
            </figure>
            <div className="orbit-node node-a"/><div className="orbit-node node-b"/><div className="orbit-node node-c"/>
            <span className="location"><MapPin size={15}/> Mandya, India</span>
          </div>
        </div>
        <div className="hero-footer"><a href="#about"><ArrowDown size={15}/> Scroll to explore</a><div><a aria-label="GitHub" href={data.github}><CodeXml size={17}/></a><a aria-label="LinkedIn" href={data.linkedin}><BriefcaseBusiness size={17}/></a><a aria-label="Email" href={`mailto:${data.email}`}><Mail size={17}/></a></div></div>
      </section>
      <section className="section content-section about" id="about">
        <div><div className="eyebrow section-label">About me</div><h2>Full-stack development<br/>and <em>applied AI</em></h2>
          <p>I’m a Computer Science and Business Systems student at PES College of Engineering, Mandya. I’m interested in how full-stack development and applied AI can make everyday tasks easier, from reading medical reports to running chess tournaments.</p>
        </div>
        <div className="glass degree reveal"><GraduationCap size={29}/><div className="eyebrow">Bachelor of Engineering · 2023–2027</div><h3>Computer Science and Business Systems</h3><p>PES College of Engineering, Mandya</p></div>
      </section>
      <section className="section content-section" id="projects">
        <div className="eyebrow section-label">Selected work</div><h2>Projects</h2>
        <div className="projects">{data.projects.map(item => <ProjectCard key={item.id} project={item} onOpen={event => {opener.current = event.currentTarget; setProject(item);}}/>)}</div>
      </section>
      <Skills skills={data.skills}/>
      <section className="section content-section journey" id="education" aria-labelledby="education-title">
        <span id="journey" aria-hidden="true"/>
        <h2 id="education-title">Education</h2>
        <Timeline entries={data.timeline.filter(item => item.kind === 'Education')}/>
      </section>
      <Achievements timeline={data.timeline}/>
      <section className="section content-section contact" id="contact">
        <div className="glass contact-panel">
          <div className="eyebrow section-label">Contact</div><h2>Let’s get in touch</h2>
          <a className="email" href={`mailto:${data.email}`}>{data.email}</a>
          <div className="actions"><a className="button primary" href={`mailto:${data.email}`}><Mail size={17}/> Email me</a><button className="button secondary" onClick={copyEmail}><Copy size={16}/> Copy email</button></div>
          <p className="copy-status" role="status">{copy}</p>
          <div className="social"><a href={data.linkedin}><BriefcaseBusiness size={17}/> LinkedIn <ArrowUpRight size={14}/></a><a href={data.github}><CodeXml size={17}/> GitHub <ArrowUpRight size={14}/></a></div>
        </div>
      </section>
    </main>
    <footer className="section site-footer"><span>{data.name}</span><a href="#home">Back to top <ArrowUp size={16}/></a></footer>
    <ProjectDialog project={project} onClose={() => {setProject(null); opener.current?.focus();}}/>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
