import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Dados dos núcleos.
 * Novos pontos podem ser incluídos aqui sem alterar a construção do planeta.
 */
const LAB_NODES = [
  {
    id: 'bh',
    city: 'Belo Horizonte',
    role: 'Núcleo central',
    latitude: -19.9167,
    longitude: -43.9345,
    status: 'central'
  },
  {
    id: 'goiania',
    city: 'Goiânia',
    role: 'Núcleo Goiânia',
    latitude: -16.6869,
    longitude: -49.2648,
    status: 'active'
  },
  {
    id: 'anapolis',
    city: 'Anápolis',
    role: 'Núcleo Anápolis',
    latitude: -16.3281,
    longitude: -48.953,
    status: 'active'
  },
  {
    id: 'lisboa',
    city: 'Lisboa',
    role: 'Núcleo Lisboa',
    latitude: 38.7223,
    longitude: -9.1393,
    status: 'transatlantic'
  }
];

const CONFIG = {
  earthRadius: 1.42,
  markerRadius: 1.46,
  initialView: {
    centerLongitude: -20,
    tilt: -0.055,
    desktopCameraZ: 5.15,
    mobileCameraZ: 5.2
  },
  controls: {
    minDistance: 3.8,
    maxDistance: 6.1,
    autoRotateSpeed: 0.14,
    resumeDelay: 2600
  }
};

/**
 * PLACEHOLDER CARTOGRÁFICO
 * Contornos deliberadamente simplificados, sem valor geográfico de precisão.
 * Substituir futuramente por GeoJSON verificado em assets/cartografia/.
 * Cada par está no formato [longitude, latitude].
 */
const CARTOGRAPHY_PLACEHOLDER = [
  {
    name: 'south-america',
    coordinates: [
      [-81, 12], [-75, 10], [-70, 11], [-62, 10], [-55, 7], [-50, 3],
      [-45, -1], [-39, -4], [-35, -7], [-37, -13], [-39, -18], [-44, -23],
      [-49, -29], [-54, -34], [-58, -39], [-63, -47], [-67, -55], [-72, -51],
      [-74, -43], [-72, -34], [-70, -26], [-75, -18], [-78, -10], [-80, -2],
      [-78, 5], [-81, 12]
    ]
  },
  {
    name: 'africa',
    coordinates: [
      [-17, 37], [-5, 36], [9, 37], [20, 32], [31, 31], [34, 25], [43, 12],
      [50, 2], [44, -12], [35, -23], [27, -34], [18, -35], [10, -29], [3, -18],
      [-8, -7], [-17, 5], [-16, 15], [-11, 22], [-17, 29], [-17, 37]
    ]
  },
  {
    name: 'europe',
    coordinates: [
      [-10, 36], [-10, 43], [-6, 48], [-9, 54], [-5, 58], [2, 61], [10, 58],
      [19, 60], [28, 56], [31, 49], [28, 43], [19, 40], [12, 37], [4, 43],
      [-1, 44], [-6, 42], [-10, 36]
    ]
  },
  {
    name: 'north-america-atlantic',
    coordinates: [
      [-81, 9], [-84, 19], [-81, 26], [-76, 35], [-70, 42], [-60, 47], [-55, 53],
      [-61, 59], [-67, 66], [-55, 72], [-42, 70], [-52, 59], [-58, 51], [-65, 45],
      [-72, 40], [-79, 32], [-87, 22], [-81, 9]
    ]
  },
  {
    name: 'greenland',
    coordinates: [
      [-54, 59], [-46, 61], [-34, 68], [-21, 76], [-30, 83], [-46, 84],
      [-61, 77], [-68, 68], [-54, 59]
    ]
  }
];

const COUNTRY_HIGHLIGHTS = [
  {
    name: 'brasil',
    coordinates: [
      [-73, -7], [-70, 2], [-60, 5], [-51, 4], [-43, -2], [-35, -7], [-38, -15],
      [-41, -22], [-49, -29], [-57, -31], [-58, -24], [-64, -20], [-67, -10], [-73, -7]
    ]
  },
  {
    name: 'portugal',
    coordinates: [
      [-9.5, 42], [-8, 42], [-7, 39.5], [-7.3, 37], [-9.3, 37], [-9.5, 42]
    ]
  }
];

const ROUTES = [
  { from: 'bh', to: 'lisboa', primary: true, height: 0.62 },
  { from: 'goiania', to: 'bh', primary: false, height: 0.11 },
  { from: 'anapolis', to: 'bh', primary: false, height: 0.09 }
];

const state = {
  canvas: null,
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  earthRoot: null,
  interactiveMeshes: [],
  markerStates: [],
  mainRoute: null,
  flowMarker: null,
  hoveredMarker: null,
  pointer: new THREE.Vector2(4, 4),
  raycaster: new THREE.Raycaster(),
  interactionActive: false,
  externallyPaused: false,
  resumeAt: 0,
  autoRotateFactor: 0,
  pointerDown: null,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

function initScene() {
  state.canvas = document.querySelector('#lab-earth');
  if (!state.canvas) return;

  state.scene = new THREE.Scene();
  state.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  try {
    state.renderer = new THREE.WebGLRenderer({
      canvas: state.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    showWebGLError(error);
    return;
  }

  state.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  state.renderer.setClearColor(0x000000, 0);
  state.renderer.outputColorSpace = THREE.SRGBColorSpace;

  const ambient = new THREE.AmbientLight(0xfff8ed, 1.25);
  const keyLight = new THREE.DirectionalLight(0xffab3b, 1.6);
  keyLight.position.set(-3, 2.5, 4);
  const softLight = new THREE.DirectionalLight(0x3889c8, 0.65);
  softLight.position.set(3, -1, 2);
  state.scene.add(ambient, keyLight, softLight);

  createEarth();
  createGeographicGrid();
  createCartography();
  createNodes();
  createRoutes();
  setupControls();
  setupInteraction();
  handleResize();
  state.controls.update();
  state.renderer.render(state.scene, state.camera);

  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('lab-earth-pause', pauseExternalInteraction);
  window.addEventListener('lab-earth-resume', resumeExternalInteraction);
  document.querySelector('.loading-state')?.remove();
  window.dispatchEvent(new CustomEvent('lab-earth-ready', {
    detail: { nodes: LAB_NODES.length, renderer: 'webgl' }
  }));
  animate();
}

function createEarth() {
  state.earthRoot = new THREE.Group();
  state.earthRoot.name = 'earth-root';
  state.earthRoot.rotation.y = THREE.MathUtils.degToRad(-CONFIG.initialView.centerLongitude);
  state.earthRoot.rotation.x = CONFIG.initialView.tilt;
  state.scene.add(state.earthRoot);

  const geometry = new THREE.SphereGeometry(CONFIG.earthRadius, 64, 48);
  const material = new THREE.MeshStandardMaterial({
    color: 0x033a64,
    roughness: 0.96,
    metalness: 0,
    transparent: false
  });
  const ocean = new THREE.Mesh(geometry, material);
  ocean.name = 'ocean';
  state.earthRoot.add(ocean);

  const observationRing = new THREE.Mesh(
    new THREE.RingGeometry(CONFIG.earthRadius + 0.11, CONFIG.earthRadius + 0.115, 128),
    new THREE.MeshBasicMaterial({
      color: 0xffab3b,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  observationRing.rotation.x = Math.PI / 2.35;
  observationRing.rotation.z = -0.14;
  observationRing.name = 'observation-ring';
  state.earthRoot.add(observationRing);
}

function createGeographicGrid() {
  const radius = CONFIG.earthRadius + 0.008;
  const material = new THREE.LineBasicMaterial({
    color: 0x3889c8,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  });
  const equatorMaterial = new THREE.LineBasicMaterial({
    color: 0xffab3b,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });

  for (let latitude = -60; latitude <= 60; latitude += 15) {
    const points = [];
    for (let longitude = -180; longitude <= 180; longitude += 3) {
      points.push(latLonToVector3(latitude, longitude, radius));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      latitude === 0 ? equatorMaterial : material
    );
    line.name = `latitude-${latitude}`;
    state.earthRoot.add(line);
  }

  for (let longitude = -180; longitude < 180; longitude += 15) {
    const points = [];
    for (let latitude = -84; latitude <= 84; latitude += 3) {
      points.push(latLonToVector3(latitude, longitude, radius));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      material
    );
    line.name = `longitude-${longitude}`;
    state.earthRoot.add(line);
  }
}

function createCartography() {
  const continentMaterial = new THREE.LineBasicMaterial({
    color: 0xffab3b,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const countryMaterial = new THREE.LineBasicMaterial({
    color: 0x61df00,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });

  CARTOGRAPHY_PLACEHOLDER.forEach((shape) => {
    const line = createCartographicLine(shape.coordinates, CONFIG.earthRadius + 0.017, continentMaterial);
    line.name = `placeholder-${shape.name}`;
    state.earthRoot.add(line);
  });

  COUNTRY_HIGHLIGHTS.forEach((shape) => {
    const line = createCartographicLine(shape.coordinates, CONFIG.earthRadius + 0.024, countryMaterial);
    line.name = `highlight-${shape.name}`;
    state.earthRoot.add(line);
  });
}

function createCartographicLine(coordinates, radius, material) {
  const points = [];
  for (let index = 0; index < coordinates.length - 1; index += 1) {
    const [startLongitude, startLatitude] = coordinates[index];
    const [endLongitude, endLatitude] = coordinates[index + 1];
    const subdivisions = Math.max(2, Math.ceil(Math.hypot(
      endLongitude - startLongitude,
      endLatitude - startLatitude
    ) / 2.5));

    for (let step = 0; step < subdivisions; step += 1) {
      const progress = step / subdivisions;
      const latitude = THREE.MathUtils.lerp(startLatitude, endLatitude, progress);
      const longitude = THREE.MathUtils.lerp(startLongitude, endLongitude, progress);
      points.push(latLonToVector3(latitude, longitude, radius));
    }
  }

  const [lastLongitude, lastLatitude] = coordinates.at(-1);
  points.push(latLonToVector3(lastLatitude, lastLongitude, radius));
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material);
}

function createNodes() {
  const statusColors = {
    central: 0xffab3b,
    active: 0xe30041,
    transatlantic: 0x61df00,
    partner: 0x3889c8
  };

  LAB_NODES.forEach((node, index) => {
    const position = latLonToVector3(node.latitude, node.longitude, CONFIG.markerRadius);
    const normal = position.clone().normalize();
    const marker = new THREE.Group();
    marker.position.copy(position);
    marker.userData.node = node;
    marker.userData.targetScale = 1;

    const color = statusColors[node.status] ?? statusColors.partner;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(node.status === 'central' ? 0.032 : 0.025, 18, 14),
      new THREE.MeshBasicMaterial({ color })
    );
    dot.name = `node-dot-${node.id}`;
    marker.add(dot);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.049, 0.059, 32),
      ringMaterial
    );
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    marker.add(ring);

    const pulse = new THREE.Mesh(
      new THREE.RingGeometry(0.071, 0.074, 36),
      ringMaterial.clone()
    );
    pulse.material.opacity = 0.26;
    pulse.quaternion.copy(ring.quaternion);
    marker.add(pulse);

    const hitTarget = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitTarget.userData.node = node;
    hitTarget.userData.marker = marker;
    marker.add(hitTarget);

    state.interactiveMeshes.push(hitTarget);
    state.markerStates.push({ marker, pulse, phase: index * 1.35 });
    state.earthRoot.add(marker);
  });
}

function createRoutes() {
  const nodeById = new Map(LAB_NODES.map((node) => [node.id, node]));

  ROUTES.forEach((route) => {
    const startNode = nodeById.get(route.from);
    const endNode = nodeById.get(route.to);
    if (!startNode || !endNode) return;

    const start = latLonToVector3(startNode.latitude, startNode.longitude, CONFIG.markerRadius);
    const end = latLonToVector3(endNode.latitude, endNode.longitude, CONFIG.markerRadius);
    const midpoint = start.clone().add(end).normalize().multiplyScalar(CONFIG.earthRadius + route.height);
    const curve = new THREE.QuadraticBezierCurve3(start, midpoint, end);
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(route.primary ? 120 : 44));
    const material = new THREE.LineBasicMaterial({
      color: route.primary ? 0xffab3b : 0xe30041,
      transparent: true,
      opacity: route.primary ? 0.68 : 0.35,
      depthWrite: false
    });
    const line = new THREE.Line(geometry, material);
    line.name = `route-${route.from}-${route.to}`;
    state.earthRoot.add(line);

    if (route.primary) {
      state.mainRoute = curve;
      state.flowMarker = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0x61df00, transparent: true, opacity: 0.9 })
      );
      state.flowMarker.name = 'transatlantic-flow';
      state.earthRoot.add(state.flowMarker);
    }
  });
}

function setupControls() {
  state.controls = new OrbitControls(state.camera, state.renderer.domElement);
  state.controls.enableDamping = true;
  state.controls.dampingFactor = 0.055;
  state.controls.enablePan = false;
  state.controls.enableZoom = true;
  state.controls.minDistance = CONFIG.controls.minDistance;
  state.controls.maxDistance = CONFIG.controls.maxDistance;
  state.controls.rotateSpeed = 0.34;
  state.controls.zoomSpeed = 0.48;
  state.controls.autoRotate = false;
  state.controls.autoRotateSpeed = 0;

  state.controls.addEventListener('start', () => {
    state.interactionActive = true;
    state.autoRotateFactor = 0;
    state.controls.autoRotate = false;
  });

  state.controls.addEventListener('end', () => {
    state.interactionActive = false;
    state.resumeAt = performance.now() + CONFIG.controls.resumeDelay;
  });
}

function setupInteraction() {
  const canvas = state.renderer.domElement;

  canvas.addEventListener('pointermove', (event) => {
    updatePointer(event);
    updateHoveredNode(event);
  }, { passive: true });

  canvas.addEventListener('pointerleave', () => {
    state.pointer.set(4, 4);
    clearHoveredNode();
  });

  canvas.addEventListener('pointerdown', (event) => {
    state.pointerDown = { x: event.clientX, y: event.clientY };
  });

  canvas.addEventListener('pointerup', (event) => {
    if (!state.pointerDown || !state.hoveredMarker) return;
    const movement = Math.hypot(
      event.clientX - state.pointerDown.x,
      event.clientY - state.pointerDown.y
    );
    if (movement < 7) selectNode(state.hoveredMarker.userData.node);
    state.pointerDown = null;
  });
}

function updatePointer(event) {
  const rect = state.renderer.domElement.getBoundingClientRect();
  state.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  state.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function updateHoveredNode(event) {
  state.raycaster.setFromCamera(state.pointer, state.camera);
  const intersections = state.raycaster.intersectObjects(state.interactiveMeshes, false);
  const visibleIntersection = intersections.find((intersection) => isMarkerFacingCamera(intersection.object));
  const nextMarker = visibleIntersection?.object.userData.marker ?? null;

  if (nextMarker !== state.hoveredMarker) {
    if (state.hoveredMarker) state.hoveredMarker.userData.targetScale = 1;
    state.hoveredMarker = nextMarker;
    if (state.hoveredMarker) state.hoveredMarker.userData.targetScale = 1.38;
  }

  if (state.hoveredMarker) {
    showTooltip(state.hoveredMarker.userData.node, event.clientX, event.clientY);
    state.canvas.style.cursor = 'pointer';
  } else {
    clearHoveredNode();
  }
}

function isMarkerFacingCamera(hitTarget) {
  const worldPosition = new THREE.Vector3();
  hitTarget.getWorldPosition(worldPosition);
  const rootPosition = new THREE.Vector3();
  state.earthRoot.getWorldPosition(rootPosition);
  const surfaceNormal = worldPosition.clone().sub(rootPosition).normalize();
  const toCamera = state.camera.position.clone().sub(worldPosition).normalize();
  return surfaceNormal.dot(toCamera) > 0.05;
}

function clearHoveredNode() {
  if (state.hoveredMarker) state.hoveredMarker.userData.targetScale = 1;
  state.hoveredMarker = null;
  state.canvas.style.cursor = 'grab';
  document.querySelector('#node-tooltip')?.classList.remove('visible');
}

function showTooltip(node, pointerX, pointerY) {
  const tooltip = document.querySelector('#node-tooltip');
  if (!tooltip) return;
  const coordinate = `${formatCoordinate(node.latitude, 'N', 'S')} · ${formatCoordinate(node.longitude, 'E', 'W')}`;
  tooltip.querySelector('.tooltip-coordinate').textContent = coordinate;
  tooltip.querySelector('strong').textContent = node.city;
  tooltip.querySelector('p').textContent = node.role;

  const maxX = window.innerWidth - Math.min(230, window.innerWidth - 24);
  const maxY = window.innerHeight - 120;
  tooltip.style.left = `${Math.max(8, Math.min(pointerX, maxX))}px`;
  tooltip.style.top = `${Math.max(8, Math.min(pointerY, maxY))}px`;
  tooltip.classList.add('visible');
}

function selectNode(node) {
  console.info('[Laboratório] Núcleo selecionado:', {
    id: node.id,
    city: node.city,
    role: node.role,
    latitude: node.latitude,
    longitude: node.longitude
  });

  state.canvas.dispatchEvent(new CustomEvent('lab:nodeselect', {
    detail: { ...node }
  }));
}

function handleResize() {
  const canvasRect = state.canvas.getBoundingClientRect();
  const width = Math.max(Math.round(canvasRect.width), 1);
  const height = Math.max(Math.round(canvasRect.height), 1);
  const mobile = width <= 900;
  const narrow = width <= 520;

  state.renderer.setSize(width, height, false);
  state.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  state.camera.aspect = width / height;
  state.camera.updateProjectionMatrix();

  const targetX = mobile ? 0 : Math.min(0.78, width / 2100);
  const targetY = narrow ? -0.42 : mobile ? -0.28 : -0.02;
  const cameraZ = mobile ? CONFIG.initialView.mobileCameraZ : CONFIG.initialView.desktopCameraZ;

  state.earthRoot.position.set(targetX, targetY, 0);
  state.controls.target.set(targetX, targetY, 0);
  state.camera.position.set(targetX, targetY + 0.06, cameraZ);
  state.camera.lookAt(state.controls.target);
  state.controls.update();
}

function handleVisibilityChange() {
  if (document.hidden) {
    state.controls.autoRotate = false;
  } else {
    state.resumeAt = performance.now() + 1000;
  }
}

function pauseExternalInteraction() {
  state.externallyPaused = true;
  state.controls.enabled = false;
  state.controls.autoRotate = false;
  state.autoRotateFactor = 0;
  clearHoveredNode();
}

function resumeExternalInteraction() {
  state.externallyPaused = false;
  state.controls.enabled = true;
  state.resumeAt = performance.now() + 800;
}

function animate(time = 0) {
  requestAnimationFrame(animate);

  if (document.hidden) return;

  updateAutoRotation(time);
  updateMarkers(time);
  updateRouteFlow(time);
  state.controls.update();
  state.renderer.render(state.scene, state.camera);
}

function updateAutoRotation(time) {
  if (state.reducedMotion || state.interactionActive || state.externallyPaused || document.hidden || time < state.resumeAt) {
    state.controls.autoRotate = false;
    state.autoRotateFactor = Math.max(0, state.autoRotateFactor - 0.03);
    return;
  }

  state.autoRotateFactor = Math.min(1, state.autoRotateFactor + 0.006);
  state.controls.autoRotate = true;
  state.controls.autoRotateSpeed = CONFIG.controls.autoRotateSpeed * state.autoRotateFactor;
}

function updateMarkers(time) {
  state.markerStates.forEach(({ marker, pulse, phase }) => {
    const target = marker.userData.targetScale ?? 1;
    const nextScale = THREE.MathUtils.lerp(marker.scale.x, target, 0.12);
    marker.scale.setScalar(nextScale);

    if (!state.reducedMotion) {
      const pulseProgress = (Math.sin(time * 0.0022 + phase) + 1) / 2;
      pulse.scale.setScalar(0.92 + pulseProgress * 0.55);
      pulse.material.opacity = 0.1 + (1 - pulseProgress) * 0.22;
    }
  });
}

function updateRouteFlow(time) {
  if (!state.mainRoute || !state.flowMarker) return;
  const progress = state.reducedMotion ? 0.52 : (time * 0.000035) % 1;
  state.flowMarker.position.copy(state.mainRoute.getPoint(progress));
}

function latLonToVector3(latitude, longitude, radius = CONFIG.earthRadius) {
  const latitudeRadians = THREE.MathUtils.degToRad(latitude);
  const longitudeRadians = THREE.MathUtils.degToRad(longitude);
  const cosLatitude = Math.cos(latitudeRadians);

  return new THREE.Vector3(
    radius * cosLatitude * Math.sin(longitudeRadians),
    radius * Math.sin(latitudeRadians),
    radius * cosLatitude * Math.cos(longitudeRadians)
  );
}

function formatCoordinate(value, positiveSuffix, negativeSuffix) {
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutes = Math.round((absolute - degrees) * 60);
  return `${degrees}°${String(minutes).padStart(2, '0')}′${value >= 0 ? positiveSuffix : negativeSuffix}`;
}

function showWebGLError(error) {
  console.error('[Laboratório] Não foi possível iniciar WebGL.', error);
  window.dispatchEvent(new CustomEvent('lab-earth-error', { detail: error }));
  const loading = document.querySelector('.loading-state');
  if (loading) {
    loading.querySelector('p').textContent = 'WebGL indisponível neste navegador';
    loading.querySelector('span').style.animation = 'none';
  }
}

try {
  initScene();
} catch (error) {
  showWebGLError(error);
}

export { LAB_NODES, CONFIG, latLonToVector3 };
