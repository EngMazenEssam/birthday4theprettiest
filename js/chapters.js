
const chapter = document.querySelector('#chapter');
const storm = document.querySelector('#storm');
const sg = storm.getContext('2d');

let page = 0;
let seen = new Set();
let busy = false;
let selected = -1;

const places = [
  'Arcade (ana 3ayez de)',
  'Mall',
  'Ay activity b2a Dream park b2a ay haga',
];

const placeDetails = [
  {
    title: 'Arcade',
    description: 'Ana 3ayez de',
    images: [
      './assets/arcade-1.jpg',
      './assets/arcade-2.jpg'
    ]
  },
  {
    title: 'Mall',
    description: 'food and walking together.',
    images: [
      './assets/mall-1.jpg',
      './assets/mall-2.jpg'
    ]
  },
  {
    title: 'An Adventure',
    description: 'Dream Park b2a aw ay activity.',
    images: [
      './assets/adventure-1.jpg',
      './assets/adventure-2.jpg'
    ]
  }
];

// Memory 3 is in the middle.
const memories = [
  {
    src: './assets/memory-1.jpg',
    title: 'Cute mot y3ny',
  },
  {
    src: './assets/memory-3.jpg',
    title: 'Like a princess',
  },
  {
    src: './assets/memory-2.jpg',
    title: 'ela salaty tb3n mn so8rk',
  },
];

function burst(done) {
  if (busy) return;

  busy = true;
  storm.width = innerWidth;
  storm.height = innerHeight;

  const start = performance.now();

  const particles = Array.from({ length: 1000 }, () => ({
    x: Math.random() * storm.width,
    y: Math.random() * storm.height,
    a: Math.random() * 6.28,
    r: 1 + Math.random() * 4,
  }));

  let switched = false;

  function tick(now) {
    const t = (now - start) / 1800;

    sg.clearRect(0, 0, storm.width, storm.height);

    if (t >= 1) {
      busy = false;
      return;
    }

    if (t > 0.48 && !switched) {
      switched = true;
      done();
    }

    const alpha = Math.sin(Math.PI * t);

    sg.fillStyle = `rgba(8, 9, 11, ${alpha * 0.93})`;
    sg.fillRect(0, 0, storm.width, storm.height);

    for (const p of particles) {
      sg.save();

      sg.translate(
        p.x + Math.sin(p.a) * t * 350,
        p.y + t * 220
      );

      sg.rotate(p.a + t * 5);

      sg.fillStyle = `rgba(230, ${120 + Math.floor(p.r * 20)}, 180, ${alpha})`;
      sg.fillRect(0, 0, p.r * 2, p.r);

      sg.restore();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function go(n) {
  burst(() => render(n));
}

function render(n) {
  page = n;

  if (n === 0) {
    chapter.classList.remove('open');
    return;
  }

  replay.style.visibility = 'hidden';
  document.querySelector('#next').style.visibility = 'hidden';

  chapter.classList.add('open');

  let title = '';
  let body = '';
  let sub = '';
  let advance = '';

  // Chapter 1: Our memories
  if (n === 1) {
    title = 'Pretty at every age';
    sub = 'II — THE MOON, THROUGH THE YEARS.';

    body = `

      <div class="album">
        ${memories.map((item, index) => `
          <button
            class="print"
            style="
              --r: ${[-12, 5, 12][index]}deg;
              --d: ${index * 0.22}s;
              --x: ${(index - 1) * 40}vw;
            "
          >
            <span>
              <img src="${item.src}" alt="${item.title}">
            </span>
            ${item.title}
          </button>
        `).join('')}
      </div>

    `;

    advance = 'Enter the garden';
  }

  // Chapter 2: The flowers

  // Chapter 2: Paint your own garden
  if (n === 2) {
    title = 'Everywhere you go, flowers bloom.';
    sub = 'III — A GARDEN OF YOUR OWN';

    body = `
      <p>Move your mouse and let your little garden bloom.</p>

      <div class="paint-garden" id="paintGarden">

        <div class="garden-hint" id="gardenHint">
          <span>✧</span>
          <small>Move here to create something beautiful</small>
        </div>

      </div>

      <div class="garden-controls">
        <button id="clearGarden" type="button">
          ↻ &nbsp; Start over
        </button>
      </div>

      <div class="note">
        Even the smallest touch from you makes things more beautiful.
      </div>
    `;

    advance = 'Read my letter';
  }

  // Chapter 3: The letter
  if (n === 3) {
    title = 'From me to you.';
    sub = 'IV — A LETTER';

    body = `
      <div class="paper">
        <em>Dear Malak,</em>

        <p dir="rtl" lang="ar" class="arabic-letter">كل سنة وانتي طيبة يا ملوكة ويا رب تفضلي دايمًا مبسوطة في حياتك وإن شاء الله فترة العشرينات تبقى أحلى فترة في حياتك، وتحققي فيها كل اللي نفسك فيه ونفضل سوا وأشوفك أنجح وأشطر دكتورة في الدنيا ويا رب أفضل جنبك في كل خطوة حلوة في حياتك، وأشوفك دايمًا بتكبري وبتنجحي وبتحققي أحلامك. ❤️</p>

        <p>Ktbt franco haset bhaga ghareba mlnash gher elAraby</p>

        <em>
          With love,<br>
          Mazen
        </em>
      </div>
    `;

    advance = 'Choose our next memory';
  }

  // Chapter 4: Choose our next adventure
  
  // Chapter 4: Choose our next adventure
  if (n === 4) {
    title = 'Where should we go next?';
    sub = 'V — OUR NEXT ADVENTURE';

    body = `
      <div class="adventure-page">

        <p class="adventure-subtitle">
          Enough digital memories. Let's make a real one.
        </p>

        <div class="adventure-options">
          ${placeDetails.map((place, index) => `
            <button
              class="adventure-card"
              onclick="choosePlace(${index})"
              aria-pressed="false"
            >
              <span class="adventure-number">
                0${index + 1} / THE PLAN
              </span>

              <strong>${place.title}</strong>

              <p>${place.description}</p>

              <small>Explore →</small>
            </button>
          `).join('')}
        </div>

        <div
          id="placeDetail"
          class="adventure-detail"
          aria-live="polite"
        ></div>

        <div class="escape-zone">
          <button id="runaway" type="button">
            Nope, I'm staying home.
          </button>
        </div>

        <div
          class="escape-hint"
          id="escapeHint"
          aria-live="polite"
        ></div>

        <button class="skip-date" onclick="skipDate()">
          Not today — skip for now
        </button>

      </div>
    `;

    advance = '';
  }


  // Chapter 5: Final birthday message
  if (n === 5) {
    title = 'Happy Birthday,<br><i>my favorite person.</i>';
    sub = 'VI — A GARDEN THAT NEVER WILTS';

    body = `
      <img
        class="finalphoto"
        src="${photo.src}"
        alt="Your pink lily bouquet"
      >

      <p>
        Today is yours. And I hope every day
        gives you another reason to smile.
      </p>

      <em>With love, Mazen</em>

      ${selected >= 0
        ? `<p>Our next memory: ${places[selected]}</p>`
        : ''
      }

      <div>
        <button onclick="restart()">
          EXPERIENCE IT AGAIN
        </button>
      </div>
    `;
  }

  chapter.innerHTML = `
    <button class="back" onclick="go(${n - 1})">
      ← BACK
    </button>

    <div class="body">
      <div class="k">${sub}</div>

      <h2>${title}</h2>

      ${body}

      ${advance
      ? `
          <button
            class="advance"
            onclick="go(${n + 1})"
          >
            ${advance} →
          </button>
        `
      : ''
    }
    </div>
  `;

  if (n === 2) {
  initPaintGarden();
}

  if (n === 4) {
    initRunaway();
  }
}

function skipDate() {
  selected = -1;

  try {
    localStorage.removeItem('malak-date-choice');
  } catch (e) { }

  go(5);
}


function initRunaway() {
  const button = document.querySelector('#runaway');
  const zone = button.parentElement;
  const hint = document.querySelector('#escapeHint');

  let x = 0;
  let y = 0;
  let count = 0;

  const messages = [
    'Oops! 😏',
    'Nice try, Malak!',
    'Not that easy!',
    'Catch me if you can!',
    'Almost got me!',
    'Haha, try again!',
    'Nope! ❤️',
  ];

  function getBounds() {
    return {
      maxX: Math.max(0, zone.clientWidth - button.offsetWidth),
      maxY: Math.max(0, zone.clientHeight - button.offsetHeight),
    };
  }

  function moveButton(newX, newY) {
    x = newX;
    y = newY;

    button.style.transform = `translate(${x}px, ${y}px)`;
  }

  function moveAway(event) {
    const { maxX, maxY } = getBounds();
    const rect = zone.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    let bestX = x;
    let bestY = y;
    let bestScore = -1;

    // Try several random positions and choose the best one.
    for (let i = 0; i < 25; i++) {
      const randomX = Math.random() * maxX;
      const randomY = Math.random() * maxY;

      const distanceFromMouse = Math.hypot(
        randomX + button.offsetWidth / 2 - mouseX,
        randomY + button.offsetHeight / 2 - mouseY
      );

      const distanceFromCurrent = Math.hypot(
        randomX - x,
        randomY - y
      );

      const score = distanceFromMouse + distanceFromCurrent * 0.5;

      if (score > bestScore) {
        bestScore = score;
        bestX = randomX;
        bestY = randomY;
      }
    }

    moveButton(bestX, bestY);

    hint.textContent = messages[count % messages.length];
    count++;
  }

  // Start in the center.
  const { maxX, maxY } = getBounds();

  button.style.transition = 'none';

  moveButton(maxX / 2, maxY / 2);

  button.getBoundingClientRect();

  button.style.transition = '';

  // Run away when the mouse gets close.
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      moveAway(event);
    }
  });

  // Keep the button inside its area when resizing.
  new ResizeObserver(() => {
    const { maxX, maxY } = getBounds();

    moveButton(
      Math.min(x, maxX),
      Math.min(y, maxY)
    );
  }).observe(zone);
}


function memory(i) {
  const note = document.querySelector('#note');

  note.textContent = memories[i].note;

  document.querySelectorAll('.print').forEach((button, index) => {
    button.style.transform = index === i
      ? 'rotate(0) translateY(-22px) scale(1.1)'
      : '';
  });
}


function choosePlace(i) {
  selected = i;

  const place = placeDetails[i];
  const detail = document.querySelector('#placeDetail');

  document.querySelectorAll('.adventure-card')
    .forEach((element, index) => {
      const chosen = i === index;

      element.classList.toggle('chosen', chosen);
      element.setAttribute('aria-pressed', chosen);
    });

  detail.innerHTML = `
    <div class="adventure-preview">

      <div class="adventure-gallery">
        ${place.images.map((image, index) => `
          <div
            class="adventure-photo"
            style="--photo-delay: ${index * 0.15}s"
          >
            <img
              src="${image}"
              alt="${place.title} — photo ${index + 1}"
            >

            <span>0${index + 1} — THE VIBE</span>
          </div>
        `).join('')}
      </div>

      <div class="adventure-confirmation">

        <small>OUR NEXT MEMORY</small>

        <h3>${place.title}</h3>

        <p>${place.description}</p>

        <button
          class="adventure-confirm"
          onclick="confirmPlace()"
        >
          LET'S GO HERE →
        </button>

      </div>

    </div>
  `;
}


function confirmPlace() {
  try {
    localStorage.setItem(
      'malak-date-choice',
      places[selected]
    );
  } catch (e) { }

  go(5);
}

function restart() {
  page = 0;
  selected = -1;

  seen.clear();

  chapter.classList.remove('open');

  begin();
}

const music = document.querySelector('#bgMusic');

music.volume = 0.35;

document.querySelector('#next').onclick = () => {
  music.play().catch(() => { });
  go(1);
};