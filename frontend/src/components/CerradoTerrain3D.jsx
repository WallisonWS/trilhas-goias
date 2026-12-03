import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Multi-octave procedural terrain sculpting Brazilian Chapadas, Sandstone Cliffs & River Gorge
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

// Generate procedural high-frequency bump map on an offscreen canvas
function createProceduralBumpTexture(repeatX = 9, repeatY = 7, freqScale = 1) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n1 = valueNoise(x * 0.14 * freqScale, y * 0.14 * freqScale);
      const n2 = valueNoise(x * 0.38 * freqScale + 11, y * 0.38 * freqScale + 7);
      const n3 = valueNoise(x * 0.85 * freqScale + 23, y * 0.85 * freqScale + 19);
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
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

// Soft radial glow texture for Sun, Mist, Plunge Pool Foam and Volumetric Clouds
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
    skyTop: new THREE.Color(0x0b1a2d),
    skyHorizon: new THREE.Color(0xd97746),
    fog: new THREE.Color(0x1f2b29),
    hemiSky: new THREE.Color(0xfdba74),
    hemiGround: new THREE.Color(0x0b2618),
    hemiInt: 0.96,
    sunColor: new THREE.Color(0xffc978),
    sunInt: 2.45,
    sunPos: new THREE.Vector3(16, 11.2, -18),
    rimColor: new THREE.Color(0x38bdf8),
    rimInt: 0.68,
    cloudOpacity: 0.30,
    starOpacity: 0.22,
    waterColor: new THREE.Color(0x115e6b)
  },
  dawn: {
    clear: new THREE.Color(0x183042),
    skyTop: new THREE.Color(0x1a4a7a),
    skyHorizon: new THREE.Color(0xf8b496),
    fog: new THREE.Color(0x365263),
    hemiSky: new THREE.Color(0xfde68a),
    hemiGround: new THREE.Color(0x163827),
    hemiInt: 1.18,
    sunColor: new THREE.Color(0xfda4af),
    sunInt: 2.3,
    sunPos: new THREE.Vector3(-15, 10.5, -19),
    rimColor: new THREE.Color(0x7dd3fc),
    rimInt: 0.95,
    cloudOpacity: 0.38,
    starOpacity: 0.05,
    waterColor: new THREE.Color(0x18778c)
  },
  night: {
    clear: new THREE.Color(0x030816),
    skyTop: new THREE.Color(0x020612),
    skyHorizon: new THREE.Color(0x0f2742),
    fog: new THREE.Color(0x061024),
    hemiSky: new THREE.Color(0x3b82f6),
    hemiGround: new THREE.Color(0x05140e),
    hemiInt: 0.58,
    sunColor: new THREE.Color(0x93c5fd),
    sunInt: 1.5,
    sunPos: new THREE.Vector3(-8, 16, -20),
    rimColor: new THREE.Color(0x34d399),
    rimInt: 0.95,
    cloudOpacity: 0.14,
    starOpacity: 0.94,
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
      scene.fog = new THREE.FogExp2(initPreset.fog.getHex(), 0.023);

      camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 180);
      camera.position.set(0, 7.6, 15.8);
      camera.lookAt(0, 0.3, -1.5);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(clearColor, 1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Physical Atmospheric Scattering Sky Dome (GLSL Gradient + Solar Mie Halo)
      const skyGeo = new THREE.SphereGeometry(95, 32, 20);
      const skyUniforms = {
        topColor: { value: initPreset.skyTop.clone() },
        horizonColor: { value: initPreset.skyHorizon.clone() },
        sunDir: { value: initPreset.sunPos.clone().normalize() },
        sunColor: { value: initPreset.sunColor.clone() }
      };
      const skyMat = new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 sunDir;
          uniform vec3 sunColor;
          varying vec3 vWorldDir;
          void main() {
            vec3 dir = normalize(vWorldDir);
            float h = clamp(dir.y * 1.45 + 0.12, 0.0, 1.0);
            vec3 col = mix(horizonColor, topColor, pow(h, 0.62));
            float sunAmt = max(dot(dir, normalize(sunDir)), 0.0);
            col += sunColor * pow(sunAmt, 14.0) * 0.42;
            col += sunColor * pow(sunAmt, 110.0) * 0.65;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      disposables.push(skyGeo, skyMat);
      const skyDome = new THREE.Mesh(skyGeo, skyMat);
      scene.add(skyDome);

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
        'rgba(255, 200, 115, 0.44)',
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
      sunSprite.position.copy(initPreset.sunPos).multiplyScalar(1.48);
      sunSprite.scale.set(17, 17, 1);
      scene.add(sunSprite);

      // High-Resolution Smooth Sculpted Brazilian Chapada & Mountain Mesh
      const segW = isMobileGpu ? 96 : 138;
      const segH = isMobileGpu ? 72 : 104;
      const planeGeo = new THREE.PlaneGeometry(46, 36, segW, segH);
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        posAttr.setY(i, getTerrainElevation(x, z));
      }
      planeGeo.computeVertexNormals();

      // Photorealistic Slope + Altitude + Sedimentary Rock Strata Biome Vertex Coloring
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
        const ny = normAttr.getY(i);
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

      // Dedicated STATIC terrain bump map (rock stays 100% locked!)
      const terrainBumpTex = createProceduralBumpTexture(9, 7, 1);
      // Dedicated ANIMATED water ripple bump map (only the river flows!)
      const riverBumpTex = createProceduralBumpTexture(14, 10, 1.4);
      disposables.push(terrainBumpTex, riverBumpTex);

      const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        bumpMap: terrainBumpTex,
        bumpScale: 0.28,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: false
      });
      disposables.push(terrainMat);

      const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
      scene.add(terrainMesh);

      // Instanced Native Brazilian Forest & Cerrado Canopy (natural aerial scale in 2 draw calls!)
      const treeTargetCount = isMobileGpu ? 160 : 300;
      const treePlacements = [];
      for (let attempt = 0; attempt < treeTargetCount * 6 && treePlacements.length < treeTargetCount; attempt++) {
        const tx = (hash2(attempt * 1.37, 4.1) - 0.5) * 38;
        const tz = -14 + hash2(7.3, attempt * 2.13) * 20.5; // keep immediate foreground open & natural
        const distRiver = Math.abs(tz - riverCenterZ(tx));
        if (distRiver < 1.85) continue; // keep water channel clear
        const ty = getTerrainElevation(tx, tz);
        if (ty < -1.35 || ty > 2.35) continue; // avoid submerged river bed and bare rocky summits
        const slopeX = Math.abs(getTerrainElevation(tx + 0.4, tz) - ty);
        const slopeZ = Math.abs(getTerrainElevation(tx, tz + 0.4) - ty);
        if (slopeX > 0.32 || slopeZ > 0.32) continue; // avoid vertical sandstone cliffs
        const scale = 0.42 + hash2(tx * 2.1, tz * 1.9) * 0.48;
        treePlacements.push({ x: tx, y: ty, z: tz, scale, lush: distRiver < 5.5 });
      }

      if (treePlacements.length > 0) {
        const crownGeo = new THREE.IcosahedronGeometry(0.32, 0);
        const crownMat = new THREE.MeshStandardMaterial({
          roughness: 0.92,
          metalness: 0.01,
          flatShading: true
        });
        const trunkGeo = new THREE.CylinderGeometry(0.032, 0.055, 0.36, 5);
        const trunkMat = new THREE.MeshStandardMaterial({
          color: 0x302218,
          roughness: 0.96
        });
        disposables.push(crownGeo, crownMat, trunkGeo, trunkMat);

        const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePlacements.length);
        const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePlacements.length);
        const dummy = new THREE.Object3D();
        const treeCol = new THREE.Color();

        treePlacements.forEach((tp, idx) => {
          const rotY = hash2(tp.x, tp.z) * Math.PI * 2;
          dummy.position.set(tp.x, tp.y + 0.14 * tp.scale, tp.z);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(tp.scale, tp.scale, tp.scale);
          dummy.updateMatrix();
          trunkInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(tp.x, tp.y + 0.34 * tp.scale, tp.z);
          dummy.rotation.set(0.12, rotY, (hash2(idx, tp.x) - 0.5) * 0.2);
          dummy.scale.set(tp.scale * 1.28, tp.scale * 0.72, tp.scale * 1.15);
          dummy.updateMatrix();
          crownInst.setMatrixAt(idx, dummy.matrix);

          const shade = hash2(idx * 3.7, tp.z);
          if (tp.lush) {
            treeCol.setRGB(0.05 + shade * 0.05, 0.22 + shade * 0.11, 0.09 + shade * 0.04);
          } else {
            treeCol.setRGB(0.11 + shade * 0.08, 0.26 + shade * 0.10, 0.09 + shade * 0.04);
          }
          crownInst.setColorAt(idx, treeCol);
        });
        crownInst.instanceMatrix.needsUpdate = true;
        trunkInst.instanceMatrix.needsUpdate = true;
        if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
        scene.add(trunkInst, crownInst);
      }

      // Realistic Shimmering Winding River Surface along the Gorge
      const riverGeo = new THREE.PlaneGeometry(46, 36, 48, 24);
      riverGeo.rotateX(-Math.PI / 2);
      const riverMat = new THREE.MeshStandardMaterial({
        color: initPreset.waterColor.clone(),
        bumpMap: riverBumpTex,
        bumpScale: 0.055,
        roughness: 0.12,
        metalness: 0.48,
        transparent: true,
        opacity: 0.88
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

      // Twin Volumetric Waterfall Cascade + Animated Plunge Pool Foam Ring!
      const wfOriginX = 2.8;
      const wfOriginZ = -2.4;
      const wfTopY = getTerrainElevation(wfOriginX, wfOriginZ) + 0.35;
      const wfBottomY = -1.6;
      const wfCount = isMobileGpu ? 220 : 360;
      const wfPositions = new Float32Array(wfCount * 3);
      const wfPhase = new Float32Array(wfCount);
      const wfSpread = new Float32Array(wfCount);
      const wfStream = new Float32Array(wfCount);

      for (let i = 0; i < wfCount; i++) {
        wfPhase[i] = Math.random();
        wfSpread[i] = (Math.random() - 0.5) * 1.15;
        wfStream[i] = i % 3 === 0 ? 1 : 0; // secondary side veil like Salto Corumbá / Veadeiros
      }

      const mistTex = createRadialGlowTexture(
        'rgba(232, 250, 255, 0.96)',
        'rgba(138, 236, 248, 0.48)',
        'rgba(125, 232, 245, 0)'
      );
      disposables.push(mistTex);

      const wfGeo = new THREE.BufferGeometry();
      wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPositions, 3));
      const wfMat = new THREE.PointsMaterial({
        map: mistTex,
        color: 0xe6f9ff,
        size: 0.48,
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposables.push(wfGeo, wfMat);
      const waterfallPoints = new THREE.Points(wfGeo, wfMat);
      scene.add(waterfallPoints);

      // Continuous Flowing GLSL Waterfall Curtain behind Mist Particles (realistic liquid volume!)
      const wfHeight = Math.max(2.4, wfTopY - wfBottomY);
      const wfSheetGeo = new THREE.PlaneGeometry(1.55, wfHeight, 8, 20);
      const wfSheetUniforms = {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color(0xdaf6ff) }
      };
      const wfSheetMat = new THREE.ShaderMaterial({
        uniforms: wfSheetUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            // Subtle parabolic forward arc like real falling water
            float drop = 1.0 - uv.y;
            p.z += drop * drop * 1.65;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uTint;
          varying vec2 vUv;
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          void main() {
            float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
            float vertical = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
            float streak1 = noise(vec2(vUv.x * 11.0, vUv.y * 5.0 + uTime * 2.6));
            float streak2 = noise(vec2(vUv.x * 22.0 + 3.1, vUv.y * 9.0 + uTime * 4.2));
            float foam = smoothstep(0.28, 0.85, streak1 * 0.65 + streak2 * 0.35);
            float alpha = edge * vertical * (0.28 + foam * 0.56);
            gl_FragColor = vec4(uTint, alpha);
          }
        `
      });
      disposables.push(wfSheetGeo, wfSheetMat);
      const wfSheet = new THREE.Mesh(wfSheetGeo, wfSheetMat);
      wfSheet.position.set(wfOriginX + 0.1, wfBottomY + wfHeight * 0.5, wfOriginZ + 0.15);
      scene.add(wfSheet);

      // Volumetric Diagonal Sunbeams / God Rays streaming onto Canyon & Waterfall
      const rayGeo = new THREE.PlaneGeometry(5.5, 19);
      const rayTex = createRadialGlowTexture(
        'rgba(255, 232, 180, 0.28)',
        'rgba(255, 210, 140, 0.09)',
        'rgba(255, 190, 110, 0)'
      );
      const rayMat = new THREE.MeshBasicMaterial({
        map: rayTex,
        color: initPreset.sunColor.clone(),
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      disposables.push(rayGeo, rayTex, rayMat);
      const godRays = [];
      [-4.2, 2.4, 8.8].forEach((rx, idx) => {
        const ray = new THREE.Mesh(rayGeo, rayMat);
        ray.position.set(rx, 5.2, -5.8 - idx * 1.4);
        ray.rotation.z = -0.36;
        ray.rotation.y = 0.18;
        scene.add(ray);
        godRays.push(ray);
      });

      // Warm Golden Dusk/Night Fireflies (Vaga-lumes) drifting softly above the River Gorge
      const fireflyCount = isMobileGpu ? 28 : 48;
      const ffPositions = new Float32Array(fireflyCount * 3);
      const ffSeeds = new Float32Array(fireflyCount * 3);
      for (let i = 0; i < fireflyCount; i++) {
        ffSeeds[i * 3] = (Math.random() - 0.5) * 26;
        ffSeeds[i * 3 + 1] = -0.9 + Math.random() * 2.8;
        ffSeeds[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPositions, 3));
      const ffMat = new THREE.PointsMaterial({
        map: sunHaloTex,
        color: 0xfde047,
        size: 0.28,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposables.push(ffGeo, ffMat);
      const fireflies = new THREE.Points(ffGeo, ffMat);
      scene.add(fireflies);

      // Glowing Aerated White Plunge Pool Splash Ring at Waterfall Base
      const foamGeo = new THREE.PlaneGeometry(3.8, 3.8);
      foamGeo.rotateX(-Math.PI / 2);
      const foamMat = new THREE.MeshBasicMaterial({
        map: mistTex,
        color: 0xdff8ff,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      disposables.push(foamGeo, foamMat);
      const foamPool = new THREE.Mesh(foamGeo, foamMat);
      foamPool.position.set(wfOriginX + 0.25, -1.58, wfOriginZ + 2.05);
      scene.add(foamPool);

      // Soaring Canyon Birds Gliding in Slow Thermals
      const birdGeo = new THREE.BufferGeometry();
      birdGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(
          new Float32Array([
            -0.36, 0.08, 0,
            0, 0, -0.09,
            0, 0, 0.09,
            0, 0, -0.09,
            0.36, 0.08, 0,
            0, 0, 0.09
          ]),
          3
        )
      );
      const birdMat = new THREE.MeshBasicMaterial({
        color: 0x0b1614,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72
      });
      disposables.push(birdGeo, birdMat);
      const birds = [];
      for (let i = 0; i < 7; i++) {
        const mesh = new THREE.Mesh(birdGeo, birdMat);
        scene.add(mesh);
        birds.push({
          mesh,
          radius: 4.5 + i * 1.1,
          height: 3.4 + (i % 3) * 1.15,
          speed: 0.16 + (i % 4) * 0.035,
          phase: i * 1.15,
          centerX: (i % 2 === 0 ? -2.2 : 2.6),
          centerZ: -3.2 - (i % 3) * 1.5
        });
      }

      // Soft Drifting Volumetric Mountain Clouds
      const cloudTex = createRadialGlowTexture(
        'rgba(255, 255, 255, 0.58)',
        'rgba(226, 238, 245, 0.22)',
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
      for (let i = 0; i < 14; i++) {
        const sp = new THREE.Sprite(cloudMat);
        const baseX = (Math.random() - 0.5) * 40;
        const baseY = 4.6 + Math.random() * 4.0;
        const baseZ = -4 - Math.random() * 16;
        sp.position.set(baseX, baseY, baseZ);
        sp.scale.set(9.5 + Math.random() * 8.5, 3.2 + Math.random() * 2.4, 1);
        cloudGroup.add(sp);
        clouds.push({ sprite: sp, speed: 0.14 + Math.random() * 0.18 });
      }
      scene.add(cloudGroup);

      // Southern Hemisphere Sky Starfield
      const starCount = 340;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 76;
        starPos[i * 3 + 1] = 4.5 + Math.random() * 26;
        starPos[i * 3 + 2] = -10 - Math.random() * 34;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 0.15,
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

        // Smooth cinematic atmosphere & physical sky dome transitions
        clearColor.lerp(preset.clear, 0.045);
        renderer.setClearColor(clearColor, 1);
        skyUniforms.topColor.value.lerp(preset.skyTop, 0.045);
        skyUniforms.horizonColor.value.lerp(preset.skyHorizon, 0.045);
        skyUniforms.sunColor.value.lerp(preset.sunColor, 0.045);
        scene.fog.color.lerp(preset.fog, 0.045);
        hemiLight.color.lerp(preset.hemiSky, 0.045);
        hemiLight.groundColor.lerp(preset.hemiGround, 0.045);
        hemiLight.intensity += (preset.hemiInt - hemiLight.intensity) * 0.045;
        sunLight.color.lerp(preset.sunColor, 0.045);
        sunLight.intensity += (preset.sunInt - sunLight.intensity) * 0.045;
        sunLight.position.lerp(preset.sunPos, 0.04);
        skyUniforms.sunDir.value.copy(sunLight.position).normalize();
        targetSunSpritePos.copy(sunLight.position).multiplyScalar(1.48);
        sunSprite.position.lerp(targetSunSpritePos, 0.04);
        sunSpriteMat.color.lerp(preset.sunColor, 0.045);
        rimLight.color.lerp(preset.rimColor, 0.045);
        rimLight.intensity += (preset.rimInt - rimLight.intensity) * 0.045;
        riverMat.color.lerp(preset.waterColor, 0.045);
        cloudMat.opacity += (preset.cloudOpacity - cloudMat.opacity) * 0.045;
        starMat.opacity += (preset.starOpacity - starMat.opacity) * 0.045;

        // Only the river water ripples flow downstream (mountains stay rock-solid!)
        riverBumpTex.offset.x = (elapsed * 0.022) % 1;
        riverBumpTex.offset.y = (elapsed * 0.008) % 1;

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

        // Twin Volumetric Waterfall Cascade & Rising Canyon Mist
        const wfArr = wfGeo.attributes.position.array;
        for (let i = 0; i < wfCount; i++) {
          const isSideStream = wfStream[i] === 1;
          const speed = isSideStream ? 0.42 : 0.52;
          const t = (wfPhase[i] + elapsed * speed) % 1;
          const isMist = t > 0.76;
          const fallT = Math.min(t / 0.76, 1);
          const streamOffsetX = isSideStream ? 1.45 : 0;
          const x =
            wfOriginX +
            streamOffsetX +
            wfSpread[i] * (isMist ? 2.3 : 0.52 + fallT * 0.45);
          const topY = isSideStream ? wfTopY - 0.55 : wfTopY;
          const fallY = topY - (topY - wfBottomY) * Math.pow(fallT, 1.72);
          const y = isMist ? wfBottomY + 0.16 + ((t - 0.76) / 0.24) * 1.35 : fallY;
          const z = wfOriginZ + fallT * 1.98 + (isMist ? Math.sin(i + elapsed * 2.4) * 0.72 : 0);
          wfArr[i * 3] = x;
          wfArr[i * 3 + 1] = y;
          wfArr[i * 3 + 2] = z;
        }
        wfGeo.attributes.position.needsUpdate = true;

        // Pulse waterfall plunge pool aerated foam & animate continuous waterfall ribbon + god rays + fireflies
        wfSheetUniforms.uTime.value = elapsed;
        rayMat.color.lerp(preset.sunColor, 0.045);
        const targetRayOp = lightingModeRef.current === 'night' ? 0.16 : 0.42;
        rayMat.opacity += (targetRayOp - rayMat.opacity) * 0.045;
        godRays.forEach((r, idx) => {
          r.rotation.z = (lightingModeRef.current === 'dawn' ? 0.34 : -0.36) + Math.sin(elapsed * 0.35 + idx) * 0.03;
        });

        const targetFfOp = lightingModeRef.current === 'dawn' ? 0.12 : 0.72;
        ffMat.opacity += (targetFfOp - ffMat.opacity) * 0.04;
        const ffArr = ffGeo.attributes.position.array;
        for (let i = 0; i < fireflyCount; i++) {
          const bx = ffSeeds[i * 3];
          const by = ffSeeds[i * 3 + 1];
          const bz = ffSeeds[i * 3 + 2];
          ffArr[i * 3] = bx + Math.sin(elapsed * 0.65 + i) * 0.9;
          ffArr[i * 3 + 1] = by + Math.sin(elapsed * 1.15 + i * 1.7) * 0.45;
          ffArr[i * 3 + 2] = bz + Math.cos(elapsed * 0.55 + i) * 0.75;
        }
        ffGeo.attributes.position.needsUpdate = true;

        const foamPulse = 1 + Math.sin(elapsed * 3.1) * 0.08;
        foamPool.scale.set(foamPulse, 1, foamPulse * 0.85);
        foamMat.opacity = 0.52 + Math.sin(elapsed * 2.4) * 0.1;

        // Soaring canyon birds gliding gently
        birds.forEach((b) => {
          const ang = elapsed * b.speed + b.phase;
          const bx = b.centerX + Math.cos(ang) * b.radius;
          const bz = b.centerZ + Math.sin(ang) * (b.radius * 0.65);
          const by = b.height + Math.sin(elapsed * 1.6 + b.phase) * 0.25;
          b.mesh.position.set(bx, by, bz);
          b.mesh.rotation.y = -ang;
          b.mesh.scale.y = 0.65 + Math.sin(elapsed * 6.2 + b.phase) * 0.45;
        });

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
