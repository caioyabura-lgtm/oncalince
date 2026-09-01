const stage = document.querySelector("[data-onca-stage]");
const canvas = document.querySelector("#onca-canvas");

if (stage && canvas) {
  const MODEL_URL = new URL("../models/onca_lince_v1.glb", import.meta.url).href;
  const ACTIVE_PREFIXES = ["EXP_OL_", "WEB_OL_", "EXP_", "WEB_", "OL_"];
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointer = window.matchMedia("(pointer: coarse)");

  let THREE;
  let GLTFLoader;
  let renderer;
  let scene;
  let camera;
  let modelWrapper;
  let modelContent;
  let resizeObserver;
  let usingWindowResize = false;
  let visibilityObserver;
  let activeMeshes = [];
  let modelSize;
  let cameraDistance = 3;
  let stageVisible = true;
  let modelReady = false;
  let disposed = false;
  let lastFrame = 0;

  const pointer = {
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0
  };

  function report(state, progress = 0) {
    window.dispatchEvent(new CustomEvent("onca:status", {
      detail: { state, progress }
    }));
  }

  function supportsWebGL2() {
    try {
      const testCanvas = document.createElement("canvas");
      const context = testCanvas.getContext("webgl2");
      if (!context) return false;
      context.getExtension("WEBGL_lose_context")?.loseContext();
      return true;
    } catch (_error) {
      return false;
    }
  }

  function pixelRatio() {
    const limit = coarsePointer.matches || window.innerWidth < 700 ? 1.25 : 1.6;
    return Math.min(window.devicePixelRatio || 1, limit);
  }

  function selectSpatialVariant(root) {
    const meshes = [];
    root.traverse((object) => {
      if (object.isMesh) meshes.push(object);
    });

    const activePrefix = ACTIVE_PREFIXES.find((prefix) =>
      meshes.some((mesh) => mesh.name.startsWith(prefix))
    );

    if (!activePrefix) {
      throw new Error("No ONÇA-LINCE mesh variant was found in the GLB.");
    }

    activeMeshes = meshes.filter((mesh) => mesh.name.startsWith(activePrefix));
    stage.dataset.variant = activePrefix;
    stage.dataset.meshCount = String(activeMeshes.length);
    meshes
      .filter((mesh) => !mesh.name.startsWith(activePrefix))
      .forEach((mesh) => mesh.removeFromParent());

    if (!activeMeshes.length) {
      throw new Error("The selected ONÇA-LINCE mesh variant is empty.");
    }
  }

  function orientAndCenterModel(root) {
    modelWrapper = new THREE.Group();
    modelContent = root;

    // The source engraving lies on XZ and uses Y for its depth strata.
    // Rotating the content keeps Z as screen-up and moves its depth to camera Z.
    modelContent.rotation.x = Math.PI / 2;
    modelWrapper.add(modelContent);
    scene.add(modelWrapper);

    modelContent.updateMatrixWorld(true);
    const initialBox = new THREE.Box3().setFromObject(modelContent);
    const center = initialBox.getCenter(new THREE.Vector3());
    modelContent.position.sub(center);
    modelContent.updateMatrixWorld(true);

    const centeredBox = new THREE.Box3().setFromObject(modelContent);
    modelSize = centeredBox.getSize(new THREE.Vector3());
  }

  function fitCamera(width, height) {
    if (!camera || !modelSize || width <= 0 || height <= 0) return;

    const aspect = width / height;
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const paddedHeight = modelSize.y * 1.28;
    const widthAsHeight = (modelSize.x * 1.2) / aspect;
    const requiredHeight = Math.max(paddedHeight, widthAsHeight);

    cameraDistance = (requiredHeight * .5) / Math.tan(verticalFov * .5) + modelSize.z * .5;
    camera.aspect = aspect;
    camera.near = Math.max(.01, cameraDistance / 100);
    camera.far = Math.max(50, cameraDistance * 20);
    camera.position.set(0, 0, cameraDistance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  function resize() {
    if (!renderer || !camera || disposed) return;
    const { width, height } = stage.getBoundingClientRect();
    if (width <= 1 || height <= 1) return;

    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(Math.round(width), Math.round(height), false);
    fitCamera(width, height);
    renderStatic();
  }

  function renderStatic() {
    if (!renderer || !scene || !camera || !modelReady || disposed) return;
    renderer.render(scene, camera);
  }

  function shouldAnimate() {
    return modelReady && stageVisible && !document.hidden && !motionPreference.matches && !disposed;
  }

  function updateAnimationLoop() {
    if (!renderer || disposed) return;
    stage.dataset.motion = motionPreference.matches ? "reduced" : "full";
    if (shouldAnimate()) {
      stage.dataset.animation = "running";
      renderer.setAnimationLoop(animate);
    } else {
      stage.dataset.animation = "paused";
      renderer.setAnimationLoop(null);
      if (motionPreference.matches) {
        pointer.targetX = 0;
        pointer.targetY = 0;
        pointer.currentX = 0;
        pointer.currentY = 0;
        if (modelWrapper) modelWrapper.rotation.set(0, 0, 0);
        if (camera) {
          camera.position.set(0, 0, cameraDistance);
          camera.lookAt(0, 0, 0);
        }
      }
      renderStatic();
    }
  }

  function animate(time) {
    if (!shouldAnimate() || !modelWrapper || !modelSize) return;

    // Render at most ~30 fps (about 24 on coarse-pointer devices). The
    // interpolation stays fluid without becoming a continuously running viewer.
    const frameInterval = coarsePointer.matches ? 42 : 32;
    if (time - lastFrame < frameInterval) return;
    lastFrame = time;

    pointer.currentX += (pointer.targetX - pointer.currentX) * .055;
    pointer.currentY += (pointer.targetY - pointer.currentY) * .055;

    const drift = Math.sin(time * .00022) * .012;
    modelWrapper.rotation.y = pointer.currentX * .052 + drift;
    modelWrapper.rotation.x = pointer.currentY * -.018;

    camera.position.x = pointer.currentX * modelSize.x * .13 + drift * modelSize.x;
    camera.position.y = pointer.currentY * modelSize.y * -.08;
    camera.position.z = cameraDistance;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  function onPointerMove(event) {
    if (motionPreference.matches || coarsePointer.matches) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.targetX = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointer.targetY = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  }

  function resetPointer() {
    pointer.targetX = 0;
    pointer.targetY = 0;
  }

  function disposeMaterial(material, textures) {
    if (!material) return;
    Object.values(material).forEach((value) => {
      if (value?.isTexture) textures.add(value);
    });
    material.dispose?.();
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    renderer?.setAnimationLoop(null);
    resizeObserver?.disconnect();
    if (usingWindowResize) window.removeEventListener("resize", resize);
    visibilityObserver?.disconnect();
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerleave", resetPointer);
    document.removeEventListener("visibilitychange", updateAnimationLoop);
    motionPreference.removeEventListener?.("change", updateAnimationLoop);

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();

    modelContent?.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      objectMaterials.filter(Boolean).forEach((material) => materials.add(material));
      object.skeleton?.dispose?.();
    });

    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => disposeMaterial(material, textures));
    textures.forEach((texture) => {
      texture.dispose();
      texture.source?.data?.close?.();
    });

    renderer?.renderLists?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
  }

  async function loadModel() {
    report("loading", 0);

    if (!supportsWebGL2()) {
      throw new Error("WebGL 2 is unavailable.");
    }

    [THREE, { GLTFLoader }] = await Promise.all([
      import("three"),
      import("./vendor/loaders/GLTFLoader.js")
    ]);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(26, 1, .01, 100);

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !coarsePointer.matches,
      powerPreference: coarsePointer.matches ? "default" : "high-performance"
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    scene.add(new THREE.HemisphereLight(0xfffdf5, 0x66706a, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(2.5, 3.5, 6);
    scene.add(keyLight);

    const loader = new GLTFLoader();
    const gltf = await new Promise((resolve, reject) => {
      loader.load(
        MODEL_URL,
        resolve,
        (event) => {
          const progress = event.total > 0 ? (event.loaded / event.total) * 100 : 0;
          report("loading", progress);
        },
        reject
      );
    });

    selectSpatialVariant(gltf.scene);
    orientAndCenterModel(gltf.scene);

    modelReady = true;
    resize();
    renderer.compile(scene, camera);
    renderStatic();
    report("ready", 100);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(stage);
    } else {
      usingWindowResize = true;
      window.addEventListener("resize", resize, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver((entries) => {
        stageVisible = entries.some((entry) => entry.isIntersecting);
        updateAnimationLoop();
      }, { rootMargin: "120px", threshold: .01 });
      visibilityObserver.observe(stage);
    }

    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", resetPointer, { passive: true });
    document.addEventListener("visibilitychange", updateAnimationLoop);
    motionPreference.addEventListener?.("change", updateAnimationLoop);
    updateAnimationLoop();
  }

  loadModel().catch((error) => {
    report("error", 0);
    console.warn("[ONÇA-LINCE] Spatial model fallback activated.", error);
    cleanup();
  });

  window.addEventListener("pagehide", (event) => {
    if (event.persisted) {
      renderer?.setAnimationLoop(null);
      return;
    }
    cleanup();
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !disposed) updateAnimationLoop();
  });
}
