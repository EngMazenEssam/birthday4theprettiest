# I coded you a garden

## How to run
1. Keep the folder structure exactly as it is.
2. Open `index.html` in Chrome.
3. Do not open the CSS or JavaScript files directly; open `index.html`.

## File structure
- `index.html`: page structure and the links to the CSS/JavaScript files.
- `css/style.css`: all styles and visual animations.
- `js/animation.js`: canvas drawing and the main garden animation.
- `js/flowers.js`: flower drawing and flower interactions.
- `js/chapters.js`: chapter screens, memories, letter, destination choices, and navigation.
- `js/main.js`: start/replay behavior and the main button event listeners.

The JavaScript files are loaded in order with classic deferred scripts (not ES modules), because the original page uses inline `onclick` handlers and shared global functions. Keep their script order in `index.html` unchanged.
