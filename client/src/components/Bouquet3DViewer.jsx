import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Deterministic pseudo-random generator so each bouquet looks organic yet consistent
function createSeededRandom(seedInput) {
  let hash = 2166136261;
  const str = String(seedInput || 'phoolvatika');
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash += 0x6d2b79f5;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Create a cupped, sculpted petal geometry anchored at its base (y = 0)
function createCurvedPetalGeometry(width, height, cupDepth = 0.09, curlTip = 0.06) {
  const geo = new THREE.PlaneGeometry(width, height, 6, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const yRaw = pos.getY(i) + height * 0.5; // shift base to 0..height
    const v = THREE.MathUtils.clamp(yRaw / height, 0, 1);
    const u = x / (width * 0.5 || 1);

    // Taper width near base and round tip
    const widthProfile = Math.sin(v * Math.PI * 0.85 + 0.12);
    const xShaped = x * (0.35 + 0.75 * widthProfile);

    // Cup outward around center and curl tip gracefully back
    const cup = (1 - u * u) * Math.sin(v * Math.PI) * cupDepth;
    const tipCurl = v > 0.68 ? Math.pow((v - 0.68) / 0.32, 2) * curlTip : 0;

    pos.setXYZ(i, xShaped, yRaw, cup - tipCurl);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLeafGeometry(length = 0.32, width = 0.14, roundness = 0.5) {
  const geo = new THREE.PlaneGeometry(width, length, 5, 7);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const yRaw = pos.getY(i) + length * 0.5;
    const v = THREE.MathUtils.clamp(yRaw / length, 0, 1);
    const profile =
      roundness > 0.7
        ? Math.sin(Math.pow(v, 0.72) * Math.PI) // rounded eucalyptus
        : Math.sin(v * Math.PI) * (1 - v * 0.25); // pointed ruscus
    const arch = Math.sin(v * Math.PI) * 0.035 - v * v * 0.04;
    const midrib = Math.abs(x / (width * 0.5 || 1)) * 0.014;
    pos.setXYZ(i, x * profile * 1.15, yRaw, arch + midrib);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildBouquetRecipe(item) {
  const slug = item?.slug || '';
  const text = `${item?.name || ''} ${item?.stems_info || ''}`.toLowerCase();

  const recipes = {
    'crimson-velvet-roses': {
      vessel: 'wrap',
      wrapColor: '#c89f72',
      wrapInner: '#e7d2b5',
      ribbonColor: '#8d0e24',
      foliageType: 'eucalyptus',
      blooms: [
        { type: 'rose', count: 14, color: '#b0102a', scale: 1.04 },
        { type: 'babys_breath', count: 5, color: '#fffdf9', scale: 0.72 },
      ],
    },
    'orchid-blush-vase': {
      vessel: 'vase',
      wrapColor: '#d9f2f7',
      wrapInner: '#ffffff',
      ribbonColor: '#e85d88',
      foliageType: 'ruscus',
      blooms: [
        { type: 'rose', count: 8, color: '#f37696', scale: 0.96 },
        { type: 'orchid', count: 6, color: '#e4588a', lip: '#ffd166', scale: 1.05 },
      ],
    },
    'pastel-peony-dream': {
      vessel: 'wrap',
      wrapColor: '#90b39d',
      wrapInner: '#eef4ef',
      ribbonColor: '#e7c6ce',
      foliageType: 'eucalyptus',
      blooms: [
        { type: 'peony', count: 6, color: '#f8b4c4', scale: 1.15 },
        { type: 'rose', count: 7, color: '#fcf8f2', scale: 0.92 },
      ],
    },
    'sunflower-joy-bundle': {
      vessel: 'wrap',
      wrapColor: '#dfcfb2',
      wrapInner: '#f7f1e3',
      ribbonColor: '#e09f1f',
      foliageType: 'ruscus',
      blooms: [
        { type: 'sunflower', count: 5, color: '#ffb703', scale: 1.12 },
        { type: 'rose', count: 6, color: '#ffd166', scale: 0.9 },
      ],
    },
    'blush-pink-rose-bouquet': {
      vessel: 'wrap',
      wrapColor: '#f6cad7',
      wrapInner: '#fff4f7',
      ribbonColor: '#d94873',
      foliageType: 'eucalyptus',
      blooms: [
        { type: 'rose', count: 14, color: '#f484a3', scale: 1.02 },
        { type: 'babys_breath', count: 4, color: '#fffcfd', scale: 0.7 },
      ],
    },
    'pure-white-rose-bouquet': {
      vessel: 'wrap',
      wrapColor: '#ece7dd',
      wrapInner: '#ffffff',
      ribbonColor: '#c9a252',
      foliageType: 'ruscus',
      blooms: [
        { type: 'rose', count: 14, color: '#fcfaf5', scale: 1.02 },
        { type: 'babys_breath', count: 4, color: '#ffffff', scale: 0.72 },
      ],
    },
    'royal-purple-orchid-bouquet': {
      vessel: 'wrap',
      wrapColor: '#3c254d',
      wrapInner: '#dfd1ec',
      ribbonColor: '#a855f7',
      foliageType: 'eucalyptus',
      blooms: [
        { type: 'orchid', count: 12, color: '#7e22ce', lip: '#f472b6', scale: 1.08 },
        { type: 'rose', count: 4, color: '#d8b4fe', scale: 0.85 },
      ],
    },
    'cloud-babys-breath-bouquet': {
      vessel: 'wrap',
      wrapColor: '#8ecae6',
      wrapInner: '#edf8fd',
      ribbonColor: '#ffffff',
      foliageType: 'eucalyptus',
      blooms: [
        { type: 'babys_breath', count: 18, color: '#ffffff', scale: 1.1 },
        { type: 'rose', count: 3, color: '#faf9f5', scale: 0.78 },
      ],
    },
    'midnight-romance-36': {
      vessel: 'box',
      wrapColor: '#141923',
      wrapInner: '#232b38',
      ribbonColor: '#d4af37',
      foliageType: 'ruscus',
      blooms: [{ type: 'rose', count: 24, color: '#a30d27', scale: 0.9 }],
    },
    'ivory-bridal-posie': {
      vessel: 'wrap',
      wrapColor: '#f5efe3',
      wrapInner: '#fffdf9',
      ribbonColor: '#d4af37',
      foliageType: 'ruscus',
      blooms: [
        { type: 'rose', count: 10, color: '#fdfbf4', scale: 0.98 },
        { type: 'carnation', count: 6, color: '#fae9e4', scale: 0.95 },
      ],
    },
    'celebration-sunshine-combo': {
      vessel: 'combo',
      wrapColor: '#e4d4b7',
      wrapInner: '#fbf8f0',
      ribbonColor: '#f59e0b',
      foliageType: 'ruscus',
      blooms: [
        { type: 'sunflower', count: 4, color: '#ffb703', scale: 1.05 },
        { type: 'rose', count: 5, color: '#ffd166', scale: 0.88 },
      ],
    },
    'fragrant-mogra-floral-bouquet': {
      vessel: 'wrap',
      wrapColor: '#d4b68c',
      wrapInner: '#f8f2e6',
      ribbonColor: '#e09f3e',
      foliageType: 'ruscus',
      blooms: [
        { type: 'mogra', count: 10, color: '#fffef9', scale: 1.08 },
        { type: 'rose', count: 6, color: '#faf6ec', scale: 0.92 },
      ],
    },
  };

  if (recipes[slug]) return recipes[slug];

  // Fallback parser for dynamically added/custom studio bouquets
  const vessel = text.includes('vase')
    ? 'vase'
    : text.includes('box')
      ? 'box'
      : text.includes('cake')
        ? 'combo'
        : 'wrap';

  const primaryType = text.includes('sunflower')
    ? 'sunflower'
    : text.includes('orchid')
      ? 'orchid'
      : text.includes('peony')
        ? 'peony'
        : text.includes('mogra')
          ? 'mogra'
          : text.includes("baby's breath") || text.includes('babys breath')
            ? 'babys_breath'
            : 'rose';

  const primaryColor = text.includes('pink')
    ? '#f484a3'
    : text.includes('white') || text.includes('ivory')
      ? '#fcfaf4'
      : text.includes('yellow') || text.includes('sunflower')
        ? '#ffb703'
        : text.includes('purple')
          ? '#8b5cf6'
          : '#b0102a';

  return {
    vessel,
    wrapColor: text.includes('pink') ? '#f6cad7' : '#d2b48c',
    wrapInner: '#faf5ec',
    ribbonColor: '#b91c1c',
    foliageType: 'eucalyptus',
    blooms: [
      { type: primaryType, count: 10, color: primaryColor, scale: 1.02 },
      { type: 'rose', count: 5, color: '#faf6ef', scale: 0.9 },
    ],
  };
}

function build3DBouquetGroup(recipe, seedKey) {
  const rand = createSeededRandom(seedKey);
  const root = new THREE.Group();

  // Shared materials
  const stemMat = new THREE.MeshStandardMaterial({
    color: '#2d5a36',
    roughness: 0.72,
    metalness: 0.04,
  });
  const calyxMat = new THREE.MeshStandardMaterial({
    color: '#35683d',
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const foliageColor = recipe.foliageType === 'eucalyptus' ? '#5c8a77' : '#32663f';
  const foliageMat = new THREE.MeshPhysicalMaterial({
    color: foliageColor,
    roughness: 0.56,
    sheen: 0.3,
    sheenColor: new THREE.Color('#a7d1be'),
    side: THREE.DoubleSide,
  });

  // Shared sculpted geometries
  const rosePetalGeo = createCurvedPetalGeometry(0.18, 0.24, 0.075, 0.048);
  const innerRosePetalGeo = createCurvedPetalGeometry(0.13, 0.19, 0.065, 0.018);
  const peonyPetalGeo = createCurvedPetalGeometry(0.22, 0.27, 0.11, 0.032);
  const orchidPetalGeo = createCurvedPetalGeometry(0.17, 0.24, 0.035, 0.025);
  const sunflowerPetalGeo = createCurvedPetalGeometry(0.085, 0.28, 0.015, 0.045);
  const carnationPetalGeo = createCurvedPetalGeometry(0.15, 0.19, 0.07, 0.065);
  const mograPetalGeo = createCurvedPetalGeometry(0.065, 0.15, 0.025, 0.035);
  const sepalGeo = createCurvedPetalGeometry(0.06, 0.12, 0.02, 0.02);
  const eucaLeafGeo = createLeafGeometry(0.24, 0.19, 0.85);
  const ruscusLeafGeo = createLeafGeometry(0.32, 0.14, 0.35);

  const matCache = new Map();
  const getPetalMaterial = (hex, sheenStrength = 0.55) => {
    const key = `${hex}_${sheenStrength}`;
    if (matCache.has(key)) return matCache.get(key);
    const mat = new THREE.MeshPhysicalMaterial({
      color: hex,
      roughness: 0.44,
      metalness: 0.02,
      sheen: sheenStrength,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.45),
      side: THREE.DoubleSide,
    });
    matCache.set(key, mat);
    return mat;
  };

  function createCalyx() {
    const g = new THREE.Group();
    const baseCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.022, 0.09, 10),
      calyxMat
    );
    baseCone.position.y = -0.045;
    g.add(baseCone);
    for (let i = 0; i < 5; i += 1) {
      const sepal = new THREE.Mesh(sepalGeo, calyxMat);
      const ang = (i / 5) * Math.PI * 2;
      sepal.rotation.y = ang;
      sepal.rotation.x = 1.05;
      sepal.position.set(Math.sin(ang) * 0.025, -0.02, Math.cos(ang) * 0.025);
      g.add(sepal);
    }
    return g;
  }

  function createRose(colorHex, scale = 1) {
    const g = new THREE.Group();
    const petalMat = getPetalMaterial(colorHex, 0.65);

    // Core tight bud sphere + spiral inner petals
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), petalMat);
    core.scale.set(0.9, 1.35, 0.9);
    core.position.y = 0.09;
    g.add(core);

    const innerCount = 4;
    for (let i = 0; i < innerCount; i += 1) {
      const p = new THREE.Mesh(innerRosePetalGeo, petalMat);
      const ang = i * 2.39996;
      const pivot = new THREE.Group();
      pivot.rotation.y = ang;
      p.position.z = 0.036;
      p.rotation.x = 0.24;
      pivot.add(p);
      g.add(pivot);
    }

    const midCount = 6;
    for (let i = 0; i < midCount; i += 1) {
      const p = new THREE.Mesh(rosePetalGeo, petalMat);
      const ang = (i / midCount) * Math.PI * 2 + 0.35;
      const pivot = new THREE.Group();
      pivot.rotation.y = ang;
      p.position.z = 0.058;
      p.rotation.x = 0.48 + (i % 2) * 0.08;
      pivot.add(p);
      g.add(pivot);
    }

    const outerCount = 8;
    for (let i = 0; i < outerCount; i += 1) {
      const p = new THREE.Mesh(rosePetalGeo, petalMat);
      const ang = (i / outerCount) * Math.PI * 2 + 0.12;
      const pivot = new THREE.Group();
      pivot.rotation.y = ang;
      p.position.z = 0.082;
      p.rotation.x = 0.82 + (i % 2) * 0.12;
      p.scale.set(1.06, 0.98, 1);
      pivot.add(p);
      g.add(pivot);
    }

    g.add(createCalyx());
    g.scale.setScalar(scale);
    return g;
  }

  function createPeony(colorHex, scale = 1) {
    const g = new THREE.Group();
    const outerMat = getPetalMaterial(colorHex, 0.45);
    const innerColor = '#' + new THREE.Color(colorHex).lerp(new THREE.Color('#ff7aa2'), 0.22).getHexString();
    const innerMat = getPetalMaterial(innerColor, 0.55);

    const stamen = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#f8d96e', roughness: 0.7 })
    );
    stamen.position.y = 0.08;
    g.add(stamen);

    for (let i = 0; i < 20; i += 1) {
      const isOuter = i >= 10;
      const p = new THREE.Mesh(peonyPetalGeo, isOuter ? outerMat : innerMat);
      const pivot = new THREE.Group();
      pivot.rotation.y = i * 2.39996;
      const ringRadius = isOuter ? 0.075 : 0.038;
      p.position.z = ringRadius;
      p.rotation.x = isOuter ? 0.72 + (i % 3) * 0.12 : 0.34 + (i % 2) * 0.1;
      p.scale.setScalar(isOuter ? 1.05 : 0.84);
      pivot.add(p);
      g.add(pivot);
    }

    g.add(createCalyx());
    g.scale.setScalar(scale);
    return g;
  }

  function createOrchid(colorHex, lipHex = '#f59e0b', scale = 1) {
    const g = new THREE.Group();
    const petalMat = getPetalMaterial(colorHex, 0.4);
    const lipMat = getPetalMaterial(lipHex, 0.25);

    // 3 outer sepals
    for (let i = 0; i < 3; i += 1) {
      const s = new THREE.Mesh(orchidPetalGeo, petalMat);
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 3) * Math.PI * 2;
      s.scale.set(0.68, 1.08, 1);
      s.rotation.x = 1.18;
      s.position.z = 0.015;
      pivot.add(s);
      g.add(pivot);
    }

    // 2 wide lateral butterfly wings
    [-1, 1].forEach((dir) => {
      const wing = new THREE.Mesh(peonyPetalGeo, petalMat);
      const pivot = new THREE.Group();
      pivot.rotation.y = dir * 1.18 + Math.PI;
      wing.scale.set(1.08, 0.88, 1);
      wing.rotation.x = 1.25;
      wing.position.z = 0.02;
      pivot.add(wing);
      g.add(pivot);
    });

    // Center sculpted lip + golden throat
    const lip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.11, 8), lipMat);
    lip.rotation.x = Math.PI * 0.45;
    lip.position.set(0, 0.04, 0.04);
    g.add(lip);

    // Slight forward tilt like a real orchid moth blossom
    const wrapper = new THREE.Group();
    g.rotation.x = -0.35;
    wrapper.add(g);
    wrapper.scale.setScalar(scale * 0.95);
    return wrapper;
  }

  function createSunflower(petalHex = '#ffb703', scale = 1) {
    const g = new THREE.Group();
    const petalMat = getPetalMaterial(petalHex, 0.25);
    const diskMat = new THREE.MeshStandardMaterial({ color: '#3b2010', roughness: 0.92 });
    const ringMat = new THREE.MeshStandardMaterial({ color: '#6b3e18', roughness: 0.85 });

    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.11, 0.065, 18), diskMat);
    disk.position.y = 0.025;
    g.add(disk);

    const pollenDome = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 8), ringMat);
    pollenDome.scale.set(1, 0.35, 1);
    pollenDome.position.y = 0.055;
    g.add(pollenDome);

    for (let ring = 0; ring < 2; ring += 1) {
      const count = 16;
      for (let i = 0; i < count; i += 1) {
        const p = new THREE.Mesh(sunflowerPetalGeo, petalMat);
        const pivot = new THREE.Group();
        pivot.rotation.y = (i / count) * Math.PI * 2 + ring * 0.19;
        p.position.z = 0.115 + ring * 0.015;
        p.position.y = 0.02 - ring * 0.01;
        p.rotation.x = 1.28 + ring * 0.16;
        pivot.add(p);
        g.add(pivot);
      }
    }

    g.add(createCalyx());
    g.scale.setScalar(scale);
    return g;
  }

  function createCarnation(colorHex = '#fae9e4', scale = 1) {
    const g = new THREE.Group();
    const petalMat = getPetalMaterial(colorHex, 0.5);
    for (let i = 0; i < 22; i += 1) {
      const p = new THREE.Mesh(carnationPetalGeo, petalMat);
      const pivot = new THREE.Group();
      pivot.rotation.y = i * 2.39996;
      const tier = i < 8 ? 0 : i < 15 ? 1 : 2;
      p.position.z = 0.02 + tier * 0.028;
      p.rotation.x = 0.25 + tier * 0.28;
      p.rotation.z = ((i % 3) - 1) * 0.18;
      pivot.add(p);
      g.add(pivot);
    }
    g.add(createCalyx());
    g.scale.setScalar(scale);
    return g;
  }

  function createBabysBreath(colorHex = '#ffffff', scale = 1) {
    const g = new THREE.Group();
    const floretMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.35,
      emissive: '#ffffff',
      emissiveIntensity: 0.06,
    });
    const floretGeo = new THREE.SphereGeometry(0.026, 7, 7);
    const branchGeo = new THREE.CylinderGeometry(0.004, 0.005, 0.16, 5);

    for (let i = 0; i < 15; i += 1) {
      const phi = Math.acos(1 - ((i + 0.5) / 15) * 1.15);
      const theta = i * 2.39996 + rand() * 0.35;
      const radius = 0.08 + rand() * 0.11;
      const px = Math.sin(phi) * Math.cos(theta) * radius;
      const py = Math.cos(phi) * radius * 0.75 + 0.07;
      const pz = Math.sin(phi) * Math.sin(theta) * radius;

      const floret = new THREE.Mesh(floretGeo, floretMat);
      floret.position.set(px, py, pz);
      g.add(floret);

      if (i % 3 === 0) {
        const twig = new THREE.Mesh(branchGeo, stemMat);
        twig.position.set(px * 0.5, py * 0.5, pz * 0.5);
        twig.lookAt(px, py, pz);
        twig.rotateX(Math.PI * 0.5);
        g.add(twig);
      }
    }
    g.scale.setScalar(scale);
    return g;
  }

  function createMograCluster(colorHex = '#fffef8', scale = 1) {
    const g = new THREE.Group();
    const petalMat = getPetalMaterial(colorHex, 0.35);
    const centerMat = new THREE.MeshStandardMaterial({ color: '#f5e29e', roughness: 0.6 });

    // Star-shaped fragrant jasmine blossom + 2 plump ivory buds
    const starFlower = new THREE.Group();
    for (let i = 0; i < 7; i += 1) {
      const p = new THREE.Mesh(mograPetalGeo, petalMat);
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 7) * Math.PI * 2;
      p.rotation.x = 1.25;
      p.position.z = 0.015;
      pivot.add(p);
      starFlower.add(pivot);
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 7, 7), centerMat);
    dot.position.y = 0.025;
    starFlower.add(dot);
    starFlower.position.y = 0.04;
    g.add(starFlower);

    // 2 classic teardrop mogra buds next to the open blossom
    for (let b = 0; b < 2; b += 1) {
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.042, 9, 9), petalMat);
      bud.scale.set(0.75, 1.45, 0.75);
      bud.position.set(b === 0 ? -0.11 : 0.1, -0.02, b === 0 ? 0.06 : -0.05);
      bud.rotation.z = b === 0 ? 0.3 : -0.32;
      g.add(bud);
    }

    g.add(createCalyx());
    g.scale.setScalar(scale);
    return g;
  }

  function buildBloom(spec) {
    switch (spec.type) {
      case 'peony':
        return createPeony(spec.color, spec.scale);
      case 'orchid':
        return createOrchid(spec.color, spec.lip || '#ffd166', spec.scale);
      case 'sunflower':
        return createSunflower(spec.color, spec.scale);
      case 'carnation':
        return createCarnation(spec.color, spec.scale);
      case 'babys_breath':
        return createBabysBreath(spec.color, spec.scale);
      case 'mogra':
        return createMograCluster(spec.color, spec.scale);
      case 'rose':
      default:
        return createRose(spec.color, spec.scale);
    }
  }

  // Expand all individual stems to place cleanly around the floral dome
  const bloomQueue = [];
  recipe.blooms.forEach((b) => {
    for (let i = 0; i < b.count; i += 1) {
      bloomQueue.push({
        type: b.type,
        color: b.color,
        lip: b.lip,
        scale: (b.scale || 1) * (0.9 + rand() * 0.18),
      });
    }
  });

  // Interleave bloom types nicely so focal & filler flowers distribute naturally
  const interleaved = [];
  const buckets = recipe.blooms.map((b) =>
    bloomQueue.filter((q) => q.type === b.type && q.color === b.color)
  );
  let remaining = true;
  while (remaining) {
    remaining = false;
    buckets.forEach((arr) => {
      if (arr.length > 0) {
        interleaved.push(arr.shift());
        remaining = true;
      }
    });
  }

  const totalBlooms = interleaved.length;
  const isBox = recipe.vessel === 'box';
  const isVase = recipe.vessel === 'vase';
  const isCombo = recipe.vessel === 'combo';

  // Position floral bouquet group (offset gently left if Cake Combo)
  const bouquetCluster = new THREE.Group();
  if (isCombo) {
    bouquetCluster.position.x = -0.36;
  }
  root.add(bouquetCluster);

  const domeCenterY = isBox ? 0.68 : isVase ? 0.85 : 0.72;
  const stemAnchorY = isBox ? 0.08 : isVase ? -0.82 : -0.78;
  const domeSpread = isBox ? 0.56 : 0.64;

  interleaved.forEach((spec, idx) => {
    const norm = (idx + 0.5) / totalBlooms;
    let bx;
    let by;
    let bz;

    if (isBox) {
      // Plush square-pavilion / pillowed dome atop the keepsake box
      const phi = Math.acos(1 - norm * 0.72);
      const theta = idx * 2.39996;
      const r = Math.sqrt(norm) * domeSpread;
      bx = Math.cos(theta) * r;
      bz = Math.sin(theta) * r;
      by = domeCenterY + Math.cos(phi) * 0.24 - r * 0.14;
    } else {
      // Classic hand-tied florist hemisphere
      const phi = Math.acos(1 - norm * 0.84);
      const theta = idx * 2.39996 + (rand() - 0.5) * 0.14;
      const radius = domeSpread * (0.85 + rand() * 0.16);
      bx = Math.sin(phi) * Math.cos(theta) * radius;
      by = domeCenterY + Math.cos(phi) * (radius * 0.82);
      bz = Math.sin(phi) * Math.sin(theta) * radius;
    }

    const bloom = buildBloom(spec);
    bloom.position.set(bx, by, bz);

    // Orient flower head outward from bouquet waist / core
    const lookTarget = new THREE.Vector3(bx * 1.9, by + 0.48, bz * 1.9);
    bloom.lookAt(lookTarget);
    bloom.rotateX(Math.PI * 0.5);
    bouquetCluster.add(bloom);

    // Add real 3D green stem from bloom down through the waist/vessel
    const startVec = new THREE.Vector3(bx * 0.92, by - 0.03, bz * 0.92);
    const endVec = isBox
      ? new THREE.Vector3(bx * 0.45, stemAnchorY + 0.12, bz * 0.45)
      : new THREE.Vector3(
          (rand() - 0.5) * 0.14 - bx * 0.12,
          stemAnchorY,
          (rand() - 0.5) * 0.14 - bz * 0.12
        );
    const stemLen = startVec.distanceTo(endVec);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.018, stemLen, 6),
      stemMat
    );
    stem.position.copy(startVec).lerp(endVec, 0.5);
    stem.lookAt(endVec);
    stem.rotateX(Math.PI * 0.5);
    bouquetCluster.add(stem);
  });

  // Ring of 3D Eucalyptus / Ruscus foliage sprays framing the collar & dome
  const leafGeo = recipe.foliageType === 'eucalyptus' ? eucaLeafGeo : ruscusLeafGeo;
  const sprayCount = 12;
  for (let s = 0; s < sprayCount; s += 1) {
    const ang = (s / sprayCount) * Math.PI * 2 + rand() * 0.18;
    const sprayGroup = new THREE.Group();
    const rOut = isBox ? 0.52 : 0.46;
    const yBase = isBox ? 0.48 : 0.46;
    sprayGroup.position.set(Math.cos(ang) * rOut, yBase, Math.sin(ang) * rOut);
    sprayGroup.lookAt(Math.cos(ang) * 1.8, yBase + 0.35, Math.sin(ang) * 1.8);
    sprayGroup.rotateX(0.45);

    const leafPairs = recipe.foliageType === 'eucalyptus' ? 5 : 4;
    for (let k = 0; k < leafPairs; k += 1) {
      const leaf = new THREE.Mesh(leafGeo, foliageMat);
      leaf.position.set(
        (k % 2 === 0 ? -1 : 1) * 0.045,
        0.06 + k * 0.085,
        (rand() - 0.5) * 0.04
      );
      leaf.rotation.z = (k % 2 === 0 ? 1 : -1) * 0.65;
      leaf.rotation.x = 0.35;
      sprayGroup.add(leaf);
    }
    bouquetCluster.add(sprayGroup);
  }

  // Presentation vessel (Paper Wrap, Clear Glass Vase, Keepsake Box, or Bento Cake Combo)
  if (recipe.vessel === 'vase') {
    // Crystal clear glass vase with water column & rim
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#e6f7fb',
      roughness: 0.07,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      transmission: 0.55,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const vaseBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.36, 1.15, 28, 1, true),
      glassMat
    );
    vaseBody.position.y = -0.35;
    bouquetCluster.add(vaseBody);

    const vaseRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.022, 10, 32),
      glassMat
    );
    vaseRim.rotation.x = Math.PI * 0.5;
    vaseRim.position.y = 0.225;
    bouquetCluster.add(vaseRim);

    const vaseBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.07, 28),
      glassMat
    );
    vaseBase.position.y = -0.9;
    bouquetCluster.add(vaseBase);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: '#bfe8f2',
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      depthWrite: false,
    });
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.34, 0.72, 24),
      waterMat
    );
    water.position.y = -0.52;
    bouquetCluster.add(water);
  } else if (recipe.vessel === 'box') {
    // Luxury square keepsake floral gift box with gold trim + satin ribbon
    const boxMat = new THREE.MeshStandardMaterial({
      color: recipe.wrapColor,
      roughness: 0.55,
      metalness: 0.1,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: recipe.ribbonColor,
      roughness: 0.28,
      metalness: 0.68,
    });

    const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 1.18), boxMat);
    box.position.y = 0.04;
    bouquetCluster.add(box);

    // Box upper lip trim + embossed gold belt
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 1.24), boxMat);
    rim.position.y = 0.45;
    bouquetCluster.add(rim);

    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.035, 1.25), goldMat);
    goldBand.position.y = 0.39;
    bouquetCluster.add(goldBand);

    // Satin ribbon cross straps + front bow
    const ribbonH = new THREE.Mesh(new THREE.BoxGeometry(1.21, 0.085, 1.21), goldMat);
    ribbonH.position.y = 0.06;
    bouquetCluster.add(ribbonH);
  } else {
    // Layered Korean / Kraft architectural paper wrap cone + ruffled collar + satin ribbon bow
    const outerWrapMat = new THREE.MeshPhysicalMaterial({
      color: recipe.wrapColor,
      roughness: 0.78,
      sheen: 0.22,
      side: THREE.DoubleSide,
    });
    const innerWrapMat = new THREE.MeshPhysicalMaterial({
      color: recipe.wrapInner,
      roughness: 0.8,
      sheen: 0.2,
      side: THREE.DoubleSide,
    });

    // Stepped Korean back fans (3 architectural paper sheets behind & sides)
    [-0.48, 0, 0.48].forEach((ang, idx) => {
      const sheet = new THREE.Mesh(
        new THREE.ConeGeometry(0.56, 1.28, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9),
        idx === 1 ? outerWrapMat : innerWrapMat
      );
      sheet.rotation.x = Math.PI;
      sheet.rotation.y = ang + Math.PI;
      sheet.position.y = 0.05 + (idx === 1 ? 0.14 : 0.04);
      bouquetCluster.add(sheet);
    });

    // Main front tapered wrap cone
    const mainCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.14, 1.18, 24, 1, true),
      outerWrapMat
    );
    mainCone.position.y = -0.05;
    bouquetCluster.add(mainCone);

    // Soft tissue paper collar cuff
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.56, 0.22, 24, 1, true),
      innerWrapMat
    );
    cuff.position.y = 0.42;
    bouquetCluster.add(cuff);

    // Sculpted 3D Satin Ribbon Collar + Two Puffy Loops + Hanging Tails
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: recipe.ribbonColor,
      roughness: 0.34,
      metalness: 0.12,
      sheen: 0.75,
      sheenColor: new THREE.Color('#ffffff'),
    });

    const collarBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.042, 10, 28),
      ribbonMat
    );
    collarBand.rotation.x = Math.PI * 0.5;
    collarBand.position.y = -0.44;
    bouquetCluster.add(collarBand);

    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, -0.44, 0.25);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), ribbonMat);
    bowGroup.add(knot);

    [-1, 1].forEach((dir) => {
      const loop = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.028, 8, 18),
        ribbonMat
      );
      loop.scale.set(1.25, 0.75, 0.6);
      loop.position.set(dir * 0.1, 0.02, 0);
      loop.rotation.z = dir * 0.25;
      bowGroup.add(loop);

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.014), ribbonMat);
      tail.position.set(dir * 0.06, -0.17, 0.02);
      tail.rotation.z = dir * 0.28;
      tail.rotation.x = -0.12;
      bowGroup.add(tail);
    });
    bouquetCluster.add(bowGroup);
  }

  // Birthday Bento Cake + Sparkler accessory for celebration-sunshine-combo
  if (isCombo) {
    const cakeGroup = new THREE.Group();
    cakeGroup.position.set(0.68, -0.52, 0.18);

    const boardMat = new THREE.MeshStandardMaterial({ color: '#f8efe0', roughness: 0.35 });
    const cakeMat = new THREE.MeshPhysicalMaterial({
      color: '#fff3d6',
      roughness: 0.58,
      sheen: 0.25,
    });
    const icingMat = new THREE.MeshPhysicalMaterial({
      color: '#fbbf24',
      roughness: 0.45,
      sheen: 0.3,
    });

    const board = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 24), boardMat);
    cakeGroup.add(board);

    const cakeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.28, 24), cakeMat);
    cakeBody.position.y = 0.155;
    cakeGroup.add(cakeBody);

    // Whipped cream piping crown around cake top
    for (let p = 0; p < 10; p += 1) {
      const a = (p / 10) * Math.PI * 2;
      const dollop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), icingMat);
      dollop.position.set(Math.cos(a) * 0.25, 0.31, Math.sin(a) * 0.25);
      cakeGroup.add(dollop);
    }

    // Mini flower topper + golden sparkler stick
    const sparklerStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.46, 8),
      new THREE.MeshStandardMaterial({ color: '#c0c0c0', metalness: 0.85, roughness: 0.25 })
    );
    sparklerStick.position.set(0, 0.48, 0);
    cakeGroup.add(sparklerStick);

    const sparkGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f59e0b',
        emissiveIntensity: 1.2,
      })
    );
    sparkGlow.position.set(0, 0.72, 0);
    cakeGroup.add(sparkGlow);

    root.add(cakeGroup);
    bouquetCluster.scale.setScalar(0.84);
  }

  // Center bouquet nicely in vertical viewbox
  root.position.y = -0.15;
  return root;
}

const DEFAULT_CAM_POS = { x: 0.25, y: 1.05, z: 3.45 };
const DEFAULT_TARGET = { x: 0, y: 0.25, z: 0 };

const Bouquet3DViewer = forwardRef(function Bouquet3DViewer(
  {
    item,
    autoRotate = true,
    lightingMode = 'studio',
    onUserInteract,
    onAngleChange,
  },
  ref
) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const lightsRef = useRef(null);
  const autoRotateRef = useRef(autoRotate);
  const interactCbRef = useRef(onUserInteract);
  const angleCbRef = useRef(onAngleChange);
  const [webglError, setWebglError] = useState(false);

  const itemSlug = item?.slug || '';
  const itemName = item?.name || '';
  const itemStems = item?.stems_info || '';

  useEffect(() => {
    autoRotateRef.current = Boolean(autoRotate);
    if (controlsRef.current) {
      controlsRef.current.autoRotate = Boolean(autoRotate);
    }
  }, [autoRotate]);

  useEffect(() => {
    interactCbRef.current = onUserInteract;
  }, [onUserInteract]);

  useEffect(() => {
    angleCbRef.current = onAngleChange;
  }, [onAngleChange]);

  useImperativeHandle(
    ref,
    () => ({
      zoomIn() {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
        const nextLen = Math.max(ctrl.minDistance, dir.length() * 0.84);
        dir.setLength(nextLen);
        cam.position.copy(ctrl.target).add(dir);
        ctrl.update();
      },
      zoomOut() {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
        const nextLen = Math.min(ctrl.maxDistance, dir.length() * 1.18);
        dir.setLength(nextLen);
        cam.position.copy(ctrl.target).add(dir);
        ctrl.update();
      },
      resetView() {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        cam.position.set(DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z);
        ctrl.target.set(DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z);
        ctrl.update();
      },
      setPreset(preset) {
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (!cam || !ctrl) return;
        const dist = cam.position.distanceTo(ctrl.target) || 3.6;
        if (preset === 'top') {
          cam.position.set(0.05, ctrl.target.y + dist * 0.96, 0.38);
        } else if (preset === 'side') {
          cam.position.set(dist, ctrl.target.y + 0.35, 0.05);
        } else {
          cam.position.set(DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z);
        }
        ctrl.update();
      },
    }),
    []
  );

  // Sync warm candlelit vs crisp daylight studio lights
  useEffect(() => {
    const lights = lightsRef.current;
    if (!lights) return;
    if (lightingMode === 'warm') {
      lights.keyLight.color.set('#ffd29d');
      lights.keyLight.intensity = 2.35;
      lights.rimLight.color.set('#fb7185');
      lights.rimLight.intensity = 1.45;
      lights.hemi.color.set('#ffe4c4');
    } else {
      lights.keyLight.color.set('#fffcf5');
      lights.keyLight.intensity = 2.25;
      lights.rimLight.color.set('#93c5fd');
      lights.rimLight.intensity = 1.15;
      lights.hemi.color.set('#f8fafc');
    }
  }, [lightingMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 500, container.clientHeight || 360);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 360;
    const initAspect = width / height;
    const initFov = initAspect < 1 ? Math.min(50, 40 / Math.max(initAspect, 0.78)) : 40;
    const camera = new THREE.PerspectiveCamera(initFov, initAspect, 0.1, 40);
    camera.position.set(DEFAULT_CAM_POS.x, DEFAULT_CAM_POS.y, DEFAULT_CAM_POS.z);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.target.set(DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z);
    controls.autoRotate = Boolean(autoRotateRef.current);
    controls.autoRotateSpeed = 1.85;
    controlsRef.current = controls;

    const handleControlStart = () => {
      interactCbRef.current?.();
    };
    controls.addEventListener('start', handleControlStart);

    // Three-point studio lighting so side/back petals remain richly illuminated at every 360° angle
    const hemi = new THREE.HemisphereLight('#f8fafc', '#1e293b', 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffcf5', 2.25);
    keyLight.position.set(3.2, 4.5, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#fce7f3', 1.0);
    fillLight.position.set(-3.6, 2.1, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 1.15);
    rimLight.position.set(-0.5, 3.0, -4.0);
    scene.add(rimLight);

    lightsRef.current = { hemi, keyLight, fillLight, rimLight };

    // Subtle glowing studio turntable disc underneath the bouquet
    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.02, 0.04, 48),
      new THREE.MeshStandardMaterial({
        color: '#0f2942',
        roughness: 0.4,
        metalness: 0.35,
      })
    );
    stageDisc.position.y = -1.04;
    scene.add(stageDisc);

    const stageRing = new THREE.Mesh(
      new THREE.RingGeometry(0.96, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: '#fbbf24',
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    stageRing.rotation.x = -Math.PI * 0.5;
    stageRing.position.y = -1.018;
    scene.add(stageRing);

    // Build volumetric 3D bouquet for this item
    const recipe = buildBouquetRecipe({ slug: itemSlug, name: itemName, stems_info: itemStems });
    const bouquetGroup = build3DBouquetGroup(recipe, `${itemSlug}_${itemName}`);
    scene.add(bouquetGroup);

    // Responsive resizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(100, entry.contentRect.height);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? Math.min(50, 40 / Math.max(aspect, 0.78)) : 40;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let frameCounter = 0;
    const spherical = new THREE.Spherical();
    const offsetVec = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();

      // Slight organic breathing motion on foliage/bouquet
      const t = performance.now() * 0.0012;
      bouquetGroup.position.y = -0.15 + Math.sin(t) * 0.018;

      renderer.render(scene, camera);

      frameCounter += 1;
      if (angleCbRef.current && frameCounter % 4 === 0) {
        offsetVec.copy(camera.position).sub(controls.target);
        spherical.setFromVector3(offsetVec);
        const azimuthDeg = Math.round(((THREE.MathUtils.radToDeg(spherical.theta) % 360) + 360) % 360);
        const elevationDeg = Math.round(90 - THREE.MathUtils.radToDeg(spherical.phi));
        angleCbRef.current({ x: elevationDeg, y: azimuthDeg });
      }
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      cameraRef.current = null;
      controlsRef.current = null;
      lightsRef.current = null;
    };
  }, [itemSlug, itemName, itemStems]);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-pink-100">
        <p className="text-sm font-semibold mb-2">Interactive 3D canvas unavailable on this device</p>
        <img
          src={item?.image}
          alt={item?.name}
          className="w-44 h-44 rounded-2xl object-cover border border-white/25 shadow-xl"
        />
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full touch-none" />;
});

export default Bouquet3DViewer;
