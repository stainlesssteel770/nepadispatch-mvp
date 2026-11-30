# Vendored code

- `jsQR.js` is jsQR 1.4.0 (https://github.com/cozmo/jsQR), Apache-2.0, copied unchanged from the npm package's `dist/jsQR.js`. Its licence is in `jsQR-LICENSE.txt`.
- The app loads it from this folder only when the browser has no built-in QR reader (iPhone Safari), so QR scanning works there too. It makes no network calls.
