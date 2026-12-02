import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function getTerrainElevation(x, z) {
  const ridge = Math.sin(x * 0.32) * Math.cos(z * 0.26) * 2.35;
  const mesa = Math.tanh((Math.sin(x * 0.19 + 0.55) + Math.cos(z * 0.23 - 0.35)) * 1.45) * 1.65;
  const canyonCut = -Math.exp(-Math.pow(z - Math.sin(x * 0.24) * 3.2, 2) * 0.3) * 1.8;
  const micro = Math.sin(x * 0.9 + z * 0.7) * 0.22 + Math.cos(x * 1.3 - z * 1.1) * 0.14;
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
      const height = container.clientHeight || 640;

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x06130c, 0.03);

      camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
      camera.position.set(0, 8.8, 16.0);
      camera.lookAt(0, 0.25, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x06130c, 1);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Golden Cerrado Dusk Lighting
      const ambient = new THREE.AmbientLight(0x7fe0a6, 0.8);
      scene.add(ambient);

      const sunLight = new THREE.DirectionalLight(0xffcf7d, 1.65);
      sunLight.position.set(14, 18, 8);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
      rimLight.position.set(-15, 8, -11);
      scene.add(rimLight);

      // Topographic Chapada Geometry
      const segW = 72;
      const segH = 52;
      const planeGeo = new THREE.PlaneGeometry(38, 28, segW, segH);
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      const color = new THREE.Color();

      const colValley = new THREE.Color(0x0a2e1b);
      const colForest = new THREE.Color(0x059669);
      const colPlateau = new THREE.Color(0x34d399);
      const colQuartz = new THREE.Color(0xd99b43);

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const y = getTerrainElevation(x, z);
        posAttr.setY(i, y);

        const normH = THREE.MathUtils.clamp((y + 3.0) / 5.8, 0, 1);
        if (normH < 0.36) {
          color.copy(colValley).lerp(colForest, normH / 0.36);
        } else if (normH < 0.74) {
          color.copy(colForest).lerp(colPlateau, (normH - 0.36) / 0.38);
        } else {
          color.copy(colPlateau).lerp(colQuartz, (normH - 0.74) / 0.26);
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
        roughness: 0.82,
        metalness: 0.1,
        flatShading: true
      });
      disposables.push(terrainMat);

      const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
      scene.add(terrainMesh);

      // Topographic contour wireframe
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      });
      disposables.push(wireMat);
      const wireMesh = new THREE.Mesh(planeGeo, wireMat);
      wireMesh.position.y = 0.025;
      scene.add(wireMesh);

      // Glowing 3D GPS Trail Ribbon
      const trailPoints = [];
      for (let i = 0; i <= 52; i++) {
        const t = i / 52;
        const x = -13.5 + t * 27;
        const z = Math.sin(t * Math.PI * 2.15) * 4.3 + 0.6;
        const y = getTerrainElevation(x, z) + 0.24;
        trailPoints.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(trailPoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.1, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      disposables.push(tubeGeo, tubeMat);
      const trailRibbon = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(trailRibbon);

      // Moving GPS Hiker Beacon
      const beaconGroup = new THREE.Group();
      const beaconCoreGeo = new THREE.SphereGeometry(0.24, 16, 16);
      const beaconCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const beaconGlowGeo = new THREE.RingGeometry(0.32, 0.6, 24);
      const beaconGlowMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      disposables.push(beaconCoreGeo, beaconCoreMat, beaconGlowGeo, beaconGlowMat);

      const beaconCore = new THREE.Mesh(beaconCoreGeo, beaconCoreMat);
      const beaconRing = new THREE.Mesh(beaconGlowGeo, beaconGlowMat);
      beaconRing.rotation.x = -Math.PI / 2;
      beaconGroup.add(beaconCore, beaconRing);
      scene.add(beaconGroup);

      // Waypoint pins along Cerrado ridges
      const landmarkIndices = [9, 22, 36, 46];
      const rings = [];
      const pinGeo = new THREE.OctahedronGeometry(0.22, 0);
      const pinMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const ringGeo = new THREE.RingGeometry(0.26, 0.44, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      disposables.push(pinGeo, pinMat, ringGeo, ringMat);

      landmarkIndices.forEach((idx) => {
        const pt = trailPoints[idx];
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.set(pt.x, pt.y + 0.36, pt.z);
        scene.add(pin);

        const halo = new THREE.Mesh(ringGeo, ringMat);
        halo.position.set(pt.x, pt.y + 0.05, pt.z);
        halo.rotation.x = -Math.PI / 2;
        scene.add(halo);
        rings.push({ pin, halo, baseY: pt.y });
      });

      // Cerrado golden fireflies / dusk stars
      const particleCount = 260;
      const pPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 36;
        pPos[i * 3 + 1] = Math.random() * 8 + 0.5;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xa7f3d0,
        size: 0.095,
        transparent: true,
        opacity: 0.72
      });
      disposables.push(particleGeo, particleMat);
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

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
        const h = container.clientHeight || 640;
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

      let tabHidden = document.hidden;
      let inViewport = true;
      const handleVisibility = () => {
        tabHidden = document.hidden;
      };
      document.addEventListener('visibilitychange', handleVisibility);

      let intersectionObserver;
      if (typeof IntersectionObserver !== 'undefined') {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            inViewport = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(container);
      }

      const clock = new THREE.Clock();
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        if (tabHidden || !inViewport) return;

        const elapsed = clock.getElapsedTime();
        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;

        camera.position.x = Math.sin(elapsed * 0.17) * 2.2 + currentPointer.x * 2.0;
        camera.position.y = 8.5 + Math.cos(elapsed * 0.21) * 0.45 - currentPointer.y * 0.8;
        camera.position.z = 15.4 + Math.cos(elapsed * 0.13) * 1.1;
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
        if (intersectionObserver) intersectionObserver.disconnect();
        disposables.forEach((d) => d?.dispose?.());
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement?.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return <div ref={mountRef} className={`cerrado-3d-canvas ${className}`} aria-hidden="true" />;
};

export default CerradoTerrain3D;
