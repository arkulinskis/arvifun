/* ArviFun landing: "The Claw Machine" engine (window.AFClaw.start(root, apps) / .stop()).
   The hero of #landing is an arcade claw machine full of 3D toys, one per app (built in code by kit(): a bao bun for
   Busy Bun, a burger with eyes for Snackpuncher, a fedora for Mafia Camp...). Visitors click a toy (the claw goes for
   it), steer with the pad or the arrow keys (only while the machine has focus) and press Drop; Lucky grab picks one,
   Shake machine throws the pile up. About 1 grab in 5 slips on purpose. A won toy drops down the prize chute and the
   ticket (.af-claw-ticket) opens with a Play link through the hub redirect (/<key>, so visits are counted).
   apps = [{key, name, kind, line, go}] from catalog.py (Pages/Landing). The markup (buttons, ticket, sign) is the
   Landing template; this file only binds to it ([data-claw], [data-claw-move]). three.js r128 (UMD,
   theme/assets/three.r128.min.js) loads when the landing first opens; drawing pauses while the machine is off screen.
   Made from the user's pick of three prototypes on 2026-12-18 (Documents/CLAUDE/arvifun-directions/b-claw). */
(function () {
  'use strict';

  // ---- the toy kit: a builder per app key + a small sphere physics world
  function kit(T) {
  // ---- materials
  const mats = {};
  function M(hex, opts) {
    const k = hex + JSON.stringify(opts || {});
    if (!mats[k]) mats[k] = new T.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.55, metalness: 0.02, flatShading: false }, opts || {}));
    return mats[k];
  }
  const glow = hex => M(hex, { emissive: hex, emissiveIntensity: 0.9, roughness: 0.4 });

  function mesh(geo, mat, x, y, z, rx, ry, rz, s) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    if (s) m.scale.set(s[0], s[1], s[2]);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const sph = (r, a, b) => new T.SphereGeometry(r, a || 20, b || 14);
  const cyl = (rt, rb, h, n) => new T.CylinderGeometry(rt, rb, h, n || 20);
  const tor = (r, t, a, b, arc) => new T.TorusGeometry(r, t, a || 10, b || 24, arc || Math.PI * 2);

  function eyes(g, y, z, gap, size) {
    const w = M('#ffffff'), k = M('#1a1a1a');
    [-1, 1].forEach(s => {
      g.add(mesh(sph(size, 14, 10), w, s * gap, y, z));
      g.add(mesh(sph(size * 0.5, 10, 8), k, s * gap, y, z + size * 0.62));
    });
  }

  // ---- one builder per app; every toy is roughly 1 unit across
  const B = {
    cityfuntime(g) { // little house
      g.add(mesh(box(0.9, 0.7, 0.8), M('#ffd166'), 0, -0.1, 0));
      const roof = mesh(cyl(0, 0.78, 0.5, 4), M('#ef476f'), 0, 0.5, 0, 0, Math.PI / 4, 0); g.add(roof);
      g.add(mesh(box(0.22, 0.38, 0.05), M('#7a4b2a'), 0, -0.26, 0.41));
      g.add(mesh(box(0.2, 0.2, 0.05), M('#9be7ff'), 0.27, 0.02, 0.41));
      g.add(mesh(box(0.2, 0.2, 0.05), M('#9be7ff'), -0.27, 0.02, 0.41));
    },
    busybun(g) { // bao bun with a face
      g.add(mesh(sph(0.55, 24, 16), M('#fff6e8'), 0, 0, 0, 0, 0, 0, [1, 0.72, 1]));
      g.add(mesh(sph(0.12, 10, 8), M('#f2d9b8'), 0, 0.38, 0));
      eyes(g, 0.06, 0.48, 0.17, 0.08);
      g.add(mesh(sph(0.07, 10, 8), M('#ff8fa3'), -0.3, -0.05, 0.42)); g.add(mesh(sph(0.07, 10, 8), M('#ff8fa3'), 0.3, -0.05, 0.42));
    },
    doremiroad(g) { // a chunk of piano
      g.add(mesh(box(1.1, 0.18, 0.6), M('#fafafa'), 0, 0, 0));
      for (let i = 0; i < 6; i++) g.add(mesh(box(0.02, 0.19, 0.6), M('#cccccc'), -0.55 + (i + 1) * 0.157, 0.002, 0));
      [0, 1, 3, 4, 5].forEach(i => g.add(mesh(box(0.09, 0.12, 0.34), M('#151515'), -0.55 + (i + 1) * 0.157, 0.13, -0.13)));
    },
    quickybricks(g) { // squishy cube with a face
      const c = mesh(new T.BoxGeometry(0.8, 0.8, 0.8, 3, 3, 3), M('#4cc9f0'), 0, 0, 0); g.add(c);
      eyes(g, 0.1, 0.42, 0.18, 0.1);
      g.add(mesh(tor(0.1, 0.03, 8, 16, Math.PI), M('#1a1a1a'), 0, -0.12, 0.41, 0, 0, Math.PI));
    },
    mafiacamp(g) { // fedora
      g.add(mesh(cyl(0.62, 0.62, 0.05, 28), M('#2b2d42'), 0, -0.2, 0));
      g.add(mesh(cyl(0.34, 0.4, 0.42, 24), M('#2b2d42'), 0, 0.03, 0));
      g.add(mesh(cyl(0.405, 0.405, 0.1, 24), M('#d90429'), 0, -0.12, 0));
    },
    photohunt(g) { // camera
      g.add(mesh(box(0.95, 0.62, 0.42), M('#ff9f1c'), 0, 0, 0));
      g.add(mesh(cyl(0.22, 0.24, 0.25, 24), M('#222222'), 0, 0, 0.3, Math.PI / 2));
      g.add(mesh(cyl(0.15, 0.15, 0.04, 20), M('#7dd3fc', { roughness: 0.1 }), 0, 0, 0.43, Math.PI / 2));
      g.add(mesh(box(0.22, 0.1, 0.2), M('#222222'), 0.28, 0.35, 0));
      g.add(mesh(box(0.12, 0.08, 0.06), glow('#fff3b0'), -0.3, 0.2, 0.22));
    },
    photobooth(g) { // tomato camera with bunny ears
      g.add(mesh(box(0.9, 0.6, 0.4), M('#e8432f'), 0, -0.08, 0));
      g.add(mesh(cyl(0.2, 0.22, 0.2, 24), M('#1b1b2f'), 0, -0.08, 0.27, Math.PI / 2));
      g.add(mesh(cyl(0.11, 0.11, 0.04, 20), M('#ffc83d', { roughness: 0.15 }), 0, -0.08, 0.38, Math.PI / 2));
      g.add(mesh(box(0.1, 0.07, 0.05), M('#2fbf8f'), 0.32, 0.12, 0.2));
      [-1, 1].forEach(s => {
        g.add(mesh(sph(0.11, 14, 10), M('#ffffff'), s * 0.2, 0.47, 0, 0, 0, s * -0.25, [1, 2.6, 0.7]));
        g.add(mesh(sph(0.05, 10, 8), M('#f7b6cb'), s * 0.2, 0.47, 0.06, 0, 0, s * -0.25, [1, 3, 0.5]));
      });
    },
    snackpuncher(g) { // burger with eyes
      g.add(mesh(sph(0.5, 24, 12, 0), M('#e9a03b'), 0, 0.12, 0, 0, 0, 0, [1, 0.6, 1]));
      g.add(mesh(cyl(0.52, 0.52, 0.06, 24), M('#7bd389'), 0, -0.02, 0));
      g.add(mesh(cyl(0.5, 0.5, 0.14, 24), M('#6b3e26'), 0, -0.12, 0));
      g.add(mesh(cyl(0.49, 0.47, 0.13, 24), M('#e9a03b'), 0, -0.26, 0));
      eyes(g, 0.24, 0.36, 0.15, 0.08);
    },
    poundfighter(g) { // dumbbell
      g.add(mesh(cyl(0.06, 0.06, 1.0, 12), M('#9aa0a6', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, 0, 0, Math.PI / 2));
      [-0.4, 0.4].forEach(x => g.add(mesh(cyl(0.24, 0.24, 0.18, 8), M('#8338ec'), x, 0, 0, 0, 0, Math.PI / 2)));
    },
    subsudo(g) { // boxing glove
      g.add(mesh(sph(0.42, 20, 14), M('#e63946'), 0, 0.1, 0, 0, 0, 0, [1, 1.05, 1.1]));
      g.add(mesh(sph(0.17, 14, 10), M('#e63946'), 0.32, 0.02, 0.18));
      g.add(mesh(cyl(0.28, 0.3, 0.3, 18), M('#f1faee'), 0, -0.38, 0));
    },
    humbeat(g) { // microphone
      g.add(mesh(sph(0.26, 18, 14), M('#c0c4cc', { metalness: 0.7, roughness: 0.3 }), 0, 0.33, 0));
      g.add(mesh(cyl(0.12, 0.08, 0.6, 16), M('#ff006e'), 0, -0.1, 0));
      g.add(mesh(tor(0.14, 0.035, 8, 18), M('#222222'), 0, 0.12, 0, Math.PI / 2));
    },
    toonyloony(g) { // pencil
      g.add(mesh(cyl(0.12, 0.12, 0.85, 6), M('#ffbe0b'), 0, 0.05, 0, 0, 0, Math.PI / 2.3));
      const tip = mesh(cyl(0, 0.12, 0.25, 6), M('#f5d0a9'), 0.47, -0.17, 0, 0, 0, Math.PI / 2.3 + Math.PI); g.add(tip);
      g.add(mesh(cyl(0.12, 0.12, 0.14, 12), M('#ff8fab'), -0.45, 0.24, 0, 0, 0, Math.PI / 2.3));
    },
    vrtotoon(g) { // VR headset
      g.add(mesh(box(0.85, 0.45, 0.42), M('#f8f9fa'), 0, 0, 0));
      g.add(mesh(box(0.78, 0.38, 0.05), M('#3a0ca3', { roughness: 0.2 }), 0, 0, 0.23));
      g.add(mesh(tor(0.45, 0.05, 8, 24, Math.PI), M('#495057'), 0, 0, -0.05, Math.PI / 2, 0, 0));
    },
    imgnovella(g) { // open book
      g.add(mesh(box(0.5, 0.06, 0.7), M('#ffffff'), -0.26, 0.04, 0, 0, 0, 0.12));
      g.add(mesh(box(0.5, 0.06, 0.7), M('#ffffff'), 0.26, 0.04, 0, 0, 0, -0.12));
      g.add(mesh(box(1.1, 0.05, 0.76), M('#7209b7'), 0, -0.03, 0));
    },
    campfire(g) { // log + flame
      g.add(mesh(cyl(0.16, 0.16, 0.9, 10), M('#8d5524'), 0, -0.25, 0, 0, 0.4, Math.PI / 2));
      g.add(mesh(cyl(0.16, 0.16, 0.9, 10), M('#7a4419'), 0, -0.2, 0, 0, -0.5, Math.PI / 2));
      g.add(mesh(cyl(0, 0.3, 0.7, 10), glow('#ff7b00'), 0, 0.2, 0));
      g.add(mesh(cyl(0, 0.17, 0.42, 10), glow('#ffd000'), 0, 0.12, 0.02));
    },
    taichiplease(g) { // bamboo bundle
      [[-0.18, 0], [0.05, 0.12], [0.2, -0.08]].forEach(([x, z], i) => {
        g.add(mesh(cyl(0.09, 0.09, 1.0 - i * 0.12, 12), M('#80b918'), x, 0, z));
        g.add(mesh(cyl(0.1, 0.1, 0.04, 12), M('#55a630'), x, 0.1, z));
        g.add(mesh(cyl(0.1, 0.1, 0.04, 12), M('#55a630'), x, -0.2, z));
      });
      g.add(mesh(sph(0.12, 8, 6), M('#aacc00'), 0.28, 0.35, 0, 0, 0, 0, [1.6, 0.3, 0.7]));
    },
    reelstuber(g) { // film reel
      g.add(mesh(cyl(0.5, 0.5, 0.14, 28), M('#3d405b'), 0, 0, 0, Math.PI / 2));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(mesh(cyl(0.1, 0.1, 0.16, 14), M('#e07a5f'), Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0, Math.PI / 2)); }
      g.add(mesh(cyl(0.07, 0.07, 0.18, 12), M('#f4f1de'), 0, 0, 0, Math.PI / 2));
    },
    videoblogbuddy(g) { // webcam
      g.add(mesh(sph(0.36, 22, 16), M('#f8f9fa'), 0, 0.15, 0));
      g.add(mesh(cyl(0.16, 0.16, 0.06, 20), M('#111111'), 0, 0.15, 0.34, Math.PI / 2));
      g.add(mesh(sph(0.04, 8, 6), glow('#ff2d55'), 0.2, 0.36, 0.22));
      g.add(mesh(cyl(0.05, 0.05, 0.3, 10), M('#adb5bd'), 0, -0.3, 0));
      g.add(mesh(cyl(0.28, 0.3, 0.06, 20), M('#343a40'), 0, -0.46, 0));
    },
    hookline(g) { // fishing hook
      g.add(mesh(cyl(0.05, 0.05, 0.6, 10), M('#adb5bd', { metalness: 0.8, roughness: 0.25 }), 0.25, 0.15, 0));
      g.add(mesh(tor(0.25, 0.05, 8, 20, Math.PI * 1.25), M('#adb5bd', { metalness: 0.8, roughness: 0.25 }), 0, -0.15, 0, 0, 0, Math.PI));
      g.add(mesh(tor(0.08, 0.03, 8, 14), M('#0a66c2'), 0.25, 0.48, 0));
      g.add(mesh(sph(0.15, 14, 10), M('#ff4d6d'), -0.25, 0.05, 0));
    },
    walltracer(g) { // paint roller
      g.add(mesh(cyl(0.2, 0.2, 0.7, 18), M('#06d6a0'), 0, 0.25, 0, 0, 0, Math.PI / 2));
      g.add(mesh(cyl(0.035, 0.035, 0.5, 8), M('#adb5bd'), 0.35, 0.05, 0, 0, 0, 0.6));
      g.add(mesh(cyl(0.07, 0.07, 0.4, 12), M('#073b4c'), 0.52, -0.32, 0, 0, 0, 0.15));
    },
    makeyourownclothes(g) { // thread spool + needle
      g.add(mesh(cyl(0.38, 0.38, 0.1, 22), M('#e9c46a'), 0, 0.3, 0));
      g.add(mesh(cyl(0.38, 0.38, 0.1, 22), M('#e9c46a'), 0, -0.3, 0));
      g.add(mesh(cyl(0.3, 0.3, 0.52, 22), M('#e76f51'), 0, 0, 0));
      g.add(mesh(cyl(0.015, 0.015, 0.9, 6), M('#ced4da', { metalness: 0.9 }), 0.25, 0.1, 0.32, 0.5, 0, 0.5));
    },
    yabanana(g) { // banana from a bent torus
      g.add(mesh(tor(0.45, 0.13, 10, 22, Math.PI * 0.75), M('#ffd60a'), 0, -0.25, 0, 0, 0, Math.PI * 0.12, [1, 1, 1.1]));
      g.add(mesh(cyl(0.03, 0.05, 0.12, 8), M('#5c4033'), 0.43, -0.12, 0, 0, 0, -0.3));
    },
    oscreenplay(g) { // clapperboard
      g.add(mesh(box(0.9, 0.62, 0.08), M('#1b1b1e'), 0, -0.08, 0));
      const top = new T.Group(); top.position.set(-0.45, 0.28, 0); top.rotation.z = 0.35;
      top.add(mesh(box(0.9, 0.14, 0.08), M('#f8f9fa'), 0.45, 0.07, 0));
      for (let i = 0; i < 4; i++) top.add(mesh(box(0.1, 0.145, 0.085), M('#1b1b1e'), 0.12 + i * 0.22, 0.07, 0, 0, 0, 0.5));
      g.add(top);
      g.add(mesh(box(0.7, 0.03, 0.09), M('#f8f9fa'), 0, -0.05, 0));
    },
    littleherobooks(g) { // picture book with a star
      g.add(mesh(box(0.85, 0.75, 0.16), M('#ff7096'), 0, 0, 0));
      g.add(mesh(box(0.8, 0.7, 0.15), M('#fff8e7'), 0.03, 0, 0));
      const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.1 : 0.22, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.add(mesh(new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), M('#ffd60a'), 0, 0.03, 0.06));
    },
    perfectcast(g) { // crown
      g.add(mesh(cyl(0.42, 0.4, 0.28, 10, 1), M('#ffc300', { metalness: 0.6, roughness: 0.3 }), 0, -0.15, 0));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(mesh(cyl(0, 0.13, 0.3, 4), M('#ffc300', { metalness: 0.6, roughness: 0.3 }), Math.cos(a) * 0.36, 0.13, Math.sin(a) * 0.36)); g.add(mesh(sph(0.06, 8, 6), M('#c9184a'), Math.cos(a) * 0.41, -0.12, Math.sin(a) * 0.41)); }
    },
    funtoplan(g) { // clipboard with ticks
      g.add(mesh(box(0.7, 0.9, 0.06), M('#bc6c25'), 0, 0, 0));
      g.add(mesh(box(0.6, 0.75, 0.02), M('#fefae0'), 0, -0.04, 0.04));
      g.add(mesh(box(0.3, 0.1, 0.08), M('#adb5bd'), 0, 0.42, 0.03));
      [0.18, -0.04, -0.26].forEach((y, i) => { g.add(mesh(box(0.1, 0.1, 0.02), M(i < 2 ? '#2a9d8f' : '#dddddd'), -0.18, y, 0.06)); g.add(mesh(box(0.28, 0.04, 0.02), M('#999999'), 0.08, y, 0.06)); });
    },
    planfriday(g) { // plate with fork
      g.add(mesh(cyl(0.5, 0.42, 0.06, 28), M('#ffffff'), 0, 0, 0));
      g.add(mesh(sph(0.18, 14, 10), M('#e85d04'), -0.05, 0.08, 0, 0, 0, 0, [1.3, 0.5, 1]));
      g.add(mesh(sph(0.1, 10, 8), M('#70e000'), 0.2, 0.06, 0.1));
      g.add(mesh(box(0.05, 0.03, 0.75), M('#adb5bd', { metalness: 0.8, roughness: 0.3 }), 0.62, 0, 0));
    },
    adorablescience(g) { // flask with glowing liquid
      g.add(mesh(cyl(0.12, 0.42, 0.6, 20), M('#e0fbfc', { transparent: true, opacity: 0.55, roughness: 0.05 }), 0, -0.1, 0));
      g.add(mesh(cyl(0.12, 0.12, 0.3, 16), M('#e0fbfc', { transparent: true, opacity: 0.55, roughness: 0.05 }), 0, 0.33, 0));
      g.add(mesh(cyl(0.25, 0.4, 0.3, 20), glow('#72efdd'), 0, -0.25, 0));
      g.add(mesh(sph(0.06, 8, 6), glow('#72efdd'), 0.05, 0.6, 0)); g.add(mesh(sph(0.04, 8, 6), glow('#72efdd'), -0.06, 0.72, 0));
    },
  };

  function makeToy(app, scale) {
    const g = new T.Group();
    (B[app.key] || B.quickybricks)(g);
    const s = scale || 1; g.scale.setScalar(s);
    g.userData.app = app;
    g.userData.r = 0.55 * s;
    return g;
  }

  // ---- sphere physics: good enough for flinging toys around
  class World {
    constructor(o) {
      o = o || {};
      this.bodies = [];
      this.g = o.gravity ?? -22;
      this.bounds = o.bounds || { x: 9, z: 6 }; // half-size of the floor area
      this.floor = o.floor ?? 0;
      this.ceiling = o.ceiling ?? 60;
      this.boxes = []; // static AABBs {min:Vector3,max:Vector3}
      this.forces = []; // fn(body, dt)
      this._tmp = new T.Vector3();
    }
    add(obj, r) {
      const b = { obj, r, pos: obj.position, vel: new T.Vector3(), spin: new T.Vector3(), held: false, target: null, sleep: 0 };
      this.bodies.push(b); return b;
    }
    step(dt) {
      dt = Math.min(dt, 1 / 30);
      const sub = 3, h = dt / sub, B = this.bodies, bd = this.bounds;
      for (let s = 0; s < sub; s++) {
        for (const b of B) {
          if (b.held && b.target) { this._tmp.subVectors(b.target, b.pos).multiplyScalar(18); b.vel.lerp(this._tmp, 0.5); }
          else b.vel.y += this.g * h;
          for (const f of this.forces) f(b, h);
          b.pos.addScaledVector(b.vel, h);
          // floor
          if (b.pos.y < this.floor + b.r) {
            b.pos.y = this.floor + b.r;
            if (b.vel.y < 0) b.vel.y *= -0.42;
            if (Math.abs(b.vel.y) < 0.6) b.vel.y = 0;
            b.vel.x *= 0.985; b.vel.z *= 0.985;
            // roll: spin follows ground speed
            b.spin.set(b.vel.z, 0, -b.vel.x).divideScalar(b.r);
          } else b.spin.multiplyScalar(0.998);
          if (b.pos.y > this.ceiling) { b.pos.y = this.ceiling; b.vel.y = -Math.abs(b.vel.y) * 0.5; }
          // walls
          if (bd) {
            if (b.pos.x < -bd.x + b.r) { b.pos.x = -bd.x + b.r; b.vel.x = Math.abs(b.vel.x) * 0.6; }
            if (b.pos.x > bd.x - b.r) { b.pos.x = bd.x - b.r; b.vel.x = -Math.abs(b.vel.x) * 0.6; }
            if (b.pos.z < -bd.z + b.r) { b.pos.z = -bd.z + b.r; b.vel.z = Math.abs(b.vel.z) * 0.6; }
            if (b.pos.z > bd.z - b.r) { b.pos.z = bd.z - b.r; b.vel.z = -Math.abs(b.vel.z) * 0.6; }
          }
          // static boxes
          for (const x of this.boxes) {
            const cx = Math.max(x.min.x, Math.min(b.pos.x, x.max.x)), cy = Math.max(x.min.y, Math.min(b.pos.y, x.max.y)), cz = Math.max(x.min.z, Math.min(b.pos.z, x.max.z));
            const dx = b.pos.x - cx, dy = b.pos.y - cy, dz = b.pos.z - cz, d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < b.r * b.r && d2 > 1e-8) {
              const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, p = b.r - d;
              b.pos.x += nx * p; b.pos.y += ny * p; b.pos.z += nz * p;
              const vn = b.vel.x * nx + b.vel.y * ny + b.vel.z * nz;
              if (vn < 0) { b.vel.x -= 1.5 * vn * nx; b.vel.y -= 1.5 * vn * ny; b.vel.z -= 1.5 * vn * nz; }
            }
          }
        }
        // toy vs toy
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
          const a = B[i], c = B[j];
          const dx = c.pos.x - a.pos.x, dy = c.pos.y - a.pos.y, dz = c.pos.z - a.pos.z, rr = a.r + c.r, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= rr * rr || d2 < 1e-8) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, p = (rr - d) / 2;
          const wa = a.held ? 0 : 1, wc = c.held ? 0 : 1, tw = wa + wc || 1;
          a.pos.x -= nx * p * 2 * wa / tw; a.pos.y -= ny * p * 2 * wa / tw; a.pos.z -= nz * p * 2 * wa / tw;
          c.pos.x += nx * p * 2 * wc / tw; c.pos.y += ny * p * 2 * wc / tw; c.pos.z += nz * p * 2 * wc / tw;
          const rv = (c.vel.x - a.vel.x) * nx + (c.vel.y - a.vel.y) * ny + (c.vel.z - a.vel.z) * nz;
          if (rv < 0) {
            const j2 = -1.45 * rv / tw;
            a.vel.x -= j2 * nx * wa; a.vel.y -= j2 * ny * wa; a.vel.z -= j2 * nz * wa;
            c.vel.x += j2 * nx * wc; c.vel.y += j2 * ny * wc; c.vel.z += j2 * nz * wc;
            if (wa) a.spin.x += (Math.random() - 0.5) * -rv * 2, a.spin.z += (Math.random() - 0.5) * -rv * 2;
            if (wc) c.spin.x += (Math.random() - 0.5) * -rv * 2, c.spin.z += (Math.random() - 0.5) * -rv * 2;
          }
        }
      }
      for (const b of B) {
        const w = b.spin.length();
        if (w > 1e-4) b.obj.rotateOnWorldAxis(this._tmp.copy(b.spin).divideScalar(w), Math.min(w, 40) * dt);
        // tumbling toys slowly sit upright again when they come to rest
        if (b.pos.y <= this.floor + b.r + 0.01 && b.vel.lengthSq() < 0.05 && !b.held) {
          b.obj.quaternion.slerp(b.rest || (b.rest = b.obj.quaternion.clone().identity().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * 6)), 0.04);
        }
      }
    }
  }

    return { makeToy, World };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // The claw machine
  let run = null;
  function start(root, apps) { stop(); if (root) run = makeRun(root, apps || []); }
  function stop() { if (run) { run.dispose(); run = null; } }
  window.AFClaw = { start, stop };

  let threeLoading = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!threeLoading) threeLoading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = new URL('_/theme/three.r128.min.js?v=r128', document.baseURI).href;
      s.onload = () => window.THREE ? res(window.THREE) : rej(new Error('three.js did not load'));
      s.onerror = () => { threeLoading = null; rej(new Error('three.js did not load')); };
      document.head.appendChild(s);
    });
    return threeLoading;
  }
  function webglOk() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  function makeRun(root, apps) {
    const q = s => root.querySelector(s);
    const view = q('.af-claw-view'), canvas = q('.af-claw-canvas'), msg = q('.af-claw-msg');
    const ticket = q('.af-claw-ticket'), count = q('.af-claw-count');
    const off = []; // [target, type, fn, opts] to remove on dispose
    const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); off.push([t, type, fn, o]); };
    let alive = true, raf = 0, visible = true, io = null, ro = null, renderer = null, scene = null;
    const say = t => { if (msg) msg.textContent = t; };

    function fail() { root.classList.add('af-claw-off'); say('The claw machine needs 3D graphics, which this browser has switched off. Every app is on the shelf below.'); }
    if (!webglOk() || !canvas) { fail(); return { dispose() {} }; }

    loadThree().then(T => { if (alive) build(T); }).catch(() => { if (alive) fail(); });

    function build(T) {
      const { makeToy, World } = kit(T);
      root.classList.add('af-claw-ready');
      try { renderer = new T.WebGLRenderer({ canvas, antialias: (navigator.hardwareConcurrency || 4) > 4 }); }
      catch (e) { fail(); return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      scene = new T.Scene(); scene.background = new T.Color('#12b5a5');
      const camera = new T.PerspectiveCamera(38, 1, .1, 100);
      scene.add(new T.HemisphereLight('#ffffff', '#0b6b62', .55));
      const sun = new T.DirectionalLight('#ffffff', .7); sun.position.set(3, 12, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -.0008; scene.add(sun);
      const inner = new T.PointLight('#ffe6a8', .6, 12); inner.position.set(0, 5.2, 0); scene.add(inner);

      // cabinet
      const IX = 3.3, IZ = 2.3, TOPY = 6;
      const red = new T.MeshStandardMaterial({ color: '#e63946', roughness: .45 }), cream = new T.MeshStandardMaterial({ color: '#fff4e0', roughness: .6 });
      const gold = new T.MeshStandardMaterial({ color: '#ffd23f', roughness: .35, metalness: .3 });
      const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
      add(new T.BoxGeometry(IX * 2 + .8, 1.6, IZ * 2 + .8), red, 0, -.8, 0);
      add(new T.BoxGeometry(IX * 2, .02, IZ * 2), new T.MeshStandardMaterial({ color: '#ffd6e0', roughness: .9 }), 0, .01, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(new T.BoxGeometry(.3, TOPY, .3), gold, sx * (IX + .15), TOPY / 2, sz * (IZ + .15)));
      add(new T.BoxGeometry(IX * 2 + .8, .9, IZ * 2 + .8), red, 0, TOPY + .45, 0);
      const rail = add(new T.BoxGeometry(IX * 2, .12, .12), gold, 0, TOPY - .15, 0);
      const glass = new T.MeshStandardMaterial({ color: '#bdf5ef', transparent: true, opacity: .14, roughness: .05 });
      add(new T.BoxGeometry(IX * 2, TOPY, .04), glass, 0, TOPY / 2, -IZ).castShadow = false;
      [-1, 1].forEach(s => { add(new T.BoxGeometry(.04, TOPY, IZ * 2), glass, s * IX, TOPY / 2, 0).castShadow = false; });
      const CH = { x: -IX + .85, z: IZ - .8 };
      add(new T.BoxGeometry(1.5, 1.2, 1.3), cream, CH.x, .6, CH.z);
      add(new T.BoxGeometry(1.1, .05, .9), new T.MeshStandardMaterial({ color: '#073b3a' }), CH.x, 1.21, CH.z);
      const fl = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ color: '#0e9e90', roughness: .9 }));
      fl.rotation.x = -Math.PI / 2; fl.position.y = -1.6; fl.receiveShadow = true; scene.add(fl);

      // the claw
      const claw = new T.Group(); scene.add(claw);
      const carriage = new T.Mesh(new T.BoxGeometry(.6, .3, .6), gold); carriage.castShadow = true; scene.add(carriage);
      const cable = new T.Mesh(new T.CylinderGeometry(.025, .025, 1, 6), new T.MeshStandardMaterial({ color: '#333333' })); scene.add(cable);
      const hub = new T.Mesh(new T.CylinderGeometry(.22, .28, .3, 12), gold); hub.castShadow = true; claw.add(hub);
      const prongs = [0, 1, 2].map(i => {
        const pivot = new T.Group(); pivot.rotation.y = i / 3 * Math.PI * 2; claw.add(pivot);
        const arm = new T.Group(); arm.position.set(.2, -.1, 0); pivot.add(arm);
        const a1 = new T.Mesh(new T.BoxGeometry(.07, .55, .1), gold); a1.position.set(0, -.27, 0); a1.castShadow = true; arm.add(a1);
        const a2 = new T.Mesh(new T.BoxGeometry(.07, .3, .1), gold); a2.position.set(-.08, -.6, 0); a2.rotation.z = .6; arm.add(a2);
        return arm;
      });
      let open = 1; const setOpen = v => prongs.forEach(a => { a.rotation.z = -.15 + v * .65; });

      // the toys, one per app
      const world = new World({ bounds: { x: IX, z: IZ }, ceiling: TOPY - .6 });
      world.boxes = [{ min: new T.Vector3(CH.x - .75, -1, CH.z - .65), max: new T.Vector3(CH.x + .75, 1.2, CH.z + .65) }];
      const toys = apps.map((app, i) => {
        const g = makeToy(app, .95); scene.add(g); const b = world.add(g, g.userData.r);
        b.pos.set((Math.random() - .5) * (IX * 2 - 1.2) + .4, 1 + i * .35, (Math.random() - .5) * (IZ * 2 - 1.2) - .2); return b;
      });

      // claw state machine: idle -> aim -> down -> close -> up -> home -> release
      const C = { x: 0, z: 0, y: TOPY - .6, state: 'idle', t: 0, grabbed: null, target: null, autoDrop: false, falling: null, lastWon: null };
      const keys = {}; let pad = null, prizes = 0;
      const nameOf = b => b.obj.userData.app.name;
      function drop() { if (C.state !== 'idle' || !ticket.hidden) return; C.state = 'down'; C.t = 0; say('Dropping…'); }
      function goFor(b) { if (C.state !== 'idle' || !ticket.hidden || !b || b.won) return; C.target = { x: b.pos.x, z: b.pos.z }; C.state = 'aim'; C.autoDrop = true; say('Going for ' + nameOf(b) + '…'); }

      root.querySelectorAll('[data-claw-move]').forEach(btn => {
        const [dx, dz] = btn.getAttribute('data-claw-move').split(',').map(Number);
        on(btn, 'pointerdown', () => { pad = [dx, dz]; });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => on(btn, ev, () => { pad = null; }));
        on(btn, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (C.state === 'idle') { C.x += dx * .45; C.z += dz * .45; } } });
      });
      const btn = name => q('[data-claw="' + name + '"]');
      on(btn('drop'), 'click', drop);
      on(btn('shake'), 'click', () => {
        toys.forEach(b => { if (b !== C.grabbed && !b.won) { b.vel.y += 5 + Math.random() * 5; b.vel.x += (Math.random() - .5) * 5; b.spin.set(Math.random() * 9, 0, Math.random() * 9); } });
        say('Whoa. Everything moved.');
      });
      on(btn('lucky'), 'click', () => { const free = toys.filter(b => !b.won); goFor(free[Math.floor(Math.random() * free.length)]); });
      on(btn('again'), 'click', () => {
        ticket.hidden = true; const b = C.lastWon;
        if (b) { b.obj.visible = true; b.won = false; b.pos.set((Math.random() - .5) * 3, TOPY - 1, 0); b.vel.set(0, 0, 0); world.bodies.push(b); }
        say('Click a toy, or steer and press Drop'); btn('drop').focus();
      });
      // arrow keys and space steer the claw only while the machine has focus, so the page still scrolls normally
      on(root, 'keydown', e => {
        if (e.target.closest('a') || !ticket.hidden) return;
        if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); drop(); }
        if (/^Arrow/.test(e.key) && !e.target.closest('[data-claw-move]')) { e.preventDefault(); keys[e.key] = true; }
      });
      on(root, 'keyup', e => { keys[e.key] = false; });
      on(root, 'focusout', e => { if (!root.contains(e.relatedTarget)) for (const k in keys) keys[k] = false; });

      // click (or tap) a toy and the claw goes for it
      const ray = new T.Raycaster(), ndc = new T.Vector2();
      on(canvas, 'pointerdown', e => {
        const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
        const h = ray.intersectObjects(toys.filter(b => !b.won).map(b => b.obj), true)[0]; if (!h) return;
        let o = h.object; while (o && !o.userData.app) o = o.parent;
        goFor(toys.find(t => t.obj === o));
      });
      on(canvas, 'pointermove', e => {
        const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
        canvas.style.cursor = ray.intersectObjects(toys.filter(b => !b.won).map(b => b.obj), true).length ? 'pointer' : 'default';
      });

      function showPrize(b) {
        const a = b.obj.userData.app;
        q('[data-claw="name"]').textContent = a.name; q('[data-claw="kind"]').textContent = a.kind; q('[data-claw="line"]').textContent = a.line;
        const go = btn('go'); go.href = a.go; go.textContent = 'Play ' + a.name;
        ticket.hidden = false; go.focus({ preventScroll: true });
      }
      on(ticket, 'keydown', e => { if (e.key === 'Escape') btn('again').click(); });

      function resize() {
        const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 56 : 38;
        camera.position.set(0, 5.4, w < 600 ? 14 : 12.5); camera.lookAt(0, 2.6, 0); camera.updateProjectionMatrix();
      }
      ro = new ResizeObserver(resize); ro.observe(view); resize();
      // only draw while the machine is on screen
      io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
      io.observe(view);

      let last = performance.now();
      function tick(now) {
        raf = 0; if (!alive || !visible) return;
        const dt = Math.min((now - last) / 1000, 1 / 30); last = now; C.t += dt;
        const sp = 4 * dt;
        if (C.state === 'idle') {
          let dx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dz = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
          if (pad) { dx = pad[0]; dz = pad[1]; }
          C.x += dx * sp; C.z += dz * sp;
        } else if (C.state === 'aim') {
          const dx = C.target.x - C.x, dz = C.target.z - C.z, d = Math.hypot(dx, dz);
          if (d < .05) { C.state = 'idle'; if (C.autoDrop) { C.autoDrop = false; drop(); } } else { const s = Math.min(d, sp * 1.6); C.x += dx / d * s; C.z += dz / d * s; }
        } else if (C.state === 'down') {
          open = Math.min(1, open + dt * 3); C.y -= 4.5 * dt;
          const under = toys.filter(b => !b.won && Math.hypot(b.pos.x - C.x, b.pos.z - C.z) < .7).sort((a, b) => b.pos.y - a.pos.y)[0];
          const stopY = under ? under.pos.y + under.r + .45 : .9;
          if (C.y <= stopY) { C.y = stopY; C.state = 'close'; C.t = 0; C.under = under; }
        } else if (C.state === 'close') {
          open = Math.max(0, 1 - C.t * 2.5);
          if (C.t > .45) {
            const b = C.under;
            if (b && Math.hypot(b.pos.x - C.x, b.pos.z - C.z) < .75) { C.grabbed = b; b.held = true; b.target = new T.Vector3(); say('Got ' + nameOf(b) + '!'); }
            C.state = 'up'; C.t = 0;
          }
        } else if (C.state === 'up') {
          C.y += 4.5 * dt;
          if (C.grabbed && C.t > .5 && C.t < .52 && Math.random() < .18) { C.grabbed.held = false; C.grabbed.target = null; C.grabbed.vel.set(1, 2, 0); C.grabbed = null; say('Argh! It slipped. Try again!'); }
          if (C.y >= TOPY - .6) {
            C.y = TOPY - .6;
            if (C.grabbed) C.state = 'home';
            else { C.state = 'idle'; open = 1; if (!/^Argh/.test(msg.textContent)) say('Missed. The claw is famously rude.'); }
          }
        } else if (C.state === 'home') {
          const dx = CH.x - C.x, dz = CH.z - C.z, d = Math.hypot(dx, dz);
          if (d < .05) { C.state = 'release'; C.t = 0; } else { const s = Math.min(d, sp * 1.3); C.x += dx / d * s; C.z += dz / d * s; }
        } else if (C.state === 'release') {
          open = Math.min(1, C.t * 3);
          if (C.t > .2 && C.grabbed) { const b = C.grabbed; b.held = false; b.target = null; b.won = true; C.grabbed = null; C.falling = { b, t: 0 }; world.bodies.splice(world.bodies.indexOf(b), 1); }
          if (C.t > .5) C.state = 'idle';
        }
        C.x = Math.max(-IX + .5, Math.min(IX - .5, C.x)); C.z = Math.max(-IZ + .5, Math.min(IZ - .5, C.z));
        if (C.falling) {
          const f = C.falling; f.t += dt; f.b.pos.set(CH.x, TOPY - 1.4 - f.t * f.t * 14, CH.z); f.b.obj.rotation.y += dt * 8;
          if (f.b.pos.y < .5) { f.b.obj.visible = false; C.lastWon = f.b; C.falling = null; prizes++; count.textContent = 'Prizes: ' + prizes + ' / ' + apps.length; say('Winner!'); showPrize(f.b); }
        }
        if (C.grabbed) C.grabbed.target.set(C.x, C.y - .75, C.z);
        setOpen(open);
        claw.position.set(C.x, C.y, C.z);
        carriage.position.set(C.x, TOPY - .15, C.z); rail.position.z = C.z;
        const len = TOPY - .15 - C.y; cable.scale.y = Math.max(.01, len); cable.position.set(C.x, C.y + len / 2, C.z);
        world.step(dt);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      say('Click a toy, or steer and press Drop');
    }

    return {
      dispose() {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        off.forEach(([t, type, fn, o]) => t.removeEventListener(type, fn, o));
        if (io) io.disconnect(); if (ro) ro.disconnect();
        if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
        if (renderer) renderer.dispose();
        root.classList.remove('af-claw-ready', 'af-claw-off');
      }
    };
  }
})();
