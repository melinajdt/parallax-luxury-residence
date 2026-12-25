
    // ═══════════════════════════════════════════════════════════════════
    // UNIFIED CONFIGURATION & GLOBALS
    // ═══════════════════════════════════════════════════════════════════
    const cfg = {
      ease: 'cubic-bezier(.19, 1, .22, 1)',
      reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      isDeskop: () => window.innerWidth > 900,
    };

    // Utility
    const util = {
      clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
      prog: (y, a, b) => b === a ? 1 : util.clamp((y - a) / (b - a), 0, 1),
      absTop: el => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; },
      kidsOf: (r, t) => r ? Array.prototype.filter.call(r.children, c => c.tagName === t) : [],
      absX: el => { let x = 0, n = el; while (n && n !== document) { x += n.offsetLeft || 0; n = n.offsetParent; } return x; },
    };

    // ═══════════════════════════════════════════════════════════════════
    // MENU SYSTEM
    // ═══════════════════════════════════════════════════════════════════
    const menu = {
      hamburger: document.querySelector('.hamburger'),
      overlay: document.querySelector('.menu-overlay'),
      logo: document.querySelector('.logo'),
      lines: document.querySelectorAll('.hamburger span'),
      collection: document.querySelector('.collection'),
      exclusive: document.querySelector('.exclusive'),
      open: false,
      headerColor: '',

      init() {
        this.hamburger.addEventListener('click', () => this.toggle());
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && this.open) this.toggle();
        });
        document.querySelectorAll('.menu-list a').forEach(a => {
          a.addEventListener('click', () => this.toggle());
        });
        window.addEventListener('scroll', () => this.updateHeaderColor(), { passive: true });
      },

      toggle() {
        this.open = !this.open;
        this.hamburger.classList.toggle('active', this.open);
        this.overlay.classList.toggle('open', this.open);
        this.logo.classList.toggle('hide', this.open);
        this.updateHeaderColor();
      },

      updateHeaderColor() {
        const overLight = [this.collection, this.exclusive].some(s => {
          const r = s.getBoundingClientRect();
          return r.top <= 45 && r.bottom >= 45;
        });
        const color = (overLight && !this.open) ? '#171717' : '#ffffff';
        if (color === this.headerColor) return;
        this.headerColor = color;
        this.logo.style.color = color;
        this.lines.forEach(l => l.style.backgroundColor = color);
      }
    };
    menu.init();

    // ═══════════════════════════════════════════════════════════════════
    // REVEAL OBSERVER
    // ═══════════════════════════════════════════════════════════════════
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revealObs.unobserve(en.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

    // ═══════════════════════════════════════════════════════════════════
    // COLLECTION ROW SCALE
    // ═══════════════════════════════════════════════════════════════════
    const collRow = {
      row: document.querySelector('.collection-row'),
      vh: 0,
      rowCenter: 0,
      maxScale: 1,
      target: 0,
      current: 0,

      measure() {
        this.vh = window.innerHeight;
        this.rowCenter = util.absTop(this.row) + this.row.offsetHeight / 2;
        this.maxScale = Math.min(1.45, (window.innerWidth * 0.98) / this.row.offsetWidth);
        this.maxScale = Math.max(1, this.maxScale);
        this.onScroll();
      },

      onScroll() {
        const startY = this.rowCenter - this.vh;
        const endY = this.rowCenter - this.vh * 0.4;
        this.target = util.clamp((window.scrollY - startY) / (endY - startY), 0, 1);
      },

      tick() {
        this.current += (this.target - this.current) * 0.09;
        if (Math.abs(this.target - this.current) < 0.0005) this.current = this.target;
        const scale = 1 + (this.maxScale - 1) * this.current;
        this.row.style.transform = `scale(${scale.toFixed(4)})`;
        this.row.style.setProperty('--p', this.current.toFixed(4));
        requestAnimationFrame(() => this.tick());
      }
    };

    collRow.measure();
    collRow.tick();
    window.addEventListener('scroll', () => collRow.onScroll(), { passive: true });
    window.addEventListener('resize', () => collRow.measure());

    // ═══════════════════════════════════════════════════════════════════
    // EXCLUSIVE PARALLAX
    // ═══════════════════════════════════════════════════════════════════
    const exclusive = {
      section: document.getElementById('exclusive'),
      init() {
        if (!this.section) return;
        const text = this.section.querySelector('.ex-text');
        const script = this.section.querySelector('.ex-script');

        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) {
            text.classList.add('in');
            script.classList.add('in');
            io.disconnect();
          }
        }, { threshold: 0.3 });
        io.observe(this.section);
      }
    };
    exclusive.init();

    // ═══════════════════════════════════════════════════════════════════
    // VIDEO PARALLAX REVEAL
    // ═══════════════════════════════════════════════════════════════════
    const videoParallax = {
      section: document.getElementById('videoParallax'),
      init() {
        if (!this.section) return;
        const title = this.section.querySelector('.vp-title');
        const label = this.section.querySelector('.vp-label');

        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) {
            title.classList.add('in');
            label.classList.add('in');
            io.disconnect();
          }
        }, { threshold: 0.4 });
        io.observe(this.section);
      }
    };
    videoParallax.init();

    // ═══════════════════════════════════════════════════════════════════
    // EVOKING TEXT REVEAL + PARALLAX
    // ═══════════════════════════════════════════════════════════════════
    const evoking = {
      section: document.getElementById('evoking'),
      init() {
        if (!this.section) return;
        const title = this.section.querySelector('.ev-title');
        const desc = this.section.querySelector('.ev-desc');
        const imgWrap = this.section.querySelector('.ev-img-wrap');

        const revealIO = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) {
            title.classList.add('in');
            desc.classList.add('in');
            revealIO.disconnect();
          }
        }, { threshold: 0.25 });
        revealIO.observe(this.section);

        let ticking = false;
        const updateParallax = () => {
          if (!cfg.isDeskop()) {
            imgWrap.style.transform = '';
            title.style.transform = '';
            desc.style.transform = '';
            ticking = false;
            return;
          }

          const rect = this.section.getBoundingClientRect();
          const prog = util.clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1);

          imgWrap.style.transform = `translateY(${(prog - 0.5) * 30}px)`;
          title.style.transform = `translateY(${(prog - 0.5) * 20}px)`;
          desc.style.transform = `translateY(${(prog - 0.5) * 15}px)`;
          ticking = false;
        };

        const requestUpdate = () => {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateParallax);
          }
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate);
        updateParallax();
      }
    };
    evoking.init();

    // ═══════════════════════════════════════════════════════════════════
    // SUBLIME REVEAL + PARALLAX
    // ═══════════════════════════════════════════════════════════════════
    const sublime = {
      section: document.querySelector('.pc-sublime'),
      init() {
        if (!this.section) return;
        const media = this.section.querySelector('.pc-sublime__media');
        const content = this.section.querySelector('.pc-sublime__content');
        if (!media || !content) return;

        if (cfg.reduceMotion) {
          this.section.classList.add('is-visible');
          return;
        }

        let revealTimer;
        const revealObs = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          revealTimer = window.setTimeout(() => {
            this.section.classList.add('is-visible');
          }, 400);
          revealObs.disconnect();
        }, { threshold: 0.25 });
        revealObs.observe(this.section);

        let ticking = false;
        const updateParallax = () => {
          const rect = this.section.getBoundingClientRect();
          const prog = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));

          media.style.setProperty('--pc-image-y', `${(prog - 0.5) * -45}px`);
          content.style.setProperty('--pc-copy-y', `${(prog - 0.5) * 18}px`);
          ticking = false;
        };

        const requestUpdate = () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(updateParallax);
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate);
        updateParallax();
      }
    };
    sublime.init();

    // ═══════════════════════════════════════════════════════════════════
    // SEC5 - TENETS HORIZONTAL SCROLL ENGINE
    // ═══════════════════════════════════════════════════════════════════
    (function () {
      const section = document.querySelector('.sec5');
      const bus = document.querySelector('.bus');
      const strip = document.querySelector('.bus2');
      if (!section || !bus || !strip) return;

      document.body.style.overflowX = 'clip';

      let spacer = document.getElementById('sec5-runway');
      if (!spacer) {
        spacer = document.createElement('div');
        spacer.id = 'sec5-runway';
        section.appendChild(spacer);
      }

      const fig = section.querySelector('figure');

      const WIDTHS = { div1:1600, div2:1600, div3:800, div4:700, div5:1600, div6:1600, div7:1600, div8:700, div9:1400, div10:1600, div11:700, div12:1600 };

      Array.prototype.forEach.call(strip.children, c => {
        c.style.flex = '0 0 auto';
        if (getComputedStyle(c).position === 'static') c.style.position = 'relative';
        if (getComputedStyle(c).minWidth === 'auto') {
          const w = WIDTHS[c.className.replace(/\s/g, '').split(',')[0]];
          if (!w && c.classList.contains('p')) { c.style.minWidth = '410px'; c.style.width = '410px'; }
          else if (w) { c.style.minWidth = w + 'px'; c.style.width = w + 'px'; }
        }
      });

      const DEFS = [
        { root: '.div1', spanRgb: '0,0,0', spanMax: [0.116, 1], pRgb: '0,0,0', pMax: 0.452 },
        { root: '.div3', spanRgb: '0,0,0', spanMax: [0.116, 1], pRgb: '0,0,0', pMax: 0.452 },
        { root: '.div5', spanRgb: '0,0,0', spanMax: [0.116, 1], pRgb: '0,0,0', pMax: 0.452 },
        { root: '.div9', spanRgb: '0,0,0', spanMax: [1, 1], pRgb: '0,0,0', pMax: 1 },
        { root: '.div10', spanRgb: '255,255,255', spanMax: [1, 1], pRgb: null, pMax: null },
        { root: '.div12', spanRgb: '255,255,255', spanMax: [1, 1], pRgb: '255,255,255', pMax: 1 }
      ];

      let items = [];

      function collect() {
        items = [];
        DEFS.forEach(d => {
          const root = strip.querySelector(d.root);
          if (!root) return;

          util.kidsOf(root, 'SPAN').forEach((s, i) => {
            const mx = d.spanMax && (d.spanMax[i] != null ? d.spanMax[i] : d.spanMax[d.spanMax.length - 1]);
            if (mx != null) items.push({ el: s, rgb: d.spanRgb, max: mx });
          });

          if (d.pMax != null) {
            const ps = util.kidsOf(root, 'P');
            if (ps[0]) items.push({ el: ps[0], rgb: d.pRgb, max: d.pMax });
          }
        });

        strip.querySelectorAll('span, p').forEach(el => {
          if (!items.find(it => it.el === el)) {
            const m = getComputedStyle(el).color.match(/([\d.]+)\s*\)$/);
            const a = m ? parseFloat(m[1]) : 1;
            if (a > 0) return;
            items.push({ el, rgb: '0,0,0', max: 1 });
          }
        });

        items.forEach(it => { it.x = util.absX(it.el); });
      }

      let V = 0, S = 0, MAX = 0, T = {};
      const TAIL = 0, HOLD = 1.30, WITH_CARD = true, IMG_FADE = 0.60;

      function measure() {
        V = window.innerHeight;
        S = section.offsetTop;
        MAX = Math.max(0, strip.scrollWidth - strip.clientWidth);

        T.imgIn = S - V * IMG_FADE;
        T.imgReady = S;
        T.holdEnd = S + V * HOLD;

        if (WITH_CARD) {
          T.card0 = T.holdEnd;
          T.card1 = T.card0 + V * 0.70;
          T.cardOut = T.card1 + V * 0.35;
          T.open0 = T.cardOut + V * 0.10;
        } else {
          T.cardOut = T.holdEnd;
          T.open0 = T.holdEnd;
        }

        T.open1 = T.open0 + V * 0.70;
        T.h0 = T.open1;
        T.h1 = T.h0 + MAX;

        spacer.style.height = Math.max(V, (T.h1 - S) + TAIL * V) + 'px';

        collect();
        update();
      }

      function update() {
        const y = window.scrollY || window.pageYOffset || 0;

        // Image
        if (fig) {
          const fp = util.prog(y, T.imgIn, T.imgReady);
          fig.style.opacity = String(fp.toFixed(3));
          fig.style.transform = `scale(${(0.94 + 0.06 * fp).toFixed(4)})`;
          fig.style.transformOrigin = 'center center';
        }

        // Bus Card
        if (!WITH_CARD) {
          bus.style.opacity = '0';
        } else if (y <= T.card0) {
          bus.style.opacity = '0';
          bus.style.top = '80%';
          bus.style.width = '500px';
          bus.style.height = '650px';
          bus.style.transform = 'translate(-50%, -50%) scale(1)';
        } else if (y <= T.card1) {
          const p = util.prog(y, T.card0, T.card1);
          bus.style.visibility = 'visible';
          bus.style.opacity = String(Math.min(1, p * 2).toFixed(3));
          bus.style.top = (80 - 30 * p).toFixed(2) + '%';
          bus.style.width = (500 + (window.innerWidth - 500) * p).toFixed(1) + 'px';
          bus.style.height = (650 + (window.innerHeight - 650) * p).toFixed(1) + 'px';
          bus.style.transform = 'translate(-50%, -50%) scale(1)';
        } else if (y <= T.cardOut) {
          const f = util.prog(y, T.card1, T.cardOut);
          bus.style.opacity = String(Math.max(0, 1 - f).toFixed(3));
          bus.style.top = '50%';
          bus.style.width = window.innerWidth + 'px';
          bus.style.height = window.innerHeight + 'px';
          bus.style.transform = `translate(-50%, -50%) scale(${(1 + f * 1.2).toFixed(3)})`;
        } else {
          bus.style.opacity = '0';
        }

        // Strip scale
        const sc = util.prog(y, T.open0, T.open1);
        strip.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(4)})`;
        strip.style.visibility = sc <= 0 ? 'hidden' : 'visible';
        strip.style.pointerEvents = sc <= 0 ? 'none' : 'auto';

        // Horizontal scroll
        const sl = MAX * util.prog(y, T.h0, T.h1);
        if (Math.abs(strip.scrollLeft - sl) > 0.5) strip.scrollLeft = sl;

        // Text colors
        const w = strip.clientWidth;
        if (!w) return;
        const off = strip.scrollLeft;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const vx = it.x - off;
          const q = util.clamp((w * 0.85 - vx) / (w * 0.30), 0, 1);
          it.el.style.color = `rgba(${it.rgb}, ${(it.max * q).toFixed(3)})`;
        }
      }

      let queued = false;
      function rq() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; update(); });
      }

      window.addEventListener('scroll', rq, { passive: true });
      window.addEventListener('resize', measure);
      window.addEventListener('load', measure);
      measure();
      setTimeout(measure, 800);
    })();







    /* ═══════════════════════════════════════════════════════════════════
   FOOTER
 
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ft = document.getElementById('ftContact');
  if (!ft) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  
  var yr = document.getElementById('ftYear');
  if (yr) yr.textContent = String(new Date().getFullYear());

  var topBtn = document.getElementById('ftTop');
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

 
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { ft.classList.add('is-in'); io.disconnect(); }
      });
    }, { threshold: 0.18 });
    io.observe(ft);
  } else {
    ft.classList.add('is-in');
  }

  /* ═══════════════════════════════════════════════════════════════════
     1) 
     ═══════════════════════════════════════════════════════════════════ */
  var card = document.getElementById('ftCard');
  if (card && !reduce) {
    var tx = 0, ty = 0, cx = 0, cy = 0, gx = 0, gy = 0, active = false;

    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      ty = clamp((px - 0.5) * 26, -13, 13);
      tx = clamp((0.5 - py) * 18, -9, 9);
      gx = clamp((px - 0.5) * 90, -50, 50);
      gy = clamp((py - 0.5) * 90, -50, 50);
      active = true;
    });

    card.addEventListener('pointerleave', function () {
      tx = ty = gx = gy = 0; active = false;
    });

    (function loop() {
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      if (active || Math.abs(cx) > 0.01 || Math.abs(cy) > 0.01) {
        card.style.setProperty('--rx', cx.toFixed(3));
        card.style.setProperty('--ry', cy.toFixed(3));
        card.style.setProperty('--gx', gx.toFixed(1));
        card.style.setProperty('--gy', gy.toFixed(1));
      }
      requestAnimationFrame(loop);
    })();
  }

 
  var cv = document.getElementById('ftPrism');
  if (!cv || !cv.getContext) return;

  var ctx = cv.getContext('2d');
  var N = 8, TAU = Math.PI * 2;
  var W = 0, H = 0, DPR = 1;

  
  function ring(rad, y, ph) {
    var p = [], i;
    for (i = 0; i < N; i++) {
      var a = ph + (i / N) * TAU;
      p.push([Math.cos(a) * rad, y, Math.sin(a) * rad]);
    }
    return p;
  }

  var tableR  = ring(0.50, -0.44, 0);                 // 0 .. N-1
  var girdleA = ring(1.00, -0.12, 0);                 // N .. 2N-1
  var girdleB = ring(0.97,  0.08, 0);                 // 2N .. 3N-1
  var culet   = [[0, 1.18, 0]];                       // 3N

  var VERTS = tableR.concat(girdleA, girdleB, culet);
  var CULET = VERTS.length - 1;
  var nT = 0, nG = N, nGB = N * 2;

  
  var FACES = [];
  var i, j;
  var tableIdx = [];
  for (i = 0; i < N; i++) tableIdx.push(i);
  FACES.push(tableIdx);                                       

  for (i = 0; i < N; i++) {                                
    j = (i + 1) % N;
    FACES.push([nT + i, nT + j, nG + j, nG + i]);
  }
  for (i = 0; i < N; i++) {                                  
    j = (i + 1) % N;
    FACES.push([nG + i, nG + j, nGB + j, nGB + i]);
  }
  for (i = 0; i < N; i++) {                                   
    j = (i + 1) % N;
    FACES.push([nGB + i, nGB + j, CULET]);
  }

  FACES.forEach(function (f) { f.tone = 0.82 + Math.random() * 0.36; });

 
  var yaw = 0.6, pitch = -0.32, spin = 0.0042;
  var tYaw = 0, tPitch = 0;           
  var sparks = [];
  var running = true, rafId = 0;

  var GOLD = [185, 169, 138], PALE = [244, 241, 235];

  function resize() {
    var r = cv.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  
  var CAM = 4.2, SCALE = 1;

  function project(v, sy, cy, sp, cp) {
    var x = v[0], y = v[1], z = v[2];
    var x1 = x * cy - z * sy;
    var z1 = x * sy + z * cy;
    var y2 = y * cp - z1 * sp;
    var z2 = y * sp + z1 * cp;
    var f = CAM / (CAM + z2);
    return {
      x: W / 2 + x1 * f * SCALE,
      y: H / 2 + y2 * f * SCALE,
      z: z2
    };
  }

  function norm(a, b, c) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    var l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l];
  }

 
  function draw() {
    ctx.clearRect(0, 0, W, H);

    var sy = Math.sin(yaw), cy = Math.cos(yaw);
    var sp = Math.sin(pitch), cp = Math.cos(pitch);
    SCALE = Math.min(W, H) * 0.30;

   
    var pv = new Array(VERTS.length);
    for (var k = 0; k < VERTS.length; k++) pv[k] = project(VERTS[k], sy, cy, sp, cp);


    var items = [];
    for (var fi = 0; fi < FACES.length; fi++) {
      var f = FACES[fi], idx = f, zz = 0, m;
      for (m = 0; m < f.length; m++) zz += pv[f[m]].z;
      zz /= f.length;

      var a = VERTS[idx[0]], b = VERTS[idx[1]], c = VERTS[idx[2]];
      var n = norm(a, b, c);

      var lx = -0.42, ly = -0.66, lz = -0.62;
      var lam = Math.max(0, -(n[0] * lx + n[1] * ly + n[2] * lz));

      
      var hx = lx, hy = ly, hz = lz - 1;
      var hl = Math.hypot(hx, hy, hz) || 1;
      var ndh = Math.max(0, -(n[0] * hx / hl + n[1] * hy / hl + n[2] * hz / hl));
      var spec = Math.pow(ndh, 22);

      items.push({ f: f, z: zz, lam: lam, spec: spec, tone: f.tone, pv: null });
      items[items.length - 1].pts = f.map(function (ix) { return pv[ix]; });
    }

   
    items.sort(function (p, q) { return q.z - p.z; });

    for (var ii = 0; ii < items.length; ii++) {
      var it = items[ii], pts = it.pts;
      var back = it.z > 0.05;                       /* وجه‌های پشتِ سنگ */
      var alpha = back ? 0.05 + it.lam * 0.06 : 0.16 + it.lam * 0.30;
      alpha *= it.tone;

      var w = it.spec * (back ? 0.25 : 1);
      var cr = Math.round(GOLD[0] + (255 - GOLD[0]) * w);
      var cg = Math.round(GOLD[1] + (255 - GOLD[1]) * w);
      var cb = Math.round(GOLD[2] + (255 - GOLD[2]) * w);

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (m = 1; m < pts.length; m++) ctx.lineTo(pts[m].x, pts[m].y);
      ctx.closePath();

      ctx.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + alpha.toFixed(3) + ')';
      ctx.fill();

      ctx.lineWidth = back ? 0.5 : 0.8;
      ctx.strokeStyle = 'rgba(' + PALE[0] + ',' + PALE[1] + ',' + PALE[2] + ',' +
                        (back ? 0.05 : 0.10 + it.lam * 0.18 + w * 0.5).toFixed(3) + ')';
      ctx.stroke();

     
      if (!back && it.spec > 0.55 && sparks.length < 6 && Math.random() < 0.12) {
        var cxp = 0, cyp = 0;
        for (m = 0; m < pts.length; m++) { cxp += pts[m].x; cyp += pts[m].y; }
        sparks.push({
          x: cxp / pts.length, y: cyp / pts.length,
          life: 1, r: 6 + Math.random() * 12
        });
      }
    }

   
    var gr = ctx.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, SCALE * 1.5);
    gr.addColorStop(0, 'rgba(185,169,138,0.14)');
    gr.addColorStop(1, 'rgba(185,169,138,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);

    
    for (var s = sparks.length - 1; s >= 0; s--) {
      var sk = sparks[s];
      sk.life -= 0.022;
      if (sk.life <= 0) { sparks.splice(s, 1); continue; }
      var e = sk.life * sk.life;
      var R = sk.r * (0.6 + (1 - sk.life) * 0.8);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var sg = ctx.createRadialGradient(sk.x, sk.y, 0, sk.x, sk.y, R * 2.2);
      sg.addColorStop(0, 'rgba(255,255,255,' + (0.5 * e).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sk.x, sk.y, R * 2.2, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * e).toFixed(3) + ')';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sk.x - R, sk.y); ctx.lineTo(sk.x + R, sk.y);
      ctx.moveTo(sk.x, sk.y - R); ctx.lineTo(sk.x, sk.y + R);
      ctx.stroke();
      ctx.restore();
    }
  }

  
  function onMove(e) {
    var r = cv.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width - 0.5;
    var py = (e.clientY - r.top) / r.height - 0.5;
    tYaw = px * 0.9;
    tPitch = -py * 0.55;
  }
  function onLeave() { tYaw = 0; tPitch = 0; }

  if (!reduce) {
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      if (e.clientY > r.top - 120 && e.clientY < r.bottom + 120) onMove(e);
    }, { passive: true });
    cv.parentElement.addEventListener('pointerleave', onLeave);
  }

  
  function tick() {
    if (running) {
      yaw += spin;
      yaw += (tYaw * 0.6) * 0.02;
      pitch += ((-0.32 + tPitch) - pitch) * 0.05;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() { if (!rafId) { running = true; rafId = requestAnimationFrame(tick); } }
  function stop() { running = false; cancelAnimationFrame(rafId); rafId = 0; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }, { threshold: 0 }).observe(cv);
  } else { start(); }

  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });

  var rto;
  window.addEventListener('resize', function () {
    clearTimeout(rto);
    rto = setTimeout(function () { resize(); draw(); }, 140);
  });

  resize();
  if (reduce) { yaw = 0.7; pitch = -0.34; draw(); }
  window.addEventListener('load', function () { resize(); draw(); });
})();
 
