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

const countdownScreen = document.querySelector('#countdownScreen');

let countdownInterval = null;
let websiteStarted = false;

function updateCountdown() {
  const now = Date.now();
  const remaining = targetDate - now;

  if (remaining <= 0) {
    unlockWebsite();
    return;
  }

  const days = Math.floor(
    remaining / (1000 * 60 * 60 * 24)
  );

  const hours = Math.floor(
    (remaining / (1000 * 60 * 60)) % 24
  );

  const minutes = Math.floor(
    (remaining / (1000 * 60)) % 60
  );

  const seconds = Math.floor(
    (remaining / 1000) % 60
  );

  document.querySelector('#countDays').textContent =
    String(days).padStart(2, '0');

  document.querySelector('#countHours').textContent =
    String(hours).padStart(2, '0');

  document.querySelector('#countMinutes').textContent =
    String(minutes).padStart(2, '0');

  document.querySelector('#countSeconds').textContent =
    String(seconds).padStart(2, '0');
}

function unlockWebsite() {
  if (websiteStarted) return;

  websiteStarted = true;

  clearInterval(countdownInterval);

  countdownScreen.classList.add('is-hidden');

  setTimeout(() => {
    countdownScreen.style.display = 'none';
  }, 800);
}

function startCountdown() {
  if (Date.now() >= targetDate) {
    unlockWebsite();
    return;
  }

  updateCountdown();

  countdownInterval = setInterval(updateCountdown, 1000);
}

// startCountdown();
countdownScreen.style.display = 'none';
