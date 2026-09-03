# Library Barcode Toolkit (Codabar)

Single-file, offline, zero-dependency browser tool for calculating/verifying mod-10 check digits on library item barcodes, auditing batches, and generating Codabar barcode images.

## Features

- Calculates the 14th check digit for 13-digit barcodes; verifies it for 14-digit barcodes.
- Batch processing via pasted text or CSV/TXT upload (up to 100,000 rows, 10 MB).
- Auto-detects `Barcode`/`Item Barcode`/`Physical Item Barcode` columns; carries `Title`, `Call Number`, `Description` into results, if present.
- Flags duplicates, non-numeric input, and non-standard lengths.
- Exports full results and a filtered "items requiring review" CSV (formula-injection safe, UTF-8 BOM).
- Generates Codabar (NW-7/USD-4) barcode images as downloadable PNGs.
- No network calls, external libraries, or telemetry — all processing happens client-side.
- Keyboard accessible with ARIA live-region announcements for batch results.

## Usage

Open `library_barcode_toolkit.html` in any modern browser (e.g., Safari, Edge, Firefox, or Chrome). No build step or server required.

- **Calculate/verify**: paste one barcode per line, or upload a CSV/TXT file, then click Calculate/Verify.
- **Download results**: use "Download All Results" or "Download Items Requiring Review" after running a batch.
- **Generate an image**: enter a 14-digit barcode, choose a start/stop pair, click Generate Image.

## Check-digit algorithm

Weighted mod-10 (Luhn-style) applied to the 13 payload digits:

1. Starting from the rightmost digit, double every second digit.
2. If a doubled value exceeds 9, subtract 9.
3. Sum all resulting digits.
4. Check digit = (10 − (sum mod 10)) mod 10.

This scheme is common for library Codabar barcodes but not universal — confirm it matches your barcode range before relying on results.

## Testing

Open the file in a browser, open the developer console, and run:

```js
window.runCodabarToolkitTests();
```

Results print as a console table. Covers check-digit correctness, CSV parsing (including quoted fields and mixed line endings), formula-injection protection, duplicate detection, and accessibility structure.

## Deployment

Static file — host on any web server or distribute directly. No installation.

## Limitations

- Barcode images are not validated against formal barcode-verification hardware; test printed labels with your scanners before operational use.
- CSV files are read as UTF-8; files saved in other encodings (e.g., Windows-1252) may show garbled text, with an on-screen advisory shown automatically.

## License

Released under the LICENSE.
