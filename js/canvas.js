/* ============================================================
   60fps High-DPI Canvas VFX Engine
   - Twinkling starfield + 4-point cross sparkles
   - Drifting ambient stardust
   - Heart-shaped firework explosion
   - Multi-color rocket trails + firework bursts
   - Confetti popper blast + tiny flying cream envelopes w/ gold hearts
   - Champagne clink golden arc sparks
   - Grand Finale continuous confetti cascade
   ============================================================ */

export class SkyFXCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.raf = null;
    this.lastTime = 0;
    this.running = false;

    this.stars = [];
    this.particles = [];
    this.confetti = [];
    this.envelopes = [];
    this.rings = [];
    this.trails = [];
    this.confettiRain = false;

    this.handleResize = this.resize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.resize();
    this.seedStars();
    this.start();
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedStars() {
    this.stars = [];
    const count = 92;
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.9 + 0.6,
        alpha: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.6 + 0.7,
        isCross: i < 26,
        color: i % 3 === 0 ? '#ffe9b2' : i % 3 === 1 ? '#ffffff' : '#dcc6ff',
        driftY: -(Math.random() * 0.008 + 0.002),
      });
    }
  }

  clearDynamic() {
    this.particles = [];
    this.confetti = [];
    this.envelopes = [];
    this.rings = [];
    this.trails = [];
    this.confettiRain = false;
  }

  setConfettiRain(enabled) {
    this.confettiRain = enabled;
    if (enabled && this.confetti.length < 28) {
      for (let i = 0; i < 42; i++) {
        this.spawnRainConfetti(Math.random() * this.height * -0.8);
      }
    }
  }

  spawnRainConfetti(yPos = -14) {
    const colors = ['#f7d996', '#ffd2b2', '#c89bff', '#f5a3c7', '#fff2cf', '#e8b664'];
    this.confetti.push({
      x: Math.random() * this.width,
      y: yPos,
      vx: (Math.random() - 0.5) * 32,
      vy: 42 + Math.random() * 58,
      w: 5 + Math.random() * 6,
      h: 7 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      flip: Math.random() * Math.PI * 2,
      vflip: 3 + Math.random() * 4,
      life: 1,
      gravity: 12,
      isRain: true,
    });
  }

  /** Heart-shaped firework burst matching IMG_2188 */
  launchHeartFirework(nx = 0.5, ny = 0.34) {
    const cx = this.width * nx;
    const cy = this.height * ny;
    const scale = Math.min(this.width, this.height) * 0.0115;

    // Expanding soft ring
    this.rings.push({ x: cx, y: cy, r: 8, maxR: 130, color: 'rgba(255, 198, 224, 0.55)', life: 1 });

    // Heart curve points
    const pts = 58;
    for (let i = 0; i < pts; i++) {
      const t = (Math.PI * 2 * i) / pts;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const speed = 3.2 + Math.random() * 0.7;
      this.particles.push({
        x: cx,
        y: cy,
        vx: hx * scale * speed * 0.36,
        vy: hy * scale * speed * 0.36,
        color: i % 3 === 0 ? '#ffd8ea' : i % 3 === 1 ? '#ffe6a3' : '#d5a8ff',
        size: 2.3 + Math.random() * 1.4,
        life: 1,
        decay: 0.34 + Math.random() * 0.14,
        gravity: 28,
        drag: 0.96,
      });
    }

    // Golden inner spark burst
    for (let i = 0; i < 42; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 120;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? '#fff2c2' : '#f8c36e',
        size: 1.5 + Math.random() * 2,
        life: 1,
        decay: 0.52 + Math.random() * 0.32,
        gravity: 78,
        drag: 0.95,
      });
    }

    // Side golden streaks like IMG_2188
    [0.22, 0.78].forEach((sx) => {
      for (let k = 0; k < 14; k++) {
        this.particles.push({
          x: this.width * sx + (Math.random() - 0.5) * 28,
          y: this.height * (0.28 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 45,
          vy: -40 - Math.random() * 75,
          color: '#ffe29c',
          size: 1.6 + Math.random() * 1.2,
          life: 1,
          decay: 0.65 + Math.random() * 0.3,
          gravity: 110,
          drag: 0.96,
        });
      }
    });
  }

  /** Standard gorgeous radial firework burst */
  launchFirework(nx = 0.5, ny = 0.26, palette) {
    const cx = this.width * nx;
    const cy = this.height * ny;
    const colors = palette || ['#ffeaa8', '#ffb8d6', '#c59cff', '#fff8e0', '#f7b267'];

    this.rings.push({ x: cx, y: cy, r: 6, maxR: 115, color: 'rgba(255, 224, 152, 0.5)', life: 1 });

    // Outer willow ring
    const n = 54;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.08;
      const spd = 75 + Math.random() * 88;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: colors[i % colors.length],
        size: 1.8 + Math.random() * 1.8,
        life: 1,
        decay: 0.42 + Math.random() * 0.25,
        gravity: 88,
        drag: 0.955,
      });
    }

    // Inner bright cluster
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 24 + Math.random() * 58;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: '#fff8de',
        size: 1.4 + Math.random() * 1.5,
        life: 1,
        decay: 0.62 + Math.random() * 0.3,
        gravity: 60,
        drag: 0.94,
      });
    }
  }

  /** Rising rocket spark trail */
  spawnTrail(nx, nyStart, nyEnd, color = '#ffe59c') {
    this.trails.push({
      x: this.width * nx,
      y: this.height * nyStart,
      targetY: this.height * nyEnd,
      vy: -(this.height * 1.35),
      color,
      life: 1,
    });
  }

  /** Confetti popper burst + cream envelopes with gold hearts matching IMG_2196 */
  launchConfettiPopper(nx = 0.5, ny = 0.62) {
    const cx = this.width * nx;
    const cy = this.height * ny;
    const colors = ['#ffe59f', '#d9a441', '#c78cff', '#f6b3cf', '#fff6dd', '#7a3ec4'];

    for (let i = 0; i < 95; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
      const spd = 180 + Math.random() * 290;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 18,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        w: 4 + Math.random() * 6,
        h: 5 + Math.random() * 7,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        flip: Math.random() * Math.PI * 2,
        vflip: 5 + Math.random() * 6,
        life: 1,
        gravity: 245,
        isRain: false,
      });
    }

    // Tiny cream envelopes with gold heart seal!
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
      const spd = 190 + Math.random() * 190;
      this.envelopes.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        rot: (Math.random() - 0.5) * 0.9,
        vrot: (Math.random() - 0.5) * 3.5,
        scale: 0.78 + Math.random() * 0.42,
        life: 1,
      });
    }
  }

  /** Golden sparkle burst for champagne clink */
  launchClinkSparks(nx = 0.5, ny = 0.3) {
    const cx = this.width * nx;
    const cy = this.height * ny;
    this.rings.push({ x: cx, y: cy, r: 4, maxR: 88, color: 'rgba(255, 238, 178, 0.7)', life: 1 });
    for (let i = 0; i < 46; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 145;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color: i % 2 === 0 ? '#fff6ce' : '#f2c15d',
        size: 1.8 + Math.random() * 2,
        life: 1,
        decay: 0.5 + Math.random() * 0.3,
        gravity: 115,
        drag: 0.955,
      });
    }
  }

  /** Polaroid burst sparkle */
  launchLanternSpark(nx = 0.5, ny = 0.34) {
    const cx = this.width * nx;
    const cy = this.height * ny;
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 92;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? '#fff1c4' : '#f8be68',
        size: 1.5 + Math.random() * 1.8,
        life: 1,
        decay: 0.8 + Math.random() * 0.4,
        gravity: 30,
        drag: 0.94,
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt, now / 1000);
      this.draw(now / 1000);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.handleResize);
  }

  update(dt, t) {
    // Stars gently drift up
    for (const s of this.stars) {
      s.y += s.driftY * dt;
      if (s.y < -0.02) s.y = 1.02;
    }

    // Trails
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const tr = this.trails[i];
      tr.y += tr.vy * dt;
      for (let k = 0; k < 3; k++) {
        this.particles.push({
          x: tr.x + (Math.random() - 0.5) * 6,
          y: tr.y + Math.random() * 12,
          vx: (Math.random() - 0.5) * 28,
          vy: 30 + Math.random() * 50,
          color: k === 0 ? '#fff6d6' : tr.color,
          size: 1.5 + Math.random() * 1.4,
          life: 0.85,
          decay: 1.9,
          gravity: 50,
          drag: 0.94,
        });
      }
      if (tr.y <= tr.targetY) this.trails.splice(i, 1);
    }

    // Rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.r += (r.maxR - r.r) * dt * 4.2;
      r.life -= dt * 1.35;
      if (r.life <= 0) this.rings.splice(i, 1);
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Rain confetti replenish
    if (this.confettiRain && Math.random() < dt * 16) {
      this.spawnRainConfetti(-12);
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.vy += c.gravity * dt;
      c.vx *= c.isRain ? 0.996 : Math.pow(0.97, dt * 60);
      c.x += c.vx * dt + (c.isRain ? Math.sin(t * 2 + c.rot) * 14 * dt : 0);
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.flip += c.vflip * dt;
      if (!c.isRain) c.life -= dt * 0.24;
      if (c.y > this.height + 30 || c.life <= 0) {
        this.confetti.splice(i, 1);
      }
    }

    // Flying envelopes
    for (let i = this.envelopes.length - 1; i >= 0; i--) {
      const e = this.envelopes[i];
      e.vy += 170 * dt;
      e.vx *= Math.pow(0.97, dt * 60);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.rot += e.vrot * dt;
      e.life -= dt * 0.36;
      if (e.life <= 0 || e.y > this.height + 40) {
        this.envelopes.splice(i, 1);
      }
    }
  }

  draw(t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Stars & 4-point cross sparkles
    for (const s of this.stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
      const x = s.x * this.width;
      const y = s.y * this.height;
      const a = Math.max(0.08, s.alpha * twinkle);
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;

      if (s.isCross) {
        const len = s.size * (3.6 + twinkle * 2.2);
        ctx.beginPath();
        ctx.moveTo(x, y - len);
        ctx.quadraticCurveTo(x + 0.8, y - 0.8, x + len, y);
        ctx.quadraticCurveTo(x + 0.8, y + 0.8, x, y + len);
        ctx.quadraticCurveTo(x - 0.8, y + 0.8, x - len, y);
        ctx.quadraticCurveTo(x - 0.8, y - 0.8, x, y - len);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shockwave rings
    for (const r of this.rings) {
      ctx.globalAlpha = Math.max(0, r.life);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Firework spark particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Confetti rectangles
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(Math.cos(c.flip), 1);
      ctx.globalAlpha = c.isRain ? 0.88 : Math.min(1, c.life * 1.3);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // Cream love-note envelopes w/ gold heart seal
    for (const e of this.envelopes) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.scale(e.scale, e.scale);
      ctx.globalAlpha = Math.min(1, e.life * 1.5);
      ctx.fillStyle = '#fbf2db';
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 6;
      ctx.fillRect(-13, -8.5, 26, 17);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#dfcaa0';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-13, -8.5);
      ctx.lineTo(0, 1);
      ctx.lineTo(13, -8.5);
      ctx.stroke();
      ctx.fillStyle = '#dba341';
      ctx.beginPath();
      ctx.arc(0, 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }
}
