# death-clock
Retirement drawdown calculator

![Screenshot of Death Clock - Retirement drawdown calculator](screenshot.png)

Plain HTML, CSS and ES modules. No build step, no npm dependencies
(Chart.js loads from a CDN at runtime).

## Run locally

ES modules don't load from `file://`, so serve the folder over HTTP:

```sh
npm start              # http://localhost:8000  (PORT=3000 npm start to change)
# or
python3 -m http.server 8000
```

## Test

```sh
npm test               # Node's built-in test runner (Node 18+)
```

## Layout

| Path | Purpose |
|---|---|
| `index.html` | Markup only |
| `css/styles.css` | Styles |
| `js/projection.js` | Projection engine (pure) |
| `js/format.js` | Currency formatting (pure) |
| `js/summary.js` | Results → display text, chart series (pure) |
| `js/inputs.js` | Input parsing, clamping and validation (pure) |
| `js/chart.js` | Chart.js rendering |
| `js/main.js` | Reads inputs, renders to the DOM |
| `server.js` | Zero-dependency static server for `npm start` |
| `test/` | `node --test` suites |
