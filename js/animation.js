const c = document.querySelector('#c');
const g = c.getContext('2d');
const intro = document.querySelector('#intro');
const end = document.querySelector('#end');
const statusEl = document.querySelector('#status');
const replay = document.querySelector('#replay');

let W, H, D, t0 = 0, active = false, mouse = 0;
let pointerY = 0, smoothX = 0, smoothY = 0;

function resize() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(window.devicePixelRatio || 1, W < H ? 2.5 : 3);

  c.width = Math.round(W * D);
  c.height = Math.round(H * D);

  g.setTransform(D, 0, 0, D, 0, 0);
}

window.addEventListener('resize', resize);
resize();

window.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;

  mouse = (e.clientX / W - .5) * .5;
  pointerY = e.clientY / H - .5;
}, { passive: true });

window.addEventListener('blur', () => {
  mouse = 0;
  pointerY = 0;
});

document.documentElement.addEventListener('pointerleave', () => {
  mouse = 0;
  pointerY = 0;
});

const bouquetClamp = v => Math.max(0, Math.min(1, v));

const bouquetEase = v => {
  v = bouquetClamp(v);
  return v * v * (3 - 2 * v);
};

let seed = 19;

function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

const pts = [];
const lines = [];
let ready = false;

const photo = new Image();
let bouquetWidth = 3.6;
let bouquetHeight = 4.25;

photo.onload = () => {
  bouquetWidth = 3.6;

  bouquetHeight = bouquetWidth *
    (photo.naturalHeight / photo.naturalWidth);
  const tmp = document.createElement('canvas');

  tmp.width = photo.naturalWidth;
  tmp.height = photo.naturalHeight;

  const ctx = tmp.getContext('2d');
  ctx.drawImage(photo, 0, 0);

  const d = ctx.getImageData(
    0, 0, tmp.width, tmp.height
  ).data;

  const step = Math.max(
  1,
  Math.sqrt((tmp.width * tmp.height) / 220000)
);

  for (let y = 0; y < tmp.height; y += step) {
    for (let x = 0; x < tmp.width; x += step) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const i = (iy * tmp.width + ix) * 4;

      if (d[i + 3] < 128) continue;

      const X = (x / tmp.width - .5) * bouquetWidth;
      const Y = (y / tmp.height - .5) * bouquetHeight;

      const b = 1 + (x / tmp.width + y / tmp.height) * 3;

      const col = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;

      pts.push({
        x: X,
        y: Y,
        z: (rnd() - .5) * .12,
        r: .65 + rnd() * .4,
        col,
        b: b + rnd() * 1.2,
        a: rnd() * 6.28
      });

      if (rnd() < .035) {
        lines.push({
          a: [X, Y, 0],
          b: [
            X + (rnd() - .5) * .12,
            Y + (rnd() - .5) * .12,
            0
          ],
          col: 'rgba(255,211,231,.25)',
          birth: b
        });
      }
    }
  }

  ready = true;
};

photo.src = './assets/Lilies.png';
// Shared geometry
function frame(now) {
  requestAnimationFrame(frame);

  g.globalAlpha = 1;
  g.fillStyle = '#08090b';
  g.fillRect(0, 0, W, H);

  if (!active || !ready || page > 0) return;

  const t = Math.max(0, (now - t0) / 1000);

  const landscape = W > H * .95;

  const reveal = bouquetEase((t - 8.4) / 1.6);
  const shift = bouquetEase((t - 10) / 3);
  const motion = bouquetEase((t - 8.4) / 2.2);

  smoothX += (mouse - smoothX) * .075;
  smoothY += (pointerY - smoothY) * .075;

  const sc = Math.min(
  W * (landscape ? .48 : .88) / bouquetWidth,
  H * (landscape ? .76 : .48) / bouquetHeight
) * (1 + .06 * Math.exp(-t / 4));

  const ox = W * (.5 + (landscape ? .19 : 0) * shift)
    + motion * (smoothX * 30 + Math.sin(t * .75) * 3);

  const oy = H * (landscape ? .50 : .63)
    + motion * (smoothY * 10 + Math.sin(t * 1.15) * 7);

  const angle = (
    Math.sin(t * .23) * .065 + smoothX * .25
  ) * (1 - reveal);

  const roll = motion * (
    smoothX * .12 + Math.sin(t * .65) * .012
  );

  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);

  function project(x, y, z) {
    const X = x * Math.cos(angle) + z * Math.sin(angle);
    const Z = z * Math.cos(angle) - x * Math.sin(angle);

    const f = 5 / (5 - Z);

    return [
      ox + (X * cosRoll - y * sinRoll) * sc * f,
      oy + (X * sinRoll + y * cosRoll) * sc * f,
      f
    ];
  }

  // Soft rose glow
  const radius = Math.max(1, sc * 3.2);

  const halo = g.createRadialGradient(
    ox, oy - sc * .25, 0,
    ox, oy, radius
  );

  halo.addColorStop(
    0,
    `rgba(112,44,65,${.06 + reveal * .15})`
  );

  halo.addColorStop(
    .55,
    `rgba(74,29,48,${.025 + reveal * .07})`
  );

  halo.addColorStop(1, 'rgba(8,9,11,0)');

  g.fillStyle = halo;
  g.fillRect(0, 0, W, H);

  // Background sparkles
  for (let i = 0; i < 100; i++) {
    const x = (
      (Math.sin(i * 127.1) * 43758.5 % 1 + 1) % 1
    ) * W;

    const y = (i * 79.7 + t * 7) % H;

    g.fillStyle = 'rgba(235,190,210,.15)';
    g.fillRect(x, y, 1, 1);
  }

  // Particle formation
  if (reveal < 1) {
    g.globalAlpha = 1 - reveal;

    for (const l of lines) {
      if (t < l.birth) continue;

      const a = project(...l.a);
      const b = project(...l.b);

      g.strokeStyle = l.col;
      g.lineWidth = .55;

      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }

    for (const p of pts) {
      const age = t - p.b;

      if (age < 0) continue;

      const drift = Math.max(0, 1 - age / 1.1) ** 2;

      const q = project(
        p.x + Math.cos(p.a) * drift * 2,
        p.y + Math.sin(p.a) * drift * 2,
        p.z
      );

      g.globalAlpha = (1 - reveal)
        * Math.min(1, age * 3)
        * (.92 + .08 * Math.sin(p.a + t * 2) ** 2);

      g.fillStyle = p.col;

      const r = p.r * q[2] * Math.max(.65, sc / 145);

      g.fillRect(q[0], q[1], r, r);
    }
  }

  g.globalAlpha = 1;

  // Real bouquet reveal
  if (reveal > 0) {
    g.save();

    g.translate(ox, oy);
    g.rotate(roll);

    g.scale(
      1 - Math.abs(smoothX) * .035 * motion,
      1
    );

    g.globalAlpha = reveal;

    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';

    g.drawImage(
      photo,
      -bouquetWidth * sc / 2,
      -bouquetHeight * sc / 2,
      bouquetWidth * sc,
      bouquetHeight * sc
    );

    g.restore();
  }

  // Floating highlights
  if (reveal > 0) {
    g.save();

    for (let i = 0; i < 32; i++) {
      const a = i * 2.39996 + t * (.08 + i % 4 * .018);

      const r = sc * (1.9 + (i % 7) * .10);

      const x = ox + Math.cos(a) * r;

      const y = oy
        + Math.sin(a) * r * .95
        + Math.sin(t * .7 + i) * 9;

      const opacity = reveal * (
        .12 + .28 * (.5 + .5 * Math.sin(t * 1.4 + i))
      );

      g.fillStyle = `rgba(255,211,227,${opacity})`;

      g.beginPath();
      g.arc(x, y, .65 + (i % 3) * .33, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();
  }

  // Final state
  if (t > 10) {
    end.style.opacity = 1;
    replay.style.visibility = 'visible';

    document.querySelector('#next').style.visibility = 'visible';

    statusEl.textContent = 'A GARDEN THAT NEVER WILTS';
  } else {
    statusEl.textContent = t < 2
      ? '01 — THE ROOTS'
      : '02 — THE BLOOM';
  }
}
