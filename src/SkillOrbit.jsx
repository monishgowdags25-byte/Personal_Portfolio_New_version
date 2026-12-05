import React, { useEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'

export default function SkillOrbit({ id, title, skills, logos }) {
  const section = useRef(null)
  const scene = useRef(null)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame

    function update() {
      frame = undefined
      const track = section.current.getBoundingClientRect()
      const stage = scene.current
      const distance = track.height - stage.offsetHeight
      const top = parseFloat(getComputedStyle(stage).top)
      const progress = !motion.matches && distance > 0
        ? Math.min(1, Math.max(0, (top - track.top) / distance))
        : 0
      stage.style.setProperty('--turn', `${progress}turn`)
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    motion.addEventListener('change', scheduleUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      motion.removeEventListener('change', scheduleUpdate)
    }
  }, [])

  return (
    <section ref={section} id={id} className="skill-orbit" aria-labelledby={`${id}-title`}>
      <div ref={scene} className="skill-orbit-scene">
        <h2 id={`${id}-title`}>{title}</h2>
        <ul className="skill-orbit-ring">
          {skills.map((skill, index) => (
            <li key={skill} style={{ '--coin-angle': `${index / skills.length}turn` }}>
              <div className="skill-coin" aria-hidden="true">
                {logos.get(skill)?.map((logo) => (
                  <img key={logo} src={`/skill-logos/${logo}.svg`} alt="" width="32" height="32" />
                ))}
              </div>
              <span>{skill}</span>
            </li>
          ))}
        </ul>
        <p className="skill-orbit-hint"><ArrowDown size={14} aria-hidden="true" /> Scroll to rotate</p>
      </div>
    </section>
  )
}
