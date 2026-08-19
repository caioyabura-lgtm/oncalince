import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#earth-canvas');
if (canvas) {
  const stage = canvas.parentElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.1, 3.2);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const globe = new THREE.Group();
  globe.rotation.y = -0.58;
  scene.add(globe);

  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 64), new THREE.MeshBasicMaterial({ color: 0x174f55, wireframe: true, transparent: true, opacity: .58 }));
  globe.add(sphere);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1.075, 48, 48), new THREE.MeshBasicMaterial({ color: 0x0a3038, transparent: true, opacity: .82 }));
  globe.add(inner);

  const points = [
    { name: 'BELO HORIZONTE', lat: -19.92, lon: -43.94 },
    { name: 'GOIÂNIA', lat: -16.68, lon: -49.25 },
    { name: 'ANÁPOLIS', lat: -16.33, lon: -48.95 },
    { name: 'LISBOA / CACÉM', lat: 38.77, lon: -9.30 }
  ];
  const toVector = (lat, lon, radius = 1.12) => {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
  };
  const pointGeometry = new THREE.SphereGeometry(.035, 16, 16);
  const pointMaterial = new THREE.MeshBasicMaterial({ color: 0xd98b5c });
  points.forEach((point) => {
    const marker = new THREE.Mesh(pointGeometry, pointMaterial);
    marker.position.copy(toVector(point.lat, point.lon));
    globe.add(marker);
  });

  const curve = new THREE.CatmullRomCurve3([toVector(-19.92, -43.94, 1.13), new THREE.Vector3(.1, .6, 1.18), toVector(38.77, -9.3, 1.13)]);
  globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)), new THREE.LineBasicMaterial({ color: 0xd98b5c, transparent: true, opacity: .9 })));
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.22, 1.225, 96), new THREE.MeshBasicMaterial({ color: 0x9ab5a7, transparent: true, opacity: .65, side: THREE.DoubleSide }));
  ring.rotation.x = Math.PI / 2.7;
  globe.add(ring);

  let targetRotation = globe.rotation.y;
  let dragging = false;
  let previousX = 0;
  canvas.addEventListener('pointerdown', (event) => { dragging = true; previousX = event.clientX; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener('pointermove', (event) => { if (dragging) { targetRotation += (event.clientX - previousX) * .006; previousX = event.clientX; } });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointerleave', () => { dragging = false; });

  const resize = () => { const rect = stage.getBoundingClientRect(); const width = Math.max(rect.width, 280); const height = Math.max(canvas.clientHeight, 330); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); };
  window.addEventListener('resize', resize);
  resize();

  const animate = () => { requestAnimationFrame(animate); if (!dragging) targetRotation += .0006; globe.rotation.y += (targetRotation - globe.rotation.y) * .045; renderer.render(scene, camera); };
  animate();
}
