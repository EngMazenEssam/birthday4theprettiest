
const chapter = document.querySelector('#chapter');
const storm = document.querySelector('#storm');
const sg = storm.getContext('2d');

let page = 0;
let seen = new Set();
let busy = false;
let selected = -1;

const places = [
  'A dinner together',
  'A cozy café',
  'A sunset walk',
];

// Memory 3 is in the middle.
const memories = [
  {
    src: './assets/memory-1.jpg',
    title: 'Memory 1',
    note: '[Your personal caption for memory 1]',
  },
  {
    src: './assets/memory-3.jpg',
    title: 'Memory 3',
    note: '[Your personal caption for memory 3]',
  },
  {
    src: './assets/memory-2.jpg',
    title: 'Memory 2',
    note: '[Your personal caption for memory 2]',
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
    title = 'Our little memories.';
    sub = 'II — THE THINGS WE KEEP';

    body = `
      <p>Every photograph has a story.</p>

      <div class="album">
        ${memories.map((item, index) => `
          <button
            class="print"
            style="
              --r: ${[-12, 5, 12][index]}deg;
              --d: ${index * 0.22}s;
              --x: ${(index - 1) * 40}vw;
            "
            onclick="memory(${index})"
          >
            <span>
              <img src="${item.src}" alt="${item.title}">
            </span>
            ${item.title}
          </button>
        `).join('')}
      </div>

      <div class="note" id="note">
        Choose a photograph.
      </div>
    `;

    advance = 'Enter the garden';
  }

  // Chapter 2: The flowers
  if (n === 2) {
    title = 'A garden made for you.';
    sub = 'III — SEVEN LITTLE REASONS';

    body = `
      <p>Touch each flower to discover what it holds.</p>

      <div class="garden">
        ${Array.from({ length: 7 }, (_, i) => `
          <button
            aria-label="Flower ${i + 1}"
            class="flower ${seen.has(i) ? 'found' : ''}"
            style="
              --l: ${i * 12 + 2}%;
              --b: ${[0, 16, 5, 25, 7, 19, 0][i]}%;
              --d: ${i * 0.3}s;
            "
            onclick="discover(${i})"
          >
            <canvas
              width="120"
              height="240"
              id="f${i}"
            ></canvas>
          </button>
        `).join('')}
      </div>

      <div class="note" id="note">
        ${seen.size} of 7 flowers discovered
      </div>
    `;

    advance = 'Read my letter';
  }

  // Chapter 3: The letter
  if (n === 3) {
    title = 'From me, to you.';
    sub = 'IV — A LETTER';

    body = `
      <div class="paper">
        <em>Dear Malak,</em>

        <p>[Your personal letter will appear here.]</p>

        <p>[A space for the words only you can write.]</p>

        <em>
          With love,<br>
          Mazen
        </em>
      </div>
    `;

    advance = 'Choose our next memory';
  }

  // Chapter 4: Choose our next adventure
  if (n === 4) {
    title = 'You choose our next memory.';
    sub = 'V — OUR NEXT ADVENTURE';

    body = `
      <p>Enough digital memories. Let's make a real one.</p>

      <div class="destinations">
        ${places.map((place, index) => `
          <button
            class="destination"
            onclick="choosePlace(${index})"
          >
            <span>0${index + 1} / A POSSIBLE ADVENTURE</span>

            <strong>${place}</strong>

            <small>Explore →</small>
          </button>
        `).join('')}
      </div>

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

      <div
        id="placeDetail"
        class="placeDetail"
        aria-live="polite"
      ></div>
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
    for (let i = 0; i < 7; i++) {
      drawFlower(i);
    }
  }

  if (n === 4) {
    initRunaway();
  }
}

function skipDate() {
  selected = -1;

  try {
    localStorage.removeItem('malak-date-choice');
  } catch (e) {}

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

  document.querySelectorAll('.destination').forEach((element, index) => {
    element.classList.toggle('chosen', i === index);
  });

  document.querySelector('#placeDetail').innerHTML = `
    <div class="ticket">
      <small>OUR NEXT MEMORY</small>

      <h3>${places[i]}</h3>

      <p>Just you and me.</p>

      <button onclick="confirmPlace()">
        LET’S GO HERE →
      </button>
    </div>
  `;
}

function confirmPlace() {
  try {
    localStorage.setItem(
      'malak-date-choice',
      places[selected]
    );
  } catch (e) {}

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
  music.play().catch(() => {});
  go(1);
};