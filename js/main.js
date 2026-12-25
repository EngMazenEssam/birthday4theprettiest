function begin() {
    const isFirstStart = !active;
    page = 0;
    seen.clear();
    selected = -1;
    chapter.classList.remove('open');
    intro.style.pointerEvents = 'none';

    if (isFirstStart) {
      intro.style.opacity = '0';
      window.setTimeout(() => {
        intro.style.display = 'none';
      }, 1500);
    } else {
      intro.style.display = 'none';
    }

    try {
      localStorage.removeItem('malak-date-choice');
    } catch (error) {
      // The experience can still run when storage is unavailable.
    }

    active = true;
    t0 = performance.now();
    end.style.opacity = '0';
    replay.style.visibility = 'hidden';
    document.querySelector('#next').style.visibility = 'hidden';
    statusEl.textContent = '01 — THE ROOTS';
  } document.querySelector("#start").addEventListener("click", begin); replay.addEventListener("click", begin);

// Start the animation after all shared page variables have been initialized.
requestAnimationFrame(frame);




const targetDate = new Date(
  '2027-01-04T00:00:00+02:00'
).getTime();

// const targetDate = Date.now() + 15000; (for testing purposes)

const countdownScreen = document.querySelector('#countdownScreen');

let countdownInterval = null;
let websiteStarted = false;
let wasWaiting = false;
let lastDisplayedSecond = -1;

const countdownNumbers = [
  document.querySelector('#countDays'),
  document.querySelector('#countHours'),
  document.querySelector('#countMinutes'),
  document.querySelector('#countSeconds')
];

function updateCountdown() {
  const remaining = targetDate - Date.now();

  if (remaining <= 0) {
    countdownNumbers.forEach(element => {
      element.textContent = '00';
    });

    unlockWebsite(wasWaiting);
    return;
  }

  const totalSeconds = Math.ceil(remaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds / 3600) % 24);
  const minutes = Math.floor((totalSeconds / 60) % 60);
  const seconds = totalSeconds % 60;

  const values = [days, hours, minutes, seconds];

  countdownNumbers.forEach((element, index) => {
    const value = String(values[index]).padStart(2, '0');

    if (element.textContent !== value) {
      element.textContent = value;
    }
  });

  // The final ten seconds
  if (
    totalSeconds <= 10 &&
    totalSeconds !== lastDisplayedSecond
  ) {
    countdownScreen.classList.add('final-countdown');

    countdownScreen.style.setProperty(
      '--countdown-glow',
      (11 - totalSeconds) / 10
    );

    const secondsElement = countdownNumbers[3];

    secondsElement.classList.remove('countdown-beat');

    void secondsElement.offsetWidth;

    secondsElement.classList.add('countdown-beat');
  }

  lastDisplayedSecond = totalSeconds;
}

function unlockWebsite(playCelebration = false) {
  if (websiteStarted) return;

  websiteStarted = true;

  clearInterval(countdownInterval);

  if (playCelebration) {
    playBirthdayReveal();
  } else {
    hideCountdown();
  }
}

function hideCountdown() {
  countdownScreen.classList.add('is-hidden');

  setTimeout(() => {
    countdownScreen.style.display = 'none';
  }, 800);
}

function playBirthdayReveal() {
  const celebration = document.createElement('div');

  celebration.id = 'birthdayReveal';

  celebration.innerHTML = `
    <div class="birthday-flash"></div>

    <div class="birthday-petals"></div>

    <div class="birthday-message">
      <span>THE DAY IS FINALLY HERE</span>

      <h1>Happy Birthday,<br><i>Maloka.</i></h1>

      <p>Today, the whole world blooms for you.</p>

      <div class="birthday-star">✧</div>
    </div>
  `;

  document.body.appendChild(celebration);

  countdownScreen.style.display = 'none';

  const petals = celebration.querySelector(
    '.birthday-petals'
  );

  const colors = [
    '#f8c8dc',
    '#e89fbc',
    '#cf7198',
    '#ffe5ed',
    '#b9507b'
  ];

  // Lightweight CSS animated petals
  for (let i = 0; i < 65; i++) {
    const petal = document.createElement('span');

    petal.className = 'birthday-petal';

    petal.style.setProperty(
      '--x',
      `${Math.random() * 100}vw`
    );

    petal.style.setProperty(
      '--size',
      `${7 + Math.random() * 14}px`
    );

    petal.style.setProperty(
      '--duration',
      `${3 + Math.random() * 3}s`
    );

    petal.style.setProperty(
      '--delay',
      `${Math.random() * 1.7}s`
    );

    petal.style.setProperty(
      '--drift',
      `${(Math.random() - 0.5) * 350}px`
    );

    petal.style.setProperty(
      '--spin',
      `${360 + Math.random() * 720}deg`
    );

    petal.style.background =
      colors[Math.floor(Math.random() * colors.length)];

    petals.appendChild(petal);
  }

  // Reveal the original intro
  setTimeout(() => {
    celebration.classList.add('birthday-exit');
  }, 5200);

  // Remove the celebration completely
  setTimeout(() => {
    celebration.remove();
  }, 6500);
}

function startCountdown() {
  if (Date.now() >= targetDate) {
    unlockWebsite(false);
    return;
  }

  wasWaiting = true;

  updateCountdown();

  if (!websiteStarted) {
    countdownInterval = setInterval(
      updateCountdown,
      100
    );
  }
}

// startCountdown();

countdownScreen.style.display = 'none';
