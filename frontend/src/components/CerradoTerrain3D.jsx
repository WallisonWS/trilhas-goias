import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Multi-octave procedural terrain sculpting Brazilian Chapadas, Cliffs & River Gorge
function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x, z) {
  let v = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * (valueNoise(x * freq, z * freq) - 0.5) * 2;
    freq *= 2.05;
    amp *= 0.48;
  }
  return v;
}

function riverCenterZ(x) {
  return Math.sin(x * 0.21 + 0.4) * 3.4 - 0.5;
}

function getTerrainElevation(x, z) {
  // Dramatic stepped Chapada plateaus + Serra ridges
  const macro = fbm(x * 0.085 + 3.1, z * 0.085 - 1.7) * 4.4;
  const plateau = Math.tanh(macro * 0.72) * 3.35;
  const ridgeDetail = fbm(x * 0.26 - 5.2, z * 0.26 + 2.4) * 0.95;
  const microCrag = fbm(x * 0.72, z * 0.72) * 0.24;

  // Deep sculpted river gorge running across the landscape
  const distToRiver = Math.abs(z - riverCenterZ(x));
  const gorgeMask = Math.exp(-Math.pow(distToRiver / 2.65, 2.2));
  const gorgeCut = -gorgeMask * 3.15;

  // Dramatic tabletop mesa cliff on right-rear for the waterfall cascade
  const mesaDist = Math.hypot((x - 3.2) * 0.75, (z + 4.4) * 0.85);
  const mesaLift = Math.max(0, 1 - mesaDist / 7.2);
  const mesaPlateau = Math.tanh(mesaLift * 3.2) * 2.45;

  return plateau + ridgeDetail + microCrag + gorgeCut + mesaPlateau;
}

// Generate procedural high-frequency rock & foliage bump map on an offscreen canvas
function createRockFoliageBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n1 = valueNoise(x * 0.14, y * 0.14);
      const n2 = valueNoise(x * 0.38 + 11, y * 0.38 + 7);
      const n3 = valueNoise(x * 0.85 + 23, y * 0.85 + 19);
      const val = Math.floor(THREE.MathUtils.clamp((n1 * 0.5 + n2 * 0.32 + n3 * 0.18) * 255, 0, 255));
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 7);
  return tex;
}

// Soft radial glow texture for Sun, Mist and Volumetric Clouds
function createRadialGlowTexture(innerRgba, midRgba, outerRgba) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const LIGHTING_PRESETS = {
  dusk: {
    clear: new THREE.Color(0x0b1c1c),
    fog: new THREE.Color(0x162926),
    hemiSky: new THREE.Color(0xfdba74),
    hemiGround: new THREE.Color(0x0b2618),
    hemiInt: 0.92,
    sunColor: new THREE.Color(0xffc978),
    sunInt: 2.35,
    sunPos: new THREE.Vector3(16, 11.5, -18),
    rimColor: new THREE.Color(0x38bdf8),
    rimInt: 0.65,
    cloudOpacity: 0.28,
    starOpacity: 0.18,
    waterColor: new THREE.Color(0x115e6b)
  },
  dawn: {
    clear: new THREE.Color(0x183042),
    fog: new THREE.Color(0x284354),
    hemiSky: new THREE.Color(0xfde68a),
    hemiGround: new THREE.Color(0x163827),
    hemiInt: 1.15,
    sunColor: new THREE.Color(0xfda4af),
    sunInt: 2.2,
    sunPos: new THREE.Vector3(-15, 10.5, -19),
    rimColor: new THREE.Color(0x7dd3fc),
    rimInt: 0.95,
    cloudOpacity: 0.36,
    starOpacity: 0.05,
    waterColor: new THREE.Color(0x18778c)
  },
  night: {
    clear: new THREE.Color(0x030816),
    fog: new THREE.Color(0x061024),
    hemiSky: new THREE.Color(0x3b82f6),
    hemiGround: new THREE.Color(0x05140e),
    hemiInt: 0.55,
    sunColor: new THREE.Color(0x93c5fd),
    sunInt: 1.45,
    sunPos: new THREE.Vector3(-8, 16, -20),
    rimColor: new THREE.Color(0x34d399),
    rimInt: 0.95,
    cloudOpacity: 0.14,
    starOpacity: 0.92,
    waterColor: new THREE.Color(0x082f49)
  }
};

const CerradoTerrain3D = ({ className = '', lightingMode = 'dusk' }) => {
  const mountRef = useRef(null);
  const lightingModeRef = useRef(lightingMode);

  useEffect(() => {
    lightingModeRef.current = lightingMode;
  }, [lightingMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let scene;
    let camera;
    let animationId;
    let resizeObserver;
    let intersectionObserver;
    const disposables = [];

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || 660;
      const isMobileGpu = width < 768;

      const initPreset = LIGHTING_PRESETS[lightingModeRef.current] || LIGHTING_PRESETS.dusk;
      const clearColor = initPreset.clear.clone();

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(initPreset.fog.getHex(), 0.025);

      camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 160);
      camera.position.set(0, 7.6, 15.8);
      camera.lookAt(0, 0.3, -1.5);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(clearColor, 1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.14;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Photorealistic Sky/Ground Bounce + Directional Sunlight
      const hemiLight = new THREE.HemisphereLight(
        initPreset.hemiSky.clone(),
        initPreset.hemiGround.clone(),
        initPreset.hemiInt
      );
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(initPreset.sunColor.clone(), initPreset.sunInt);
      sunLight.position.copy(initPreset.sunPos);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(initPreset.rimColor.clone(), initPreset.rimInt);
      rimLight.position.set(-16, 9, 10);
      scene.add(rimLight);

      // Volumetric Glowing Sun / Moon Sprite in Horizon Sky
      const sunHaloTex = createRadialGlowTexture(
        'rgba(255, 248, 220, 1)',
        'rgba(255, 200, 115, 0.42)',
        'rgba(255, 160, 80, 0)'
      );
      disposables.push(sunHaloTex);
      const sunSpriteMat = new THREE.SpriteMaterial({
        map: sunHaloTex,
        color: initPreset.sunColor.clone(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposables.push(sunSpriteMat);
      const sunSprite = new THREE.Sprite(sunSpriteMat);
      sunSprite.position.copy(initPreset.sunPos).multiplyScalar(1.45);
      sunSprite.scale.set(16, 16, 1);
      scene.add(sunSprite);

      // High-Resolution Smooth Sculpted Brazilian Chapada & Mountain Mesh
      const segW = isMobileGpu ? 96 : 136;
      const segH = isMobileGpu ? 72 : 102;
      const planeGeo = new THREE.PlaneGeometry(46, 36, segW, segH);
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        posAttr.setY(i, getTerrainElevation(x, z));
      }
      planeGeo.computeVertexNormals();

      // Photorealistic Slope + Altitude + Strata Biome Vertex Coloring
      const normAttr = planeGeo.attributes.normal;
      const colors = new Float32Array(posAttr.count * 3);
      const color = new THREE.Color();

      const colRiverBank = new THREE.Color(0x162b1f);
      const colRainforest = new THREE.Color(0x1c4a2b);
      const colCerrado = new THREE.Color(0x3e6b38);
      const colSavanna = new THREE.Color(0x887d4a);
      const colPeakRock = new THREE.Color(0xb3966e);
      const colCliffDark = new THREE.Color(0x524036);
      const colCliffSand = new THREE.Color(0x8a694e);

      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i);
        const ny = normAttr.getY(i); // 1 = flat, < 0.78 = steep rock cliff
        const normH = THREE.MathUtils.clamp((y + 2.8) / 7.2, 0, 1);

        if (normH < 0.24) {
          color.copy(colRiverBank).lerp(colRainforest, normH / 0.24);
        } else if (normH < 0.56) {
          color.copy(colRainforest).lerp(colCerrado, (normH - 0.24) / 0.32);
        } else if (normH < 0.82) {
          color.copy(colCerrado).lerp(colSavanna, (normH - 0.56) / 0.26);
        } else {
          color.copy(colSavanna).lerp(colPeakRock, (normH - 0.82) / 0.18);
        }

        // Exposed rock cliff face with natural sedimentary strata bands!
        if (ny < 0.86) {
          const rockFactor = THREE.MathUtils.clamp((0.86 - ny) / 0.28, 0, 1);
          const strata = 0.5 + 0.5 * Math.sin(y * 6.5);
          const cliffCol = colCliffDark.clone().lerp(colCliffSand, strata);
          color.lerp(cliffCol, rockFactor * 0.92);
        }

        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }

      planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      disposables.push(planeGeo);

      const bumpTex = createRockFoliageBumpTexture();
      disposables.push(bumpTex);

      const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        bumpMap: bumpTex,
        bumpScale: 0.28,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: false
      });
      disposables.push(terrainMat);

      const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
      scene.add(terrainMesh);

      // Realistic Shimmering Winding River Surface along the Gorge
      const riverGeo = new THREE.PlaneGeometry(46, 36, 48, 24);
      riverGeo.rotateX(-Math.PI / 2);
      const riverMat = new THREE.MeshStandardMaterial({
        color: initPreset.waterColor.clone(),
        bumpMap: bumpTex,
        bumpScale: 0.04,
        roughness: 0.14,
        metalness: 0.42,
        transparent: true,
        opacity: 0.86
      });
      disposables.push(riverGeo, riverMat);
      const riverMesh = new THREE.Mesh(riverGeo, riverMat);
      riverMesh.position.y = -1.62;
      scene.add(riverMesh);

      // Luminous 3D GPS Trail Ribbon along Scenic Mountain Ridge
      const trailPoints = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const x = -14.5 + t * 29;
        const z = Math.sin(t * Math.PI * 1.9) * 3.8 + 2.8;
        const y = getTerrainElevation(x, z) + 0.16;
        trailPoints.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(trailPoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 128, 0.075, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.92
      });
      disposables.push(tubeGeo, tubeMat);
      const trailRibbon = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(trailRibbon);

      // Moving GPS Hiker Beacon
      const beaconGroup = new THREE.Group();
      const beaconCoreGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const beaconCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const beaconGlowGeo = new THREE.RingGeometry(0.26, 0.52, 24);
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

      // Multi-Layer Photorealistic Waterfall Cascade pouring from the Mesa Cliff into the River Gorge!
      const wfOriginX = 2.8;
      const wfOriginZ = -2.4;
      const wfTopY = getTerrainElevation(wfOriginX, wfOriginZ) + 0.35;
      const wfBottomY = -1.6;
      const wfCount = isMobileGpu ? 180 : 280;
      const wfPositions = new Float32Array(wfCount * 3);
      const wfPhase = new Float32Array(wfCount);
      const wfSpread = new Float32Array(wfCount);

      for (let i = 0; i < wfCount; i++) {
        wfPhase[i] = Math.random();
        wfSpread[i] = (Math.random() - 0.5) * 1.1;
      }

      const mistTex = createRadialGlowTexture(
        'rgba(224, 248, 255, 0.95)',
        'rgba(125, 232, 245, 0.45)',
        'rgba(125, 232, 245, 0)'
      );
      disposables.push(mistTex);

      const wfGeo = new THREE.BufferGeometry();
      wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPositions, 3));
      const wfMat = new THREE.PointsMaterial({
        map: mistTex,
        color: 0xe0f7ff,
        size: 0.46,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposables.push(wfGeo, wfMat);
      const waterfallPoints = new THREE.Points(wfGeo, wfMat);
      scene.add(waterfallPoints);

      // Soft Drifting Volumetric Mountain Clouds
      const cloudTex = createRadialGlowTexture(
        'rgba(255, 255, 255, 0.55)',
        'rgba(226, 238, 245, 0.2)',
        'rgba(226, 238, 245, 0)'
      );
      disposables.push(cloudTex);
      const cloudGroup = new THREE.Group();
      const cloudMat = new THREE.SpriteMaterial({
        map: cloudTex,
        transparent: true,
        opacity: initPreset.cloudOpacity,
        depthWrite: false
      });
      disposables.push(cloudMat);
      const clouds = [];
      for (let i = 0; i < 12; i++) {
        const sp = new THREE.Sprite(cloudMat);
        const baseX = (Math.random() - 0.5) * 38;
        const baseY = 4.6 + Math.random() * 3.8;
        const baseZ = -4 - Math.random() * 14;
        sp.position.set(baseX, baseY, baseZ);
        sp.scale.set(9 + Math.random() * 8, 3.2 + Math.random() * 2.2, 1);
        cloudGroup.add(sp);
        clouds.push({ sprite: sp, speed: 0.14 + Math.random() * 0.18 });
      }
      scene.add(cloudGroup);

      // Southern Hemisphere Sky Starfield & Subtle Cerrado Fireflies
      const starCount = 300;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 70;
        starPos[i * 3 + 1] = 4 + Math.random() * 24;
        starPos[i * 3 + 2] = -10 - Math.random() * 32;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 0.14,
        transparent: true,
        opacity: initPreset.starOpacity,
        depthWrite: false
      });
      disposables.push(starGeo, starMat);
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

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
        const h = container.clientHeight || 660;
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
      const targetSunSpritePos = new THREE.Vector3();

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        if (tabHidden || !inViewport) return;

        const elapsed = clock.getElapsedTime();
        const preset = LIGHTING_PRESETS[lightingModeRef.current] || LIGHTING_PRESETS.dusk;

        // Smooth cinematic atmosphere transitions
        clearColor.lerp(preset.clear, 0.045);
        renderer.setClearColor(clearColor, 1);
        scene.fog.color.lerp(preset.fog, 0.045);
        hemiLight.color.lerp(preset.hemiSky, 0.045);
        hemiLight.groundColor.lerp(preset.hemiGround, 0.045);
        hemiLight.intensity += (preset.hemiInt - hemiLight.intensity) * 0.045;
        sunLight.color.lerp(preset.sunColor, 0.045);
        sunLight.intensity += (preset.sunInt - sunLight.intensity) * 0.045;
        sunLight.position.lerp(preset.sunPos, 0.04);
        targetSunSpritePos.copy(sunLight.position).multiplyScalar(1.45);
        sunSprite.position.lerp(targetSunSpritePos, 0.04);
        sunSpriteMat.color.lerp(preset.sunColor, 0.045);
        rimLight.color.lerp(preset.rimColor, 0.045);
        rimLight.intensity += (preset.rimInt - rimLight.intensity) * 0.045;
        riverMat.color.lerp(preset.waterColor, 0.045);
        cloudMat.opacity += (preset.cloudOpacity - cloudMat.opacity) * 0.045;
        starMat.opacity += (preset.starOpacity - starMat.opacity) * 0.045;

        // Subtle shimmering river bump flow
        bumpTex.offset.x = (elapsed * 0.004) % 1;

        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.038;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.038;

        camera.position.x = Math.sin(elapsed * 0.14) * 2.4 + currentPointer.x * 2.1;
        camera.position.y = 7.4 + Math.cos(elapsed * 0.19) * 0.42 - currentPointer.y * 0.75;
        camera.position.z = 15.6 + Math.cos(elapsed * 0.11) * 1.05;
        camera.lookAt(currentPointer.x * 0.9, 0.25, -1.6);

        // Moving GPS Hiker Beacon
        const progress = (elapsed * 0.068) % 1;
        const pos = curve.getPointAt(progress);
        beaconGroup.position.copy(pos);
        beaconGroup.position.y += 0.14;
        const pulse = 1 + Math.sin(elapsed * 5.0) * 0.24;
        beaconRing.scale.set(pulse, pulse, 1);

        // Volumetric Waterfall Cascade & Rising Canyon Mist
        const wfArr = wfGeo.attributes.position.array;
        for (let i = 0; i < wfCount; i++) {
          const t = (wfPhase[i] + elapsed * 0.48) % 1;
          const isMist = t > 0.78;
          const fallT = Math.min(t / 0.78, 1);
          const x = wfOriginX + wfSpread[i] * (isMist ? 2.1 : 0.55 + fallT * 0.42);
          const fallY = wfTopY - (wfTopY - wfBottomY) * Math.pow(fallT, 1.72);
          const y = isMist ? wfBottomY + 0.18 + ((t - 0.78) / 0.22) * 1.15 : fallY;
          const z = wfOriginZ + fallT * 1.95 + (isMist ? Math.sin(i + elapsed * 2.2) * 0.65 : 0);
          wfArr[i * 3] = x;
          wfArr[i * 3 + 1] = y;
          wfArr[i * 3 + 2] = z;
        }
        wfGeo.attributes.position.needsUpdate = true;

        // Drift clouds smoothly across peaks
        clouds.forEach((c) => {
          c.sprite.position.x += c.speed * 0.016;
          if (c.sprite.position.x > 22) c.sprite.position.x = -22;
        });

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
