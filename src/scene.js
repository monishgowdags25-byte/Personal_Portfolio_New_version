import * as THREE from 'three';

const turns = 2.35;
function point(t) {
  const angle = t * Math.PI * 2 * turns - 0.8;
  return new THREE.Vector3(Math.cos(angle) * 4.4, -t * 29, Math.sin(angle) * 4.4);
}

export function createScene(canvas, invalidate, sectionCount) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0b16, 0.049);
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 80);
  const track = Array.from({length: 281}, (_, index) => point(index / 280));
  const paths = [0, 0.18, -0.17].map((offset, index) => {
    const points = track.map(p => new THREE.Vector3(p.x * (1 + offset), p.y + offset, p.z * (1 + offset)));
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({color: index === 1 ? 0x676dff : 0x8972f5, transparent: true, opacity: index === 0 ? 0.5 : 0.19});
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    return line;
  });
  const stars = [];
  for (let i = 0; i < 210; i++) {
    const t = i / 209;
    const p = point(t);
    stars.push(p.x + Math.sin(i * 43.7) * 4.2, p.y + Math.cos(i * 27.3) * 2, p.z + Math.sin(i * 21.1) * 3);
  }
  const points = new THREE.BufferGeometry();
  points.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
  const dust = new THREE.Points(points, new THREE.PointsMaterial({color: 0xb2a6ff, size: 0.048, transparent: true, opacity: 0.65}));
  scene.add(dust);
  const nodes = Array.from({length: sectionCount}, (_, index) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.091, 12, 8), new THREE.MeshBasicMaterial({color: index % 2 ? 0xbab5ff : 0xf7ae79}));
    mesh.position.copy(point(index / (sectionCount - 1)));
    scene.add(mesh);
    return mesh;
  });
  const target = new THREE.Vector3();
  let width = 0;
  let height = 0;
  let lost = false;
  function contextLost(event) {
    event.preventDefault();
    lost = true;
    canvas.style.visibility = 'hidden';
  }
  function contextRestored() {
    lost = false;
    canvas.style.visibility = '';
    invalidate();
  }
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  return {
    render(progress) {
      if (lost) return;
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        width = canvas.clientWidth;
        height = Math.max(1, canvas.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
        renderer.setSize(width, height, false);
      }
      const anchor = point(progress);
      const distance = width < 740 ? 31 : 23;
      camera.position.set(anchor.x * 0.41, anchor.y + 2.8, distance + anchor.z * 0.57);
      target.set(anchor.x * 0.32 - (width < 740 ? 0.7 : 3.7), anchor.y - 1.8, 0);
      camera.lookAt(target);
      renderer.render(scene, camera);
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      for (const object of [...paths, dust, ...nodes]) {
        object.geometry.dispose();
        object.material.dispose();
      }
      renderer.clear();
      renderer.dispose();
      canvas.style.visibility = '';
    }
  };
}
