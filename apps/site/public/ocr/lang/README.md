# MRZ reading model

`ocrb_int.traineddata` is the integer ("fast") OCR-B model for machine-readable zones from
https://github.com/Shreeshrii/tessdata_ocrb (Apache License 2.0, see `LICENSE-ocrb.txt`), fine-tuned from
Tesseract's English model on OCR-B fonts. Used by `src/client/passportOcr.ts` in the traveler's browser.

The engine files next to it (`../worker.min.js`, `../core/`) are not committed: `ocr-assets.ts` copies them from
`node_modules` (tesseract.js, tesseract.js-core) each time `next.config.ts` loads.
