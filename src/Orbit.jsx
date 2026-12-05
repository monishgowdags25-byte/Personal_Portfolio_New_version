import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Orbit() {
  const canvas = useRef(null)
  useEffect(() => {
    const element = canvas.current
    const parent = element.parentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: true })
    } catch {
      return
    }
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40)
    camera.position.z = 8.5
    const group = new THREE.Group()
    scene.add(group)
    for (const [radius, tilt, color] of [[2.05, .59, 0xa5d6ff], [2.3, -.37, 0x638fb8], [2.54, .22, 0x3b5f84]]) {
      const geometry = new THREE.RingGeometry(radius, radius + .012, 128)
      const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: .72 })
      const ring = new THREE.Mesh(geometry, material)
      ring.rotation.set(tilt, tilt * .6, 0)
      group.add(ring)
      const star = new THREE.Mesh(new THREE.SphereGeometry(.036, 12, 8), new THREE.MeshBasicMaterial({ color }))
      star.position.set(radius * Math.cos(radius * 4), radius * Math.sin(radius * 4), 0)
      ring.add(star)
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    let frame
    let visible = true
    let x = 0
    let y = 0
    const move = (event) => {
      const rect = parent.getBoundingClientRect()
      x = (event.clientX - rect.left) / rect.width - .5
      y = (event.clientY - rect.top) / rect.height - .5
    }
    const reset = () => { x = 0; y = 0 }
    const draw = (time = 0) => {
      if (!reduced.matches) {
        group.rotation.x += (y * .36 - group.rotation.x) * .07
        group.rotation.y += (x * .55 - group.rotation.y) * .07
        group.rotation.z = time * .00013 + Math.min(window.scrollY, 900) * .0004
      } else {
        group.rotation.set(0, 0, 0)
      }
      if (visible) renderer.render(scene, camera)
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw)
    }
    const refresh = () => { cancelAnimationFrame(frame); draw() }
    const resize = new ResizeObserver(() => {
      const width = parent.clientWidth
      const height = parent.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      refresh()
    })
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() })
    resize.observe(parent)
    intersection.observe(parent)
    parent.addEventListener('pointermove', move)
    parent.addEventListener('pointerleave', reset)
    reduced.addEventListener('change', refresh)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', reset)
      reduced.removeEventListener('change', refresh)
      group.traverse((object) => {
        object.geometry?.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
    }
  }, [])
  return <canvas ref={canvas} aria-hidden="true" />
}
