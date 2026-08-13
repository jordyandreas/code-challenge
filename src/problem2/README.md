# Problem 2 — Currency Swap

Vite + React + TypeScript swap form using live prices from Switcheo and token SVGs from the [token-icons](https://github.com/Switcheo/token-icons) repo (via jsDelivr).

## Run

```bash
cd src/problem2
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## Assumptions

- Tokens without a price in `prices.json` are omitted.
- Duplicate currency rows keep the latest `date`.
- Token icons load from `cdn.jsdelivr.net/gh/Switcheo/token-icons@main/tokens/{SYMBOL}.svg`; missing icons fall back to initials.
- Confirm swap mocks a backend with a ~1.4s delay and loading state.
