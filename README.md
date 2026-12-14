# Fairway Mini Golf (minimal version)

Plain HTML, CSS and JavaScript (ES modules). Serve the folder and open `index.html`:

    python3 -m http.server

## Structure

- `index.html`, `css/style.css` page and styling
- `js/main.js` composition root (wires everything together)
- `js/config.js`, `js/levels.js` constants and level data
- `js/core/` EventBus, StateMachine, Loop, math helpers
- `js/game/` Game, Level, Ball, Session, movers
- `js/systems/` Physics, AimController
- `js/render/` Renderer
- `js/ui/` Overlay, Hud, views

Controls: drag backwards from anywhere and release to putt (mouse or touch).
