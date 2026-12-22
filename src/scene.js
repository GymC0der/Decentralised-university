import lightURL from "./materials/irradiance.png";
import atlasURL from "./materials/atlas.bin?url&inline";
import probeURL from "./materials/reflection.webp";
import woodURL from "./materials/walnut.webp";
import booksURL from "./materials/books.webp";
import rugURL from "./materials/carpet.webp";
import * as T from "three";
export function renderer(el) {
  const r = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  r.toneMapping = T.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.12;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(64, 1, 0.07, 130);
  scene.background = new T.Color(0x120d09);
  scene.fog = new T.FogExp2(0x49291a, 0.018);
  const resize = () => {
    r.setPixelRatio(
      Math.min(
        1.55,
        devicePixelRatio,
        Math.sqrt(1700000 / (innerWidth * innerHeight)),
      ),
    );
    r.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", resize);
  el.append(r.domElement);
  let seed = 932;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function map(w, h, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    paint(canvas.getContext("2d"), w, h);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  const shelves = map(1024, 1024, (c, w, h) => {
    c.fillStyle = "#110705";
    c.fillRect(0, 0, w, h);
    for (let row = 1; row <= 8; row++) {
      const y = row * 128 - 9;
      for (let x = 0; x < w; ) {
        let a = 8 + rand() * 23,
          b = 69 + rand() * 46;
        c.fillStyle = [
          "#723620",
          "#39271b",
          "#9b683b",
          "#523323",
          "#564025",
          "#203939",
          "#763323",
          "#ac9063",
          "#49352e",
          "#172931",
        ][Math.floor(rand() * 10)];
        c.fillRect(x, y - b, a - 1, b);
        c.fillStyle = "#ffe4aa33";
        c.fillRect(x + 1, y - b, 2, b);
        c.fillStyle = "#eaba686e";
        for (let j of [5, 10, b - 7, b - 12, 26])
          c.fillRect(x + 2, y - j, a - 4, 1.5);
        c.fillRect(x + a * 0.32, y - b * 0.67, a * 0.36, 10);
        x += a;
      }
      let g = c.createLinearGradient(0, y - 120, 0, y);
      g.addColorStop(0, "#100604ee");
      g.addColorStop(0.42, "#37150630");
      g.addColorStop(0.87, "#10060455");
      g.addColorStop(1, "#080301ee");
      c.fillStyle = g;
      c.fillRect(0, y - 120, w, 120);
      c.fillStyle = "#69391e";
      c.fillRect(0, y, w, 9);
      c.fillStyle = "#d49354";
      c.fillRect(0, y, w, 2);
    }
  });
  const grain = map(512, 512, (c, w, h) => {
    c.fillStyle = "#824522";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = rand() < 0.5 ? "#1a0b031c" : "#ffda9c0e";
      c.fillRect(rand() * w, rand() * h - 140, rand() * 3, rand() * 430);
    }
    for (let i = 0; i < 512; i += 32) {
      c.fillStyle = "#230e05";
      c.fillRect(i, 0, 3, h);
      c.fillStyle = "#ba7242";
      c.fillRect(i + 3, 0, 1, h);
    }
  });
  const rug = map(512, 1024, (c, w, h) => {
    c.fillStyle = "#592319";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 42000; i++) {
      c.fillStyle = rand() < 0.5 ? "#ffd4a319" : "#19050522";
      c.fillRect(rand() * w, rand() * h, 3, 3);
    }
    for (let x of [12, 17, 50, 58, 454, 462, 495, 500]) {
      c.fillStyle = "#bb8955";
      c.fillRect(x, 0, 2, h);
    }
    for (let x of [34, 478])
      for (let y = 0; y < h; y += 32) {
        c.save();
        c.translate(x, y);
        c.rotate(0.785);
        c.strokeStyle = "#c1935b";
        c.strokeRect(-9, -9, 18, 18);
        c.restore();
      }
  });
  const glow = map(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, "#ffbf60bb");
    g.addColorStop(0.3, "#ff9a383d");
    g.addColorStop(1, "#ff7a1200");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const groups = new Map(),
    block = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 14),
    sphere = new T.SphereGeometry(1, 16, 10),
    plane = new T.PlaneGeometry();
  function part(
    g,
    c,
    x,
    y,
    z,
    w,
    h,
    d,
    rx = 0,
    ry = 0,
    rz = 0,
    parent = scene,
  ) {
    const key = [
      g.id,
      c.isTexture ? c.id : typeof c === "string" ? c : "flat",
      parent.id,
      Math.floor((z + 0.01) / 12),
    ].join();
    if (!groups.has(key)) groups.set(key, { g, c, parent, items: [] });
    const a = new T.Object3D();
    a.position.set(x, y, z);
    a.rotation.set(rx, ry, rz);
    a.scale.set(w, h, d);
    a.updateMatrix();
    groups.get(key).items.push([a.matrix, c]);
  }
  const box = (...args) => part(block, ...args);
  function halo(x, y, z, w, h) {
    part(plane, glow, x, y, z, w, h, 1);
  }
  const brass = 0xd69a48,
    wood = 0x66331a,
    dark = 0x2b170f,
    black = 0x17120f,
    light = "#ffe0a8";
  const pi = Math.PI,
    sides = [-1, 1];
  const walnut = map(1024, 512, (c, w, h) => {
    c.fillStyle = "#6f351b";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const x = rand() * w,
        y = rand() * h;
      c.strokeStyle = rand() > 0.45 ? "#1b080518" : "#ffe1a313";
      c.lineWidth = rand() * 2;
      c.beginPath();
      c.moveTo(x - 350, y + 5 * Math.sin(x * 0.02));
      c.bezierCurveTo(
        x - 180,
        y + 18 * Math.sin(y * 0.03),
        x + 40,
        y - 10,
        x + 300,
        y + 4,
      );
      c.stroke();
    }
  });
  const glass = map(256, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#ffedc5");
    grad.addColorStop(0.5, "#fff8dd");
    grad.addColorStop(1, "#bd8251");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5500; i++) {
      c.fillStyle = rand() < 0.52 ? "#fff9ca44" : "#a7763830";
      c.beginPath();
      c.arc(rand() * w, rand() * h, rand() * 7, 0, 2 * pi);
      c.fill();
    }
    for (let i = -16; i < 18; i++) {
      c.strokeStyle = "#5530179f";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, i * 32);
      c.lineTo(w, i * 32 + w);
      c.moveTo(0, i * 32);
      c.lineTo(w, i * 32 - w);
      c.stroke();
    }
  });
  const brassRing = new T.TorusGeometry(1, 0.024, 6, 48);
  function ring(x, y, z, radius, mat = brass, rx = 0) {
    part(brassRing, mat, x, y, z, radius, radius, radius, rx);
  }
  const shadow = map(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, "#130702ef");
    g.addColorStop(0.56, "#0e06039c");
    g.addColorStop(1, "#0a040000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function shade(x, y, z, w, d) {
    part(plane, shadow, x, y, z, w, d, 1, -pi / 2);
  }
  const arc = new T.TorusGeometry(1, 0.035, 8, 44, pi);
  function vault(z) {
    for (let radius of [5.93, 6.12, 6.29])
      part(arc, radius === 6.12 ? brass : dark, 0, 5.8, z, radius, 4.4, 4);
    for (let s of sides) {
      if (s === -1 && (z === -4 || z === -8)) continue;
      const x = s * 6.04;
      part(tube, wood, x, 2.92, z, 0.27, 5.84, 0.27);
      for (let [y, h, radius] of [
        [0.3, 0.6, 0.45],
        [0.65, 0.11, 0.39],
        [5.46, 0.18, 0.36],
        [5.7, 0.36, 0.46],
      ])
        part(tube, walnut, x, y, z, radius, h, radius);
      for (let y of [0.73, 5.31, 5.86])
        part(tube, brass, x, y, z, 0.35, 0.065, 0.35);
    }
  }
  // A ribbed timber barrel vault and two levels of stacks.
  for (let n = 0; n < 40; n++) {
    const a = ((n + 0.5) * pi) / 40;
    box(
      n % 5 === 0 ? wood : dark,
      6.36 * Math.cos(a),
      5.8 + 4.59 * Math.sin(a),
      -6,
      0.57,
      0.21,
      52,
      0,
      0,
      a + pi / 2,
    );
  }
  for (let z = -32; z <= 20; z += 4) vault(z);
  for (let z = -30; z <= 18; z += 4) {
    for (let s of sides) {
      box(grain, s * 6.95, 3.4, z, 0.16, 6.8, 4);
      if (z > 0 || z < -24 || (s === 1 && z > -12) || (s === -1 && z < -12)) {
        box(shelves, s * 6.76, 3.38, z, 0.29, 5.84, 3.96);
        for (let j = 0; j <= 8; j++) {
          const y = 0.46 + 0.73 * j;
          box(walnut, s * 6.58, y, z, 0.25, 0.072, 3.96);
          box(brass, s * 6.445, y, z, 0.02, 0.013, 3.96);
        }
      }
      if (z > 0) {
        // Vary the depth and height of the lower shelves with individual book meshes.
        for (let row = 0; row < 4; row++) {
          let edge = -1.7;
          while (edge < 1.58) {
            const w = 0.08 + rand() * 0.15,
              h = 0.36 + rand() * 0.29;
            const color = [
              0x62351a, 0x925133, 0x373328, 0x453426, 0x214038, 0x301d15,
              0x812c17,
            ][Math.floor(rand() * 7)];
            box(
              color,
              s * (6.56 + rand() * 0.035),
              0.5 + 0.73 * row + h / 2,
              z + edge + w / 2,
              0.17,
              h,
              w - 0.009,
            );
            edge += w;
          }
        }

        box(walnut, 5.99 * s, 3.45, z, 1.85, 0.23, 4);
        for (let h of [3.34, 3.57, 4.51])
          box(brass, 5.05 * s, h, z, 0.08, 0.062, 4);
        for (let k = -1.9; k < 2; k += 0.22)
          box(black, s * 5.09, 4, z + k, 0.039, 1, 0.039);
      }
    }
    box(walnut, 0, -0.09, z, 14, 0.18, 4);
    box(rug, 0, 0.012, z, 3.25, 0.015, 4);
    for (let k = -2; k < 2; k += 0.5)
      box(black, 0, 0.001, z + k, 14, 0.002, 0.012);
  }
  // Tall portals, carved surrounds and illuminated transoms.
  function portal(z, door) {
    const r = door ? 1.92 : 0;
    for (let s of sides) {
      box(grain, (s * (7 + r)) / 2, 3, z, 7 - r, 6, 0.32);
      for (let x = r + 0.5; x < 7; x += 1.34) {
        box(dark, x * s, 3, z + 0.2, 0.135, 6, 0.16);
        box(brass, x * s, 3, z + 0.29, 0.026, 5.9, 0.02);
      }
      if (door) {
        box(walnut, s * 1.98, 2, z, 0.34, 4, 0.7);
        box(brass, s * 1.85, 2, z + 0.37, 0.035, 4, 0.04);
        if (s === 1) box(walnut, 0, 4.9, z, 3.95, 2.2, 0.38);
      }
    }
    for (let h of [3.91, 4.14, 5.66]) box(walnut, 0, h, z, 13, 0.17, 0.62);
    for (let s of sides) box(dark, s * 5.3, 7.2, z, 3.7, 2.5, 0.3);
    box(dark, 0, 8.25, z, 7.9, 5, 0.21);
    part(new T.CircleGeometry(1, 64), glass, 0, 7.24, z + 0.26, 2.72, 2.72, 1);
    for (let rad of [2.78, 2.65, 2.12, 0.68])
      ring(0, 7.24, z + 0.31, rad, rad === 2.65 ? brass : dark);
    for (let j = 0; j < 12; j++) {
      let a = (j * pi) / 12;
      box(dark, 0, 7.24, z + 0.32, 0.052, 5.4, 0.04, 0, 0, a);
      if (j % 2 === 0)
        for (let s of sides)
          ring(
            1.43 * Math.cos(a) * s,
            7.24 + 1.43 * Math.sin(a) * s,
            z + 0.37,
            0.71,
            dark,
          );
    }
    halo(0, 7.24, z + 0.46, 10, 9);
  }
  for (let z of [0, -12, -24, -32]) portal(z, z !== -32);
  box(grain, 0, 5, 20, 14, 10, 0.2);
  // Pendant chandeliers with independently modelled candles.
  for (let z of [12, 4, -6, -18, -28]) {
    part(tube, brass, 0, 8.1, z, 0.035, 4.5, 0.035);
    ring(0, 5.92, z, 1.18, brass, pi / 2);
    ring(0, 5.77, z, 1.18, brass, pi / 2);
    for (let n = 0; n < 12; n++) {
      let a = (n * pi) / 6,
        x = 1.18 * Math.cos(a),
        d = z + 1.18 * Math.sin(a);
      part(tube, brass, x, 5.93, d, 0.075, 0.35, 0.075);
      part(tube, light, x, 6.23, d, 0.066, 0.33, 0.066);
      halo(x, 6.27, d + 0.08, 0.87, 1.13);
      if (n % 3 === 0)
        box(brass, x / 2, 5.9, (d + z) / 2, 1.2, 0.045, 0.05, 0, -a);
    }
  }
  function lamp(x, y, z) {
    for (let [h, radius, height] of [
      [0.036, 0.21, 0.072],
      [0.1, 0.14, 0.055],
      [0.36, 0.025, 0.54],
      [0.53, 0.05, 0.08],
    ])
      part(tube, brass, x, y + h, z, radius, height, radius);
    part(sphere, 0x0b653d, x, y + 0.68, z, 0.415, 0.215, 0.235);
    part(sphere, light, x, y + 0.61, z, 0.398, 0.095, 0.222);
    part(tube, brass, x, y + 0.58, z, 0.409, 0.024, 0.229);
    halo(x, y + 0.57, z + 0.21, 1.1, 0.53);
    part(plane, glow, x, y + 0.009, z, 2.55, 2.5, 1, -pi / 2);
  }
  function desk(x, z, w, d) {
    box(walnut, x, 1.02, z, w, 0.135, d);
    box(brass, x, 0.955, z, w + 0.015, 0.023, d + 0.015);
    box(dark, x, 0.86, z, w - 0.12, 0.16, d - 0.12);
    for (let a of sides)
      for (let b of sides) {
        const u = x + a * (w / 2 - 0.19),
          v = z + b * (d / 2 - 0.19);
        part(tube, wood, u, 0.47, v, 0.089, 0.91, 0.089);
        part(tube, brass, u, 0.14, v, 0.108, 0.06, 0.108);
        part(sphere, walnut, u, 0.73, v, 0.135, 0.155, 0.135);
      }
    shade(x, 0.026, z, w * 1.55, d * 1.65);
  }
  function chair(x, z, a = 0) {
    const c = Math.cos(a),
      s = Math.sin(a);
    box(0x472218, x, 0.55, z, 0.87, 0.19, 0.84, 0, a);
    box(0x321811, x + 0.37 * s, 1, z + 0.37 * c, 0.9, 1.1, 0.14, 0, a);
    box(0x773a23, x + 0.36 * s, 1.08, z + 0.36 * c, 0.77, 0.82, 0.19, 0, a);
    for (let i of sides)
      for (let j of sides)
        box(dark, x + i * 0.33, 0.26, z + j * 0.33, 0.075, 0.52, 0.075);
    shade(x, 0.031, z, 1.5, 1.6);
  }
  function books(x, z, n) {
    for (let b = 0; b < n; b++) {
      let y = 1.15 + b * 0.126,
        a = rand() * 0.38 - 0.19;
      box(
        [0x362724, 0x1a3835, 0x76321b][b % 3],
        x,
        y,
        z,
        0.66,
        0.12,
        0.84,
        0,
        a,
      );
      box(0xc8a77f, x, y, z, 0.666, 0.085, 0.842, 0, a);
    }
  }
  for (let z of [2, 6, 10, 14, 18])
    for (let s of sides) {
      const x = s * 3.72;
      desk(x, z, 3.28, 2.42);
      lamp(x - 0.95 * s, 1.09, z - 0.18);
      lamp(x + 1.06 * s, 1.09, z - 0.18);
      chair(x, z + 1.36);
      books(x + s * 0.87, z + 0.61, 2 + Math.floor(rand() * 3));
      shade(x, 1.096, z + 0.48, 1.48, 1.3);
      shade(x + s * 0.87, 1.097, z + 0.61, 1.4, 1.3);
      box(0x254033, x, 1.11, z + 0.49, 0.93, 0.04, 0.72);
      for (let j of sides)
        box(
          0xf6dfb1,
          x + j * 0.22,
          1.161,
          z + 0.49,
          0.45,
          0.018,
          0.66,
          0,
          0,
          j * 0.13,
        );
    }
  // Blackboard, tiered lecture desks and a lectern.
  const chalk = map(1536, 768, (c, w, h) => {
    c.fillStyle = "#17342f";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8000; i++) {
      c.fillStyle = "#d4e7d407";
      c.fillRect(rand() * w, rand() * h, rand() * 80, rand() * 8);
    }
    c.fillStyle = "#efe4c7";
    c.font = "italic 72px Georgia";
    c.textAlign = "center";
    c.fillText("Blockchain Foundations", 768, 160);
    c.strokeStyle = "#e1dcb5";
    c.lineWidth = 4;
    c.font = "38px monospace";
    for (let i = 0; i < 3; i++) {
      let x = 116 + i * 480;
      c.strokeRect(x, 295, 334, 207);
      c.fillText("Block " + (i + 1), x + 167, 371);
      c.fillText("data + hash", x + 167, 447);
      if (i < 2) {
        c.beginPath();
        c.moveTo(x + 334, 390);
        c.lineTo(x + 475, 390);
        c.lineTo(x + 440, 366);
        c.stroke();
      }
    }
    c.font = "italic 44px Georgia";
    c.fillText("Each block references its predecessor.", 768, 635);
  });
  box(walnut, -6.35, 3, -6, 0.39, 4.28, 8.25);
  part(plane, chalk, -6.14, 3, -6, 7.88, 3.91, 1, 0, pi / 2);
  box(wood, -5.41, 0.65, -6, 0.88, 1.3, 1.6);
  box(walnut, -5.4, 1.34, -6, 1.1, 0.13, 1.78, 0, 0, -0.12);
  for (let i = 0; i < 3; i++) {
    let x = 2.08 + i * 1.57,
      y = i * 0.24;
    box(walnut, x, y / 2, -6, 1.6, y + 0.03, 10);
    box(walnut, x - 0.41, 0.88 + y, -6, 0.5, 0.09, 9);
    box(wood, x - 0.57, 0.54 + y, -6, 0.12, 0.7, 9);
    for (let j = 0; j < 8; j++) {
      let z = -9.95 + j * 1.13;
      box(0x59211a, x + 0.22, 0.57 + y, z, 0.69, 0.17, 0.9);
      box(0x66251b, x + 0.48, 1 + y, z, 0.16, 0.85, 0.94, 0, 0, -0.12);
      box(dark, x + 0.24, 0.3 + y, z, 0.15, 0.55, 0.64);
    }
  }
  // Archives: apothecary drawers, handles, certification desk, wax seal.
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 9; j++) {
      let z = -13.52 - i,
        y = 0.41 + j * 0.61;
      box(walnut, 6.48, y, z, 0.48, 0.59, 0.976);
      box(brass, 6.223, y + 0.07, z, 0.036, 0.19, 0.4);
      box(0xe1c697, 6.2, y + 0.07, z, 0.02, 0.128, 0.33);
      part(sphere, brass, 6.175, y - 0.12, z, 0.076, 0.056, 0.095);
    }
  const diploma = map(1024, 768, (c, w, h) => {
    c.fillStyle = "#ffefc5";
    c.fillRect(0, 0, w, h);
    for (let j of [24, 34, 57]) {
      c.strokeStyle = "#916632";
      c.lineWidth = j === 34 ? 8 : 2;
      c.strokeRect(j, j, w - 2 * j, h - 2 * j);
    }
    c.fillStyle = "#3e2818";
    c.textAlign = "center";
    c.font = "bold 46px Georgia";
    c.fillText("CREDORA UNIVERSITY", 512, 181);
    c.font = "italic 91px Georgia";
    c.fillText("Certificate", 512, 333);
    c.font = "31px Georgia";
    c.fillText("OF COMPLETION", 512, 399);
    c.font = "italic 46px Georgia";
    c.fillText("Blockchain Foundations", 512, 505);
    c.font = "25px Georgia";
    c.fillText("SAMPLE     •     ACADEMIC REGISTRY", 512, 619);
  });
  desk(3.63, -18.6, 3.7, 2.5);
  lamp(4.92, 1.09, -18.7);
  books(2.35, -18.91, 4);
  box(dark, 3.55, 1.88, -18.51, 2.12, 1.63, 0.11, -0.17);
  part(plane, diploma, 3.55, 1.9, -18.44, 1.99, 1.49, 1, -0.17);
  part(tube, 0x9e2110, 4.17, 1.42, -18.305, 0.137, 0.047, 0.137, pi / 2);
  ring(4.17, 1.42, -18.276, 0.105);
  for (let i = 0; i < 3; i++)
    part(
      tube,
      0xeacfa3,
      3.26,
      1.161,
      -17.95 + i * 0.17,
      0.073,
      1.27,
      0.073,
      0,
      0,
      pi / 2,
    );
  // Faculty office
  desk(-1, -29.48, 5.35, 1.92);
  chair(-1, -30.92, pi);
  lamp(-2.98, 1.09, -29.58);
  books(0.79, -29.48, 3);
  shade(-1, 1.097, -29.4, 2.1, 1.35);
  shade(0.79, 1.098, -29.48, 1.25, 1.4);
  box(black, -1, 1.13, -29.46, 1.38, 0.06, 0.87);
  box(black, -1, 1.59, -29.17, 1.39, 0.91, 0.06, 0.08);
  box(brass, -1, 1.6, -29.13, 0.135, 0.135, 0.017, 0, 0, pi / 4);
  const earth = map(512, 256, (c, w, h) => {
    c.fillStyle = "#18413c";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#b88a4f";
    for (let i = 0; i < 9; i++) {
      let x = rand() * 512,
        y = rand() * 246;
      for (let j = 0; j < 80; j++) {
        c.beginPath();
        c.arc(x, y, rand() * 20, 0, 2 * pi);
        c.fill();
        x += rand() * 15 - 7;
        y += rand() * 14 - 7;
      }
    }
    c.strokeStyle = "#e5c58f8f";
    for (let a = 0; a < 512; a += 25) c.strokeRect(a, 0, 25, 256);
    for (let b = 0; b < 256; b += 25) c.strokeRect(0, b, 512, 25);
  });
  part(sphere, earth, -4.65, 1.85, -30, 0.87, 0.87, 0.87, 0, 1, 0.27);
  ring(-4.65, 1.85, -30, 0.97);
  part(tube, brass, -4.65, 0.59, -30, 0.07, 1.18, 0.07);
  part(tube, wood, -4.65, 0.12, -30, 0.48, 0.24, 0.48);
  for (let x of [-4, 4]) box(shelves, x, 2, -31.55, 3.01, 3.9, 0.3);
  // Pre-batched meshes keep the draw call count independent of furniture count.
  // Soft interior reflections from a light probe, never shown as a background.
  const loader = new T.TextureLoader();
  function refresh() {
    window.dispatchEvent(new Event("resize"));
  }
  function texture(url) {
    const tex = loader.load(url, refresh);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
    return tex;
  }
  const timber = texture(woodURL),
    fabric = texture(rugURL),
    bindings = texture(booksURL);
  timber.wrapS = timber.wrapT = T.MirroredRepeatWrapping;
  const irradiance = loader.load(lightURL, refresh);
  irradiance.flipY = false;
  irradiance.generateMipmaps = false;
  irradiance.minFilter = T.LinearFilter;
  const coords = new Uint16Array(
    Uint8Array.from(atob(atlasURL.split(",")[1]), (x) =>
      x.charCodeAt(0),
    ).buffer,
  );
  const probe = loader.load(probeURL, () => {
    probe.mapping = T.EquirectangularReflectionMapping;
    probe.colorSpace = T.SRGBColorSpace;
    scene.environment = probe;
    scene.environmentIntensity = 0.38;
    refresh();
  });
  const sky = new T.HemisphereLight(0xffeee3, 0xb2886d, 0.28);
  scene.add(sky);
  const sun = new T.DirectionalLight(0xffecd0, 0.24);
  sun.position.set(1, 4, -3);
  scene.add(sun);
  const pools = [
    new T.PointLight(0xffc083, 4, 12),
    new T.PointLight(0xffe4b8, 5, 13),
  ];
  scene.add(...pools);
  let chart = 0;
  for (let { g, c, parent, items } of groups.values()) {
    const boxes = g === block;
    const isWood = c === walnut || c === grain;
    const isRug = c === rug;
    const surface = isWood
      ? timber
      : isRug
        ? fabric
        : c === shelves
          ? bindings
          : c.isTexture
            ? c
            : null;
    const mat =
      c === glow || c === shadow
        ? new T.MeshBasicMaterial({
            map: c,
            transparent: true,
            blending: c === glow ? T.AdditiveBlending : T.NormalBlending,
            depthWrite: false,
            side: T.DoubleSide,
            toneMapped: false,
          })
        : typeof c === "string" || c === glass
          ? new T.MeshBasicMaterial(
              c === glass
                ? { map: c, toneMapped: false }
                : { color: c, toneMapped: false },
            )
          : new T.MeshStandardMaterial({
              map: surface,
              roughness: isWood ? 0.37 : isRug ? 0.94 : 0.57,
            });
    const geo = g.clone();
    const params = [],
      uvRects = [];
    for (const [matrix, color] of items) {
      const e = matrix.elements;
      const width = Math.hypot(e[0], e[1], e[2]),
        height = Math.hypot(e[4], e[5], e[6]),
        depth = Math.hypot(e[8], e[9], e[10]);
      const kind =
        boxes &&
        width < 0.2 &&
        height > 0.35 &&
        height < 0.7 &&
        depth < 0.25 &&
        Math.abs(e[12]) > 6.4 &&
        e[14] > 0
          ? 9
          : color === 0xf6dfb1
            ? 10
            : color === brass
              ? 1
              : color === 0x0b653d
                ? 2
                : c === grain
                  ? 3
                  : c === walnut
                    ? 4
                    : c === rug
                      ? 5
                      : color === wood || color === dark
                        ? 6
                        : color === 0xc8a77f
                          ? 7
                          : color === 0x9e2110
                            ? 8
                            : 0;
      params.push(width, height, depth, kind);
      if (boxes) {
        for (let j = 0; j < 6; j++) {
          const offset = chart++ * 4;
          const a = coords.subarray(offset, offset + 4);
          uvRects.push(
            (a[0] + 0.5) / 2048,
            (a[1] + 0.5) / 2048,
            (a[2] - 1) / 2048,
            (a[3] - 1) / 2048,
          );
        }
      }
    }
    if (mat.isMeshStandardMaterial) {
      geo.setAttribute(
        "surfaceInfo",
        new T.InstancedBufferAttribute(new Float32Array(params), 4),
      );
      if (boxes) {
        const rects = new T.InstancedInterleavedBuffer(
          new Float32Array(uvRects),
          24,
        );
        for (let j = 0; j < 6; j++)
          geo.setAttribute(
            "face" + j,
            new T.InterleavedBufferAttribute(rects, 4, j * 4),
          );
      }
      mat.defines = { ...(boxes ? { HAS_CHART: 1 } : {}) };
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.bookFaces = { value: bindings };
        shader.uniforms.indirect = { value: irradiance };
        shader.uniforms.woodGrain = { value: timber };
        shader.vertexShader =
          `
        attribute vec4 surfaceInfo;
        varying vec4 dims;
        varying vec2 chartUV,st;
        varying vec3 roomPos,localN;
        #ifdef HAS_CHART
        attribute vec4 face0,face1,face2,face3,face4,face5;
        #endif
        ` +
          shader.vertexShader.replace(
            "#include <project_vertex>",
            `
        #include <project_vertex>
        dims=surfaceInfo;st=uv;localN=normal;
        roomPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #ifdef HAS_CHART
        vec4 tile=normal.x>.5?face0:normal.x<-.5?face1:normal.y>.5?face2:normal.y<-.5?face3:normal.z>.5?face4:face5;
        chartUV=tile.xy+uv*tile.zw;
        #else
        chartUV=vec2(.5);
        #endif`,
          );
        shader.fragmentShader =
          `
        varying vec4 dims;
        varying vec2 chartUV,st;
        varying vec3 roomPos,localN;
        uniform sampler2D indirect,woodGrain,bookFaces;
        ` +
          shader.fragmentShader
            .replace(
              "#include <map_fragment>",
              `
        #include <map_fragment>
        vec3 v=roomPos;
        float kind=floor(dims.w+.5);
        vec2 size=abs(localN.x)>.5?dims.zy:abs(localN.y)>.5?dims.xz:dims.xy;
        vec2 woodUV=st*size;
        if(kind==3.||size.y>size.x)woodUV=woodUV.yx;
        woodUV=woodUV/vec2(3.7,1.48)+vec2(v.y*.02,v.z*.08);
        vec3 timber=texture2D(woodGrain,woodUV).rgb;
        float grain=clamp(timber.r*3.,.07,1.);
        float micro=fract(sin(dot(floor(v*345.),vec3(13.17,17.52,3.34)))*4132.);
        if(kind==3.||kind==4.){
          diffuseColor.rgb=timber*vec3(.68,1.16,1.48);
          if(kind==3.){
            float join=abs(fract(woodUV.y*5.)-.5);
            diffuseColor.rgb*=.38+.55*smoothstep(.002,.018,join);
          }
        }
        if(kind==5.)diffuseColor.rgb*=vec3(.8,.88,.94);
        if(kind==6.)diffuseColor.rgb*=.58+grain*1.4;
        if(kind==7.)diffuseColor.rgb*=.8+.2*sin(v.y*750.);
        if(kind==1.)diffuseColor.rgb=vec3(.94,.55,.2);
        if(kind==9. && abs(localN.x)>.95){
           float n=fract(sin(dot(floor(vec3(dims.w,dims.y,dims.z)*1000.),vec3(1.9,21.,12.)))*43.);
           vec2 spine=vec2((floor(n*41.)+st.x)/41.,(floor(fract(n*13.)*8.)+.07+.88*st.y)/8.);
           vec3 leather=texture2D(bookFaces,spine).rgb;
           diffuseColor.rgb=mix(diffuseColor.rgb,leather,.76)*.78;
           float gild=step(.95,cos(st.y*39.0))*(1.-smoothstep(.22,.25,min(st.y,1.-st.y)));
           diffuseColor.rgb+=gild*vec3(.24,.15,.04);
        }
        if(kind==10.&&localN.y>.8){
          vec2 textUV=fract(vec2(st.x,st.y*22.));
          float margin=step(.11,st.y)*step(st.y,.84)*step(.10,st.x)*step(st.x,.87);
          diffuseColor.rgb*=1.-margin*step(textUV.y,.45)*(.2+micro*.32);
        }
        diffuseColor.rgb*=.96+.08*micro;
        vec3 baked=vec3(.33,.24,.91);
        #ifdef HAS_CHART
        baked=texture2D(indirect,chartUV).rgb;
        #endif
        float ao=.12+.88*baked.b;
        vec2 irradianceRG=pow(baked.rg*2.056,vec2(2.));
        `,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              `
        #include <roughnessmap_fragment>
        if(kind==1.)roughnessFactor=.21+.12*grain;
        if(kind==2.)roughnessFactor=.112;
        if(kind==3.||kind==4.)roughnessFactor=.24+.23*grain;
        if(kind==8.)roughnessFactor=.28;
        `,
            )
            .replace(
              "#include <metalnessmap_fragment>",
              `
        #include <metalnessmap_fragment>
        if(kind==1.)metalnessFactor=.87;
        `,
            )
            .replace(
              "#include <normal_fragment_maps>",
              `
        #include <normal_fragment_maps>
        #ifdef HAS_CHART
        vec2 edge=min(st,1.-st)*size;
        vec2 chamfer=(1.-smoothstep(vec2(.0),vec2(.014),edge))*sign(st-.5);
        vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition);
        vec2 du=dFdx(st),dv=dFdy(st);
        float orient=sign(du.x*dv.y-du.y*dv.x);
        vec3 tangent=normalize((dx*dv.y-dy*du.y)*orient+vec3(1.e-10));
        vec3 bitangent=normalize((dy*du.x-dx*dv.x)*orient+vec3(1.e-10));
        normal=normalize(normal+.58*(chamfer.x*tangent+chamfer.y*bitangent));
        #endif
        `,
            )
            .replace(
              "#include <opaque_fragment>",
              `
        vec3 illumination=irradianceRG.x*vec3(1.22,.88,.51)+irradianceRG.y*vec3(1.15,1.11,1.02);
        float floorMask=1.-smoothstep(.03,.13,v.y);
        float lightBand=pow(max(sin(v.x*1.55+v.z*1.25),0.),6.);
        illumination+=floorMask*lightBand*vec3(.6,.36,.14);
        outgoingLight=outgoingLight*ao+diffuseColor.rgb*illumination*mix(.25,1.,ao)*(1.-metalnessFactor*.81);
        if(kind==1.||kind==2.){
          vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float edge=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
          float band=pow(abs(sin(atan(R.x,R.z)*5.+.9)),24.);
          float glint=pow(max(0.,dot(R,normalize(vec3(.65,.33,-.68)))),65.);
          float rim=exp(-abs(R.y-.33)*23.);
          if(kind==1.){
            vec3 brassTone=vec3(1.,.61,.25);
            outgoingLight=outgoingLight*.69+brassTone*(.026+.18*edge+.5*band+.18*rim+glint*2.);
          }else{
            float transmittance=smoothstep(-.56,.88,localN.y);
            outgoingLight=outgoingLight*vec3(.43,.48,.51)+vec3(.04,.195,.058)*(1.-transmittance);
            outgoingLight+=vec3(.96,.92,.78)*(edge*.12+.48*glint+rim*.038+.064*band*smoothstep(.0,.8,R.y));
          }
        }
        if(kind==2.)outgoingLight+=vec3(.001,.036,.016)*(.7-.65*localN.y);
        if(kind==5.)outgoingLight*=.63;
        // Sunlight patterned by the gallery glazing.
        float pane=mod(v.z-.62*v.x+.33*v.y+1.,8.);
        float slit=smoothstep(.0,.12,pane)*(1.-smoothstep(2.24,2.4,pane));
        slit*=smoothstep(.018,.075,abs(fract((pane+.005)*1.25)-.5));
        float falloff=1.-smoothstep(2.4,6.2,abs(v.x+.65*v.y));
        float shafts=slit*falloff*(1.-smoothstep(1.32,2.6,v.y))*.95;
        outgoingLight+=vec3(1.72,1.39,.97)*shafts*diffuseColor.rgb*ao;
        float value=dot(outgoingLight,vec3(.23,.68,.09));
        outgoingLight=mix(outgoingLight,vec3(value),.105);
        
        #include <opaque_fragment>`,
            );
      };
    }
    const mesh = new T.InstancedMesh(geo, mat, items.length);
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      if (typeof color === "number") mesh.setColorAt(i, new T.Color(color));
    });
    parent.add(mesh);
  }
  if (chart * 4 !== coords.length) throw Error("Lightmap geometry mismatch");
  // A single continuous route. Four interior control intervals per stop.
  const keys = [
    [0, 2.18, 17.6, 0, 3.1, 1],
    [0, 2.18, 15.2, 0, 2.75, 0],
    [0.04, 2.16, 12.6, 0.85, 2.35, 1.6],
    [0.32, 2.02, 10.1, 2.25, 1.72, 4.6],
    [1.14, 1.99, 8.12, 2.87, 1.44, 5.88],
    [0.53, 2.16, 5.75, 1.71, 1.81, 1.3],
    [0, 2.18, 2.35, 0, 2.13, -4],
    [0, 2.26, -1.2, -1.46, 2.12, -7],
    [0.38, 2.75, -3.19, -3.6, 2.36, -7.95],
    [0.18, 2.32, -8.2, -1.72, 2.12, -12.55],
    [0, 2.14, -11.4, 0, 2.05, -16],
    [0.36, 2.13, -14.25, 1.43, 2, -18],
    [1.73, 2.09, -16.28, 2.33, 1.81, -18.8],
    [0.65, 2.16, -18.8, 1.44, 1.92, -22.36],
    [0, 2.25, -21.83, 0, 1.98, -27],
    [0, 2.05, -24.54, -0.17, 1.78, -29],
    [0.12, 1.95, -26.55, -0.11, 1.58, -29.6],
  ];
  const curve = (n) =>
    new T.CatmullRomCurve3(
      keys.map((k) => new T.Vector3(...k.slice(n, n + 3))),
      false,
      "catmullrom",
      0.42,
    );
  const path = curve(0),
    aim = curve(3);
  return (p, x, y) => {
    const u = p / 4,
      at = aim.getPoint(u);
    cam.position.copy(path.getPoint(u));
    const small = cam.aspect < 0.95;
    const focus = Math.max(0, 1 - Math.abs(p - 3) * 2);
    at.x += x * 0.3 + (small ? 1.15 * focus : 0);
    at.y -= y * 0.21 - (small ? 0.9 * focus : 0);
    cam.position.x += x * 0.075;
    cam.lookAt(at);
    cam.fov = small ? 78 : 65;
    cam.updateProjectionMatrix();
    pools[0].position.set(1.45, 3.52, cam.position.z - 2.25);
    pools[1].position.set(-2, 4.6, cam.position.z - 9.4);
    r.render(scene, cam);
  };
}
