import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function getTerrainElevation(x, z) {
  const ridge = Math.sin(x * 0.34) * Math.cos(z * 0.28) * 2.15;
  const mesa = Math.tanh((Math.sin(x * 0.19 + 0.6) + Math.cos(z * 0.23 - 0.3)) * 1.4) * 1.55;
  const canyonCut = -Math.exp(-Math.pow(z - Math.sin(x * 0.25) * 3.1, 2) * 0.32) * 1.65;
  const micro = Math.sin(x * 0.9 + z * 0.7) * 0.24 + Math.cos(x * 1.3 - z * 1.1) * 0.14;
  return ridge + mesa + canyonCut + micro;
}

const CerradoTerrain3D = ({ className = '' }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let scene;
    let camera;
    let animationId;
    let resizeObserver;
    const disposables = [];

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || 600;

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0b2616, 0.032);

      camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
      camera.position.set(0, 8.6, 15.8);
      camera.lookAt(0, 0.2, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x091d12, 1);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Lighting
      const ambient = new THREE.AmbientLight(0x8ae2a6, 0.75);
      scene.add(ambient);

      const sunLight = new THREE.DirectionalLight(0xffdfa0, 1.45);
      sunLight.position.set(12, 18, 9);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0x4fc3f7, 0.65);
      rimLight.position.set(-14, 7, -10);
      scene.add(rimLight);

      // Topographic Chapada Geometry
      const segW = 88;
      const segH = 64;
      const planeGeo = new THREE.PlaneGeometry(36, 26, segW, segH);
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      const color = new THREE.Color();

      const colValley = new THREE.Color(0x0f3b22);
      const colForest = new THREE.Color(0x1f6b35);
      const colPlateau = new THREE.Color(0x43a047);
      const colQuartz = new THREE.Color(0xb88b4a);

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const y = getTerrainElevation(x, z);
        posAttr.setY(i, y);

        const normH = THREE.MathUtils.clamp((y + 2.8) / 5.4, 0, 1);
        if (normH < 0.35) {
          color.copy(colValley).lerp(colForest, normH / 0.35);
        } else if (normH < 0.72) {
          color.copy(colForest).lerp(colPlateau, (normH - 0.35) / 0.37);
        } else {
          color.copy(colPlateau).lerp(colQuartz, (normH - 0.72) / 0.28);
        }

        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }

      planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      planeGeo.computeVertexNormals();
      disposables.push(planeGeo);

      const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.85,
        metalness: 0.08,
        flatShading: true
      });
      disposables.push(terrainMat);

      const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
      scene.add(terrainMesh);

      // Wireframe contour grid overlay
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x69f0ae,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      });
      disposables.push(wireMat);
      const wireMesh = new THREE.Mesh(planeGeo, wireMat);
      wireMesh.position.y = 0.025;
      scene.add(wireMesh);

      // Glowing 3D GPS Trail Ribbon over terrain ridges
      const trailPoints = [];
      for (let i = 0; i <= 48; i++) {
        const t = i / 48;
        const x = -13 + t * 26;
        const z = Math.sin(t * Math.PI * 2.15) * 4.2 + 0.6;
        const y = getTerrainElevation(x, z) + 0.22;
        trailPoints.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(trailPoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 110, 0.095, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: 0xffb300 });
      disposables.push(tubeGeo, tubeMat);
      const trailRibbon = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(trailRibbon);

      // Moving GPS Hiker Beacon
      const beaconGroup = new THREE.Group();
      const beaconCoreGeo = new THREE.SphereGeometry(0.24, 16, 16);
      const beaconCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const beaconGlowGeo = new THREE.RingGeometry(0.32, 0.56, 24);
      const beaconGlowMat = new THREE.MeshBasicMaterial({
        color: 0xffab00,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      disposables.push(beaconCoreGeo, beaconCoreMat, beaconGlowGeo, beaconGlowMat);

      const beaconCore = new THREE.Mesh(beaconCoreGeo, beaconCoreMat);
      const beaconRing = new THREE.Mesh(beaconGlowGeo, beaconGlowMat);
      beaconRing.rotation.x = -Math.PI / 2;
      beaconGroup.add(beaconCore, beaconRing);
      scene.add(beaconGroup);

      // Waypoint pins along Cerrado landmarks
      const landmarkIndices = [8, 20, 34, 44];
      const rings = [];
      const pinGeo = new THREE.OctahedronGeometry(0.22, 0);
      const pinMat = new THREE.MeshBasicMaterial({ color: 0x00e676 });
      const ringGeo = new THREE.RingGeometry(0.26, 0.42, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x69f0ae,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55
      });
      disposables.push(pinGeo, pinMat, ringGeo, ringMat);

      landmarkIndices.forEach((idx) => {
        const pt = trailPoints[idx];
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.set(pt.x, pt.y + 0.35, pt.z);
        scene.add(pin);

        const halo = new THREE.Mesh(ringGeo, ringMat);
        halo.position.set(pt.x, pt.y + 0.05, pt.z);
        halo.rotation.x = -Math.PI / 2;
        scene.add(halo);
        rings.push({ pin, halo, baseY: pt.y });
      });

      // Cerrado golden dusk particles
      const particleCount = 220;
      const pPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 34;
        pPos[i * 3 + 1] = Math.random() * 7 + 0.5;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xc8e6c9,
        size: 0.09,
        transparent: true,
        opacity: 0.65
      });
      disposables.push(particleGeo, particleMat);
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // Pointer parallax state
      const targetPointer = { x: 0, y: 0 };
      const currentPointer = { x: 0, y: 0 };

      const handlePointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        targetPointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetPointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      window.addEventListener('pointermove', handlePointerMove, { passive: true });

      const handleResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || 600;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      } else {
        window.addEventListener('resize', handleResize);
      }

      let paused = false;
      const handleVisibility = () => {
        paused = document.hidden;
      };
      document.addEventListener('visibilitychange', handleVisibility);

      const clock = new THREE.Clock();
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        if (paused) return;

        const elapsed = clock.getElapsedTime();
        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;

        camera.position.x = Math.sin(elapsed * 0.18) * 2.2 + currentPointer.x * 2.0;
        camera.position.y = 8.4 + Math.cos(elapsed * 0.22) * 0.45 - currentPointer.y * 0.8;
        camera.position.z = 15.2 + Math.cos(elapsed * 0.14) * 1.1;
        camera.lookAt(currentPointer.x * 0.8, 0.25, 0);

        const progress = (elapsed * 0.075) % 1;
        const pos = curve.getPointAt(progress);
        beaconGroup.position.copy(pos);
        beaconGroup.position.y += 0.14;
        const pulse = 1 + Math.sin(elapsed * 5.2) * 0.24;
        beaconRing.scale.set(pulse, pulse, 1);

        rings.forEach(({ pin, halo, baseY }, i) => {
          pin.rotation.y = elapsed * 1.5 + i;
          pin.position.y = baseY + 0.36 + Math.sin(elapsed * 2.4 + i) * 0.1;
          const s = 1 + Math.sin(elapsed * 3.0 + i * 1.2) * 0.22;
          halo.scale.set(s, s, 1);
        });

        particles.rotation.y = elapsed * 0.025;

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibility);
        if (resizeObserver) resizeObserver.disconnect();
        disposables.forEach((d) => d?.dispose?.());
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement?.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      // Fallback safely to CSS gradient background when WebGL is unavailable
      return undefined;
    }
  }, []);

  return <div ref={mountRef} className={`cerrado-3d-canvas ${className}`} aria-hidden="true" />;
};

export default CerradoTerrain3D;
