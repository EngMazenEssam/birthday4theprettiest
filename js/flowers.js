
function initPaintGarden() {
  const garden = document.querySelector('#paintGarden');
  const clearButton = document.querySelector('#clearGarden');

  if (!garden || !clearButton) return;

  const flowers = [];

  const MAX_FLOWERS = 250;
  const MIN_DISTANCE = 30;
  const MIN_INTERVAL = 60;

  const flowerImages = [
    './assets/lily-1.png',
    './assets/lily-2.png',
    './assets/lily-3.png',
    './assets/lilium.png'
  ];

  let lastX = null;
  let lastY = null;
  let lastTime = 0;

  // Preload flower images
  flowerImages.forEach(src => {
    const img = new Image();
    img.src = src;
  });

  function plantFlower(x, y) {
    const now = performance.now();

    if (now - lastTime < MIN_INTERVAL) return;

    if (
      lastX !== null &&
      Math.hypot(x - lastX, y - lastY) < MIN_DISTANCE
    ) {
      return;
    }

    lastX = x;
    lastY = y;
    lastTime = now;

    const hint = garden.querySelector('#gardenHint');

    if (hint) {
      hint.classList.add('fade-out');
    }

    const flower = document.createElement('div');

    flower.className = 'painted-flower';

    const size = 65 + Math.random() * 65;
    const rotation = (Math.random() - 0.5) * 100;

    flower.style.left = `${x}px`;
    flower.style.top = `${y}px`;

    flower.style.setProperty('--size', `${size}px`);
    flower.style.setProperty('--rotation', `${rotation}deg`);
    flower.style.setProperty('--duration', `${3 + Math.random() * 3}s`);
    flower.style.setProperty('--delay', `${-Math.random() * 4}s`);

    const img = document.createElement('img');

    img.src = flowerImages[
      Math.floor(Math.random() * flowerImages.length)
    ];

    img.alt = '';
    img.draggable = false;

    flower.appendChild(img);
    garden.appendChild(flower);

    flowers.push(flower);

    if (flowers.length > MAX_FLOWERS) {
      const oldest = flowers.shift();
      oldest.remove();
    }

    createSparkle(x, y);
  }

  function createSparkle(x, y) {
    const sparkle = document.createElement('span');

    sparkle.className = 'garden-sparkle';

    sparkle.textContent = '✧';

    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;

    garden.appendChild(sparkle);

    sparkle.addEventListener(
      'animationend',
      () => sparkle.remove(),
      { once: true }
    );
  }

  function handlePointer(event) {
    if (
      event.pointerType === 'touch' &&
      event.type === 'pointermove' &&
      event.buttons === 0
    ) {
      return;
    }

    const rect = garden.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (
      x < 0 || x > rect.width ||
      y < 0 || y > rect.height
    ) {
      return;
    }

    plantFlower(x, y);
  }

  garden.addEventListener('pointermove', handlePointer);
  garden.addEventListener('pointerdown', handlePointer);

  garden.addEventListener('pointerleave', () => {
    lastX = null;
    lastY = null;
  });

  clearButton.addEventListener('click', () => {
    garden.querySelectorAll(
      '.painted-flower, .garden-sparkle'
    ).forEach(element => element.remove());

    flowers.length = 0;

    lastX = null;
    lastY = null;
    lastTime = 0;

    garden.querySelector('#gardenHint')
      ?.classList.remove('fade-out');
  });
}
