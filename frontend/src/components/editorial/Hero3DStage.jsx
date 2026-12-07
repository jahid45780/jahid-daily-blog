'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GALLERY_PLATES = [
  {
    src: '/images/hero_architecture_light.jpg',
    width: 2.35,
    height: 1.58,
    position: [2.25, 0.35, -0.35],
    rotation: [0.04, -0.32, -0.02],
    phase: 0.0,
    ampY: 0.14,
  },
  {
    src: '/images/article_design_craft.jpg',
    width: 1.85,
    height: 1.25,
    position: [4.15, -0.68, -1.35],
    rotation: [-0.05, -0.44, 0.03],
    phase: 1.7,
    ampY: 0.16,
  },
  {
    src: '/images/photo_coastal_monolith.jpg',
    width: 1.38,
    height: 1.82,
    position: [0.55, -0.78, -1.75],
    rotation: [0.06, -0.18, -0.04],
    phase: 3.1,
    ampY: 0.12,
  },
  {
    src: '/images/photo_botanical_glasshouse.jpg',
    width: 1.65,
    height: 1.15,
    position: [3.45, 1.48, -2.15],
    rotation: [0.08, -0.38, 0.02],
    phase: 4.4,
    ampY: 0.13,
  },
];

function createFramedPlate(spec, textureLoader, maxAnisotropy, shadowEnabled) {
  const group = new THREE.Group();
  const { width, height } = spec;
  const frameThickness = 0.075;
  const frameDepth = 0.09;
  const matBorder = 0.11;

  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x1b202c,
    metalness: 0.86,
    roughness: 0.28,
  });

  const backingMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    metalness: 0.25,
    roughness: 0.72,
  });

  const passePartoutMat = new THREE.MeshStandardMaterial({
    color: 0xeceae3,
    metalness: 0.02,
    roughness: 0.86,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    metalness: 0.85,
    roughness: 0.22,
  });

  // Back plate
  const backGeo = new THREE.BoxGeometry(width + frameThickness * 2, height + frameThickness * 2, 0.03);
  const backMesh = new THREE.Mesh(backGeo, backingMat);
  backMesh.position.z = -0.025;
  backMesh.castShadow = shadowEnabled;
  backMesh.receiveShadow = shadowEnabled;
  group.add(backMesh);

  // 4 Outer bevel rails
  const topBotGeo = new THREE.BoxGeometry(width + frameThickness * 2, frameThickness, frameDepth);
  const topRail = new THREE.Mesh(topBotGeo, outerMat);
  topRail.position.set(0, height / 2 + frameThickness / 2, 0.01);
  topRail.castShadow = shadowEnabled;

  const bottomRail = new THREE.Mesh(topBotGeo, outerMat);
  bottomRail.position.set(0, -height / 2 - frameThickness / 2, 0.01);
  bottomRail.castShadow = shadowEnabled;

  const sideGeo = new THREE.BoxGeometry(frameThickness, height, frameDepth);
  const leftRail = new THREE.Mesh(sideGeo, outerMat);
  leftRail.position.set(-width / 2 - frameThickness / 2, 0, 0.01);
  leftRail.castShadow = shadowEnabled;

  const rightRail = new THREE.Mesh(sideGeo, outerMat);
  rightRail.position.set(width / 2 + frameThickness / 2, 0, 0.01);
  rightRail.castShadow = shadowEnabled;

  group.add(topRail, bottomRail, leftRail, rightRail);

  // Inner gallery passe-partout mat
  const matGeo = new THREE.BoxGeometry(width, height, 0.014);
  const matMesh = new THREE.Mesh(matGeo, passePartoutMat);
  matMesh.position.z = 0.002;
  matMesh.receiveShadow = shadowEnabled;
  group.add(matMesh);

  // Artwork texture plate
  const artW = width - matBorder * 2;
  const artH = height - matBorder * 2;
  const tex = textureLoader.load(spec.src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const artMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    metalness: 0.04,
  });

  const artGeo = new THREE.PlaneGeometry(artW, artH);
  const artMesh = new THREE.Mesh(artGeo, artMat);
  artMesh.position.z = 0.012;
  group.add(artMesh);

  // Subtle metallic editorial pin in bottom-right frame rail
  const pinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.02, 16);
  const pinMesh = new THREE.Mesh(pinGeo, accentMat);
  pinMesh.rotation.x = Math.PI / 2;
  pinMesh.position.set(width / 2 - 0.06, -height / 2 - frameThickness / 2, frameDepth / 2 + 0.01);
  group.add(pinMesh);

  group.position.set(spec.position[0], spec.position[1], spec.position[2]);
  group.rotation.set(spec.rotation[0], spec.rotation[1], spec.rotation[2]);

  return { group, texture: tex };
}

export default function Hero3DStage() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Probe renderer capability before constructing WebGLRenderer
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!probeGl) return undefined;

    const dbg = probeGl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = dbg ? probeGl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '' : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 640;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0.35, 0.12, 6.2);

    // PMREM metallic environment lighting
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;

    // 3-point editorial studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x09090b, 0.52);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
    keyLight.position.set(4.5, 5.5, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const cobaltAccent = new THREE.PointLight(0x3b82f6, 3.6, 18, 1.5);
    cobaltAccent.position.set(-1.8, 1.6, 2.4);
    scene.add(cobaltAccent);

    const warmRim = new THREE.PointLight(0xd97706, 2.1, 14, 1.6);
    warmRim.position.set(5.2, -1.8, 0.8);
    scene.add(warmRim);

    // Subtle ground shadow catcher
    let floorMesh = null;
    if (!isSoftwareGl) {
      const floorGeo = new THREE.PlaneGeometry(24, 14);
      const floorMat = new THREE.ShadowMaterial({ opacity: 0.34 });
      floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.set(1.5, -2.35, -1.0);
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);
    }

    // Build floating framed editorial plates
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 2 : 8);
    const textureLoader = new THREE.TextureLoader();
    const galleryGroup = new THREE.Group();
    const loadedTextures = [];
    const plateEntries = GALLERY_PLATES.map((spec) => {
      const { group, texture } = createFramedPlate(spec, textureLoader, maxAniso, !isSoftwareGl);
      loadedTextures.push(texture);
      galleryGroup.add(group);
      return {
        group,
        basePos: spec.position,
        baseRot: spec.rotation,
        phase: spec.phase,
        ampY: spec.ampY,
      };
    });
    scene.add(galleryGroup);

    // Atmospheric subtle depth particles
    const moteCount = isSoftwareGl ? 60 : 120;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      motePositions[i * 3] = (Math.random() - 0.25) * 11;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      motePositions[i * 3 + 2] = -Math.random() * 5.5 + 1.0;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xbfdbfe,
      size: 0.032,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Pre-allocated state for zero-allocation animation loop
    const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
    const camBase = { x: 0.35, y: 0.12, z: 6.2 };
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.targetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.targetY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Software WebGL GPU pacing helper
    const gl = renderer.getContext();
    const afterDraw = (next) => {
      if (disposed) return;
      if (!isSoftwareGl || typeof gl.fenceSync !== 'function') {
        rafId = requestAnimationFrame(next);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (status === gl.TIMEOUT_EXPIRED) {
          timerId = window.setTimeout(poll, 4);
        } else {
          gl.deleteSync(sync);
          rafId = requestAnimationFrame(next);
        }
      };
      timerId = window.setTimeout(poll, 4);
    };

    const renderFrame = (now) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      pointer.curX = THREE.MathUtils.damp(pointer.curX, pointer.targetX, 3.2, dt);
      pointer.curY = THREE.MathUtils.damp(pointer.curY, pointer.targetY, 3.2, dt);

      // Gentle camera drift + mouse parallax
      const driftX = Math.sin(t * 0.28) * 0.22;
      const driftY = Math.cos(t * 0.22) * 0.1;
      camera.position.x = camBase.x + driftX + pointer.curX * 0.42;
      camera.position.y = camBase.y + driftY - pointer.curY * 0.26;
      camera.position.z = camBase.z + Math.sin(t * 0.18) * 0.16;
      camera.lookAt(1.65 + pointer.curX * 0.12, 0.02 - pointer.curY * 0.08, -0.9);

      // Float & tilt editorial photo plates
      for (let i = 0; i < plateEntries.length; i += 1) {
        const item = plateEntries[i];
        item.group.position.y = item.basePos[1] + Math.sin(t * 0.72 + item.phase) * item.ampY;
        item.group.position.z = item.basePos[2] + Math.cos(t * 0.5 + item.phase) * 0.08;
        item.group.rotation.y = item.baseRot[1] + Math.sin(t * 0.4 + item.phase) * 0.055 + pointer.curX * 0.06;
        item.group.rotation.x = item.baseRot[0] + Math.cos(t * 0.35 + item.phase) * 0.03 - pointer.curY * 0.04;
      }

      motes.rotation.y = t * 0.025;
      motes.position.y = Math.sin(t * 0.2) * 0.12;

      renderer.render(scene, camera);

      if (!prefersReduced) {
        afterDraw(renderFrame);
      }
    };

    if (prefersReduced) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      resizeObserver.disconnect();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      loadedTextures.forEach((tex) => tex.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 z-10 h-full w-full"
    />
  );
}
