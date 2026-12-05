import React, { useEffect, useRef, useState } from 'react';
import { Braces, ChartNoAxesCombined, Code2, Combine, FileSpreadsheet, Images, MonitorPlay, Orbit, Pause, Play, Users, Wrench } from 'lucide-react';
import { siCss, siFigma, siGithub, siGithubcopilot, siHtml5, siMongodb, siPython, siReact } from 'simple-icons';

const groupDesign = {
  Development: {icon: Code2, tone: 'development'},
  Tools: {icon: Wrench, tone: 'tools'},
  Collaboration: {icon: Users, tone: 'collaboration'},
};
const brands = {
  Python: siPython, HTML: siHtml5, CSS: siCss, 'React.js': siReact, MongoDB: siMongodb,
  'Git & GitHub': siGithub, 'GitHub Copilot': siGithubcopilot, Figma: siFigma,
};
const toolIcons = {
  MERN: Combine, 'VS Code': Braces, Antigravity: Orbit, Excel: FileSpreadsheet,
  PowerPoint: MonitorPlay, Canva: Images, 'Project management': ChartNoAxesCombined,
};

function SkillIcon({name, group, size = 20}) {
  const brand = brands[name];
  const Icon = toolIcons[name] ?? groupDesign[group]?.icon ?? Code2;
  return brand
    ? <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d={brand.path}/></svg>
    : <Icon aria-hidden="true" size={size} strokeWidth={1.6}/>;
}

function SkillsSpiral({cards, paused}) {
  const stage = useRef(null);
  const idleOffset = useRef(0);
  useEffect(() => {
    const element = stage.current;
    const tiles = Array.from(element.querySelectorAll('.spiral-tile'));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let width = element.clientWidth;
    let visible = false;
    let previousTime;
    let previousScroll = window.scrollY;
    let lastScrollTime = -Infinity;
    const angleStep = 2 * Math.PI * Math.ceil(tiles.length / 7.5) / tiles.length;

    function render(now) {
      frame = 0;
      if (motion.matches || !visible) {
        previousTime = undefined;
        return;
      }

      const scroll = window.scrollY;
      if (scroll !== previousScroll) lastScrollTime = now;
      previousScroll = scroll;
      if (!paused && previousTime !== undefined && now - lastScrollTime > 150) {
        idleOffset.current += Math.min(now - previousTime, 34) * 0.00087;
      }
      previousTime = now;
      const bounds = element.getBoundingClientRect();
      const pitch = width < 440 ? 37 : 46;
      const radius = Math.min(width * 0.27, 160);
      const scrollOffset = (window.innerHeight / 2 - (bounds.top + bounds.height / 2)) * 0.023;
      const offset = scrollOffset + idleOffset.current;
      tiles.forEach((tile, index) => {
        const shifted = index - offset + tiles.length / 2;
        const position = ((shifted % tiles.length) + tiles.length) % tiles.length - tiles.length / 2;
        const angle = position * angleStep + 0.38;
        const depth = Math.cos(angle);
        const x = radius * Math.sin(angle);
        const y = position * pitch + x * 0.13;
        const z = radius * depth;
        const facing = angle + (depth < 0 ? Math.PI : 0);
        tile.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${facing}rad)`;
        tile.style.opacity = (0.32 + 0.68 * Math.max(0, depth)).toFixed(2);
      });
      if (!paused) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
      schedule();
    });
    intersection.observe(element);
    resize.observe(element);
    addEventListener('scroll', schedule, {passive: true});
    motion.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      removeEventListener('scroll', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, [cards, paused]);

  return <div className="skills-spiral" ref={stage} aria-hidden="true">
    <div className="spiral-perspective">
      {cards.map(({name, group}, index) => <div key={index} className={`spiral-tile ${groupDesign[group]?.tone ?? ''}`}>
        <span className="spiral-logo"><SkillIcon name={name} group={group} size={29}/></span>
        <strong>{name}</strong>
        <span className="spiral-category">{group}</span>
      </div>)}
    </div>
  </div>;
}

export default function Skills({skills}) {
  const [filter, setFilter] = useState('All');
  const [paused, setPaused] = useState(false);
  const groups = Object.entries(skills).filter(([group]) => filter === 'All' || filter === group);
  const cards = React.useMemo(() => {
    const selected = Object.entries(skills).filter(([group]) => filter === 'All' || filter === group);
    const items = selected.flatMap(([group, names]) => names.map(name => ({name, group})));
    if (!items.length) return [];
    return Array.from({length: Math.ceil(19 / items.length)}, () => items).flat();
  }, [skills, filter]);

  return <section className="section content-section" id="skills">
    <div className="skills-layout">
      <div className="skills-heading">
        <div className="eyebrow section-label">Skills</div>
        <h2>How I work</h2>
      </div>
      <div className="skills-controls">
        <div className="filters" aria-label="Filter skills">{['All', ...Object.keys(skills)].map(group => {
          const Icon = groupDesign[group]?.icon;
          return <button key={group} aria-pressed={filter === group} onClick={() => setFilter(group)}>{Icon && <Icon aria-hidden="true" size={15}/>} {group}</button>;
        })}</div>
        <div className="skill-grid">{groups.map(([group, names]) => {
          const Icon = groupDesign[group]?.icon ?? Code2;
          return <div className={`glass skill-group ${groupDesign[group]?.tone ?? ''}`} key={group}>
            <h3><span className="skill-category-logo"><Icon aria-hidden="true" size={18}/></span>{group}</h3>
            <ul className="tags skill-tags">{names.map(name => <li key={name}><SkillIcon name={name} group={group} size={14}/>{name}</li>)}</ul>
          </div>;
        })}</div>
      </div>
      {cards.length > 0 && <div className="glass skills-orbit">
        <SkillsSpiral cards={cards} paused={paused}/>
        <button type="button" className="button secondary spiral-toggle" onClick={() => setPaused(value => !value)}>
          {paused ? <Play aria-hidden="true" size={15}/> : <Pause aria-hidden="true" size={15}/>}
          {paused ? 'Resume rotation' : 'Pause rotation'}
        </button>
      </div>}
    </div>
  </section>;
}
