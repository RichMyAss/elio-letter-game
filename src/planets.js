// Little painted planets that pop up above a planet word.

import * as THREE from 'three/webgpu';

const W = 512;
const H = 256;

function paint(kind, tint) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const base = new THREE.Color(tint);
  const shade = (amount) => '#' + base.clone().offsetHSL((Math.random() - 0.5) * 0.04, 0, amount).getHexString();

  g.fillStyle = tint;
  g.fillRect(0, 0, W, H);

  if (kind === 'bands') {
    for (let y = 0; y < H; ) {
      const h = 6 + Math.random() * 26;
      g.fillStyle = shade((Math.random() - 0.5) * 0.3);
      g.fillRect(0, y, W, h);
      y += h;
    }
    g.fillStyle = shade(-0.2);
    g.beginPath();
    g.ellipse(W * 0.3, H * 0.62, 40, 18, 0, 0, 7);
    g.fill();
  } else if (kind === 'rock') {
    for (let i = 0; i < 70; i++) {
      const r = 4 + Math.random() ** 2 * 26;
      g.fillStyle = shade(-0.05 - Math.random() * 0.18);
      g.globalAlpha = 0.7;
      g.beginPath();
      g.arc(Math.random() * W, Math.random() * H, r, 0, 7);
      g.fill();
    }
  } else if (kind === 'earth') {
    g.fillStyle = '#1b62d8';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#3fbf5a';
    for (let n = 0; n < 9; n++) {
      const cx = Math.random() * W;
      const cy = H * (0.25 + Math.random() * 0.5);
      for (let i = 0; i < 14; i++) {
        g.beginPath();
        g.arc(cx + (Math.random() - 0.5) * 90, cy + (Math.random() - 0.5) * 60, 8 + Math.random() * 20, 0, 7);
        g.fill();
      }
    }
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, 16);
    g.fillRect(0, H - 18, W, 18);
    g.globalAlpha = 0.6;
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.ellipse(Math.random() * W, Math.random() * H, 20 + Math.random() * 40, 5 + Math.random() * 6, 0, 0, 7);
      g.fill();
    }
  } else if (kind === 'sun') {
    for (let i = 0; i < 160; i++) {
      g.fillStyle = Math.random() < 0.5 ? '#ffe36a' : '#ff8a1e';
      g.globalAlpha = 0.5;
      g.beginPath();
      g.arc(Math.random() * W, Math.random() * H, 6 + Math.random() * 24, 0, 7);
      g.fill();
    }
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function makePlanet({ tint, kind, ring }) {
  const group = new THREE.Group();
  const map = paint(kind, tint);
  const hot = kind === 'sun';
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: hot ? 1.5 : 0.35 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.72, 48, 32), material);
  group.add(ball);
  const made = [ball.geometry, material, map];

  if (ring) {
    const ringGeo = new THREE.RingGeometry(1.0, 1.5, 72);
    const ringMat = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
    const hoop = new THREE.Mesh(ringGeo, ringMat);
    hoop.rotation.set(-Math.PI / 2 + 0.35, 0, 0.2);
    group.add(hoop);
    made.push(ringGeo, ringMat);
  }
  group.rotation.z = 0.25;

  return { group, ball, dispose: () => made.forEach((x) => x.dispose()) };
}
