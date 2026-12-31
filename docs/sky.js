/* Midnight over water. All geometry is in CSS pixels; the canvas stays transparent. */
(() => {
  'use strict';
  const sky = document.getElementById('sky');
  const ctx = sky?.getContext('2d', { alpha: true });
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => (n = clamp(n), n * n * (3 - 2 * n));
  function random(seed) {
    let state = seed >>> 0;
    return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  }
  const surface = (width, height = width) => {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  };
  // A few precomputed optical glints are shared by all the sparks.
  function palette(trail, body, tip) {
    const glow = surface(96), g = glow.getContext('2d');
    const light = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [stop, color] of [[0, tip], [.07, body + 'ed'], [.22, trail + '71'],
                                 [.48, trail + '23'], [1, trail + '00']]) {
      light.addColorStop(stop, color);
    }
    g.fillStyle = light;
    g.fillRect(0, 0, 96, 96);
    const star = surface(96), s = star.getContext('2d');
    s.drawImage(glow, 0, 0);
    s.translate(48, 48);
    s.fillStyle = tip;
    for (let i = 0; i < 4; i++) {
      s.beginPath();
      s.moveTo(-3.8, 0);
      s.quadraticCurveTo(-.7, -5, 0, i % 2 ? -29 : -46);
      s.quadraticCurveTo(.7, -5, 3.8, 0);
      s.fill();
      s.rotate(Math.PI / 2);
    }
    return { trail, body, tip, glow, star };
  }
  const gold = palette('#ffad59', '#ffce83', '#fff8d9');
  const pink = palette('#ff669c', '#ffadc6', '#ffe5e9');
  const lilac = palette('#ad78ff', '#dec2ff', '#fcf2ff');
  const ice = palette('#6ab7ff', '#aee3ff', '#f5ffff');
  const themes = [[gold, pink], [lilac, pink], [pink, gold], [gold, ice], [lilac, ice]];
  const background = surface(1);
  const points = [], cinders = [], shells = [];
  let w = 0, h = 0, mobile = false, water = .77;
  let running = !reduced.matches, raf = 0, last = 0, t = 0, next = 2.05, serial = 0;
  let finaleUntil = -1;
  const glint = (texture, x, y, r, alpha) => {
    if (alpha <= .002 || r < .25) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(texture, x - r, y - r, 2 * r, 2 * r);
  };

  function starlight() {
    const rand = random(317);
    background.width = sky.width;
    background.height = sky.height;
    const b = background.getContext('2d');
    b.scale(sky.width / w, sky.height / h);
    points.length = cinders.length = 0;
    const n = Math.min(1050, 120 + Math.floor(w * h / 1510));
    for (let i = 0; i < n; i++) {
      const x = rand() * w, y = rand() * h * water;
      const quiet = mobile ? y < .31 * h : (x < .47 * w && y > .15 * h);
      const p = [lilac, ice, gold, gold][i % 4];
      const r = .22 + .8 * rand() ** 4;
      const a = (.23 + .63 * rand()) * (quiet ? .51 : 1) * (1 - .55 * y / h);
      b.globalAlpha = a;
      b.fillStyle = p.tip;
      b.beginPath();
      b.arc(x, y, r, 0, TAU);
      b.fill();
      if (i % 9 === 0) {
        points.push({x, y, a, phase: rand() * TAU, speed: .56 + rand() * 1.3,
          image: !quiet && i % 36 === 0 ? p.star : p.glow, r: (quiet ? 2.2 : 3.7) + r * 5.5});
      }
    }
    for (let k = 0; k < (mobile ? 18 : 34); k++) {
      cinders.push({x: rand(), y: rand(), wind: rand() * TAU,
        speed: .009 + rand() * .012, r: 1.4 + 3.3 * rand()});
    }
  }

  // Project three concentric shells. The outermost breaks into slow golden willow tips.
  function shell(at, side, variant, colors, scale = 1) {
    const rand = random(62479 + ++serial * 173);
    const petals = [], ripples = [];
    const n = Math.floor((mobile ? 62 : 98) * Math.sqrt(scale));
    for (let i = 0; i < n; i++) {
      const angle = (i * .61803398875 + rand() * .009) * TAU;
      const ring = i % 8;
      const distance = ring < 4 ? .86 + .17 * rand() : ring < 7 ?
        .48 + .365 * rand() : .16 + .34 * rand();
      const life = 2.68 + .89 * rand() - (1 - distance) * .69;
      petals.push({
        dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance * .97,
        curl: (rand() - .5) * .145, speed: 2.7 + rand() * 1.16,
        color: colors[ring === 7 || rand() < .104 ? 1 : 0],
        life, seed: rand() * TAU, bright: .55 + rand() * .45,
        drop: .26 + rand() * .265, width: .45 + .5 * rand()
      });
    }
    for (let i = 0; i < 31; i++) {
      const q = (i + rand()) / 31;
      ripples.push({q, drift: (rand() - .5) * .48, size: .024 + rand() * .119,
        phase: rand() * TAU});
    }
    shells.push({at, side, variant, colors, scale, petals, ripples,
      phase: rand() * TAU, lean: (rand() - .5) * .26});
  }
  function paintShell(s) {
    const age = t - s.at;
    if (age < -.74 || age > 3.65) return;
    const [p] = s.colors;
    const left = s.side < 0;
    const sites = mobile ?
      [[.164, .394, .831, .444], [.233, .468, .852, .367], [.119, .549, .877, .551]] :
      [[.528, .242, .89, .336], [.56, .392, .839, .192], [.478, .142, .935, .502]];
    const [x1, y1, x2, y2] = sites[s.variant];
    const cx = w * (left ? x1 : x2), cy = h * (left ? y1 : y2);
    const r = s.scale * (mobile ? Math.min(w * .155, h * .087) : Math.min(w * .09, h * .158));
    const drift = r * .023 * age;
    if (age < 0) {
      const progress = 1 + age / .74;
      const len = Math.min(2.23 * r, (water * h - cy) * .77);
      for (let i = 0; i < 17; i++) {
        const u = progress - .018 * i;
        if (u < 0) break;
        const x = cx + r * (1 - u) * (s.lean + .017 * Math.sin(u * 31));
        const y = cy + len * (1 - u) ** 1.7;
        glint(p.glow, x, y, i ? 2.3 : 6.5, (1 - i / 17) ** 2 * .62);
      }
      return;
    }
    const flare = Math.exp(-age * 4);
    glint(p.glow, cx, cy, r * 1.62, .145 * (1 - smooth((age - 1) / 2.1)));
    glint(p.glow, cx, cy, r * (.15 + .55 * flare), .055 + .86 * flare);
    glint(p.star, cx, cy, 11 + 12 * flare, .92 * Math.exp(-age * 2.6));

    for (let i = 0; i < s.petals.length; i++) {
      const a = s.petals[i], u = age / a.life;
      if (u >= 1) continue;
      const alpha = a.bright * (1 - smooth((u - .41) / .59));
      const plume = 1 - Math.exp(-a.speed * u * 1.72);
      const x = cx + drift + r * (a.dx * plume + a.curl * u * u);
      const y = cy + r * (a.dy * plume + a.drop * u * u);
      const lifetime = Math.min(.15 + .20 * u + (i % 3) * .048, u);
      const flicker = .71 + .29 * Math.sin(23 * age + a.seed);
      const bright = alpha * flicker;
      const color = a.color;
      // Tapering, gravity-bent trails. Gaps mimic a string of incandescent fragments.
      let px = x, py = y;
      ctx.lineWidth = a.width * (mobile ? .84 : 1);
      for (let j = 1; j <= 7; j++) {
        const fraction = j / 7;
        const v = u - fraction * lifetime;
        const len = 1 - Math.exp(-a.speed * v * 1.72);
        const tx = cx + drift * (v / (u || 1)) + r * (a.dx * len + a.curl * v * v);
        const ty = cy + r * (a.dy * len + a.drop * v * v);
        if (i % 4 !== 1 || j % 3 !== 2) {
          ctx.strokeStyle = j < 3 ? color.body : color.trail;
          ctx.globalAlpha = alpha * (.85 - .106 * j) * flicker;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
        if ((i + j) % 3 === 0) {
          const k = (1 - fraction) * alpha * (.6 + .4 * Math.cos(age * 16 + j + a.seed));
          ctx.fillStyle = color.tip;
          ctx.globalAlpha = k;
          ctx.fillRect(tx + Math.sin(a.seed + 8 * j) * 1.6, ty + Math.cos(a.seed * j) * 1.5, 1, 1);
        }
        px = tx; py = ty;
      }
      glint(color.glow, x, y, (mobile ? 3.9 : 5.1) * a.width, bright * .82);
      const size = (.72 + .84 * bright) * (mobile ? .83 : 1);
      ctx.fillStyle = color.tip;
      ctx.globalAlpha = bright;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
      if (i % 11 === 0) glint(color.star, x, y, 8.8, bright ** 3);
    }

    const shine = .07 + .42 * flare + .25 * (1 - smooth((age - .95) / 2.5));
    ctx.fillStyle = p.body;
    for (const wave of s.ripples) {
      const x = cx + r * (wave.drift + .047 * Math.sin(3 * t + wave.phase));
      const y = h * (water + .015 + .19 * wave.q ** 1.48);
      const wide = wave.size * r * (1 + .43 * Math.sin(4 * t + wave.phase));
      ctx.globalAlpha = shine * (1 - wave.q) * (.59 + .4 * Math.cos(6 * t + wave.phase));
      ctx.fillRect(x - wide / 2, y, wide, .64 + .44 * wave.q);
    }
  }

  function paint() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(background, 0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const a of points) {
      const shine = .5 + .5 * Math.sin(a.phase + t * a.speed);
      glint(a.image, a.x, a.y, a.r * (.7 + .44 * shine), a.a * shine);
    }
    for (const a of cinders) {
      const q = (a.y + t * a.speed) % 1;
      const x = a.x * w + 12 * Math.sin(a.wind + t * .33);
      const y = (.932 - .45 * q) * h;
      glint(gold.glow, x, y, a.r, .63 * Math.sin(Math.PI * q) ** 2);
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      if (t - shells[i].at > 3.65) shells.splice(i, 1);
      else paintShell(shells[i]);
    }
  }

  function size() {
    const box = sky.getBoundingClientRect();
    w = Math.max(1, Math.round(box.width || innerWidth));
    h = Math.max(1, Math.round(box.height || innerHeight));
    mobile = w < 800 && h > w;
    water = mobile ? .78 : .77;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2550000 / (w * h)));
    sky.width = Math.ceil(w * dpr);
    sky.height = Math.ceil(h * dpr);
    ctx.setTransform(sky.width / w, 0, 0, sky.height / h, 0, 0);
    ctx.lineCap = 'round';
    starlight();
    paint();
  }

  let cycle = 0;
  function frame(now) {
    raf = 0;
    if (!running || document.hidden) return;
    if (!last || now - last >= 1000 / 33) {
      if (last) t += Math.min(.1, (now - last) / 1000);
      last = now;
      if (t >= next) {
        const side = cycle % 2 ? 1 : -1;
        const variant = [1, 1, 0, 2, 2, 0][cycle % 6];
        shell(t + .74, side, variant, themes[(cycle * 3 + 1) % themes.length],
              variant === 2 ? .63 : cycle % 3 === 1 ? .895 : 1);
        next = t + [1.95, 2.32, 1.77, 2.21][cycle % 4];
        cycle++;
      }
      paint();
    }
    raf = requestAnimationFrame(frame);
  }

  function restart() {
    if (raf) cancelAnimationFrame(raf);
    raf = last = 0;
    if (running && !document.hidden) raf = requestAnimationFrame(frame);
  }
  window.setSkyMotion = enabled => {
    running = !!enabled;
    restart();
  };
  window.celebrate = () => {
    if (running && t < finaleUntil) return;
    shells.length = 0;
    if (!running) {
      shell(t - .91, -1, 0, themes[0], 1.08);
      shell(t - .61, 1, 0, themes[1], 1.12);
      shell(t - .88, 1, 1, themes[0], .66);
      shell(t - .73, -1, 2, themes[1], .62);
    } else {
      const cue = [[-.12,-1,0,0,1.11], [.21,1,0,1,1.06], [.86,1,1,0,.66],
                   [1.13,-1,2,2,.64], [1.82,1,2,3,.73], [2.18,-1,1,4,1],
                   [2.64,1,0,0,1], [2.67,-1,0,2,.9]];
      for (const [delay, side, site, theme, scale] of cue) shell(t + delay, side, site, themes[theme], scale);
      finaleUntil = t + 4.8;
    }
    next = t + 4.8;
    paint();
  };

  sky.style.pointerEvents = 'none';
  size();
  shell(-1.08, -1, 0, themes[0], 1.02);
  shell(-.72, 1, 0, themes[1], .97);
  shell(-1.53, 1, 1, themes[0], .53);
  paint();
  addEventListener('resize', size, { passive: true });
  document.addEventListener('visibilitychange', restart);
  reduced.addEventListener?.('change', e => window.setSkyMotion(!e.matches));
  restart();
})();
