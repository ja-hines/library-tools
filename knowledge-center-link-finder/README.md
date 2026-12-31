# Ex Libris Knowledge Center Link Finder

The **Ex Libris Knowledge Center Link Finder** helps locate documentation from the former Ex Libris Knowledge Center in Clarivate's **Academia & Government Knowledge Portal**.

Paste one or more old Knowledge Center URLs to generate possible replacements. If a URL doesn't follow a recognized migration pattern, the tool offers a Knowledge Portal title search instead.

**This is a link finder, not a link validator.** It does not check whether suggested pages exist or contain the intended content. Review every result before using it.

## Try it online

**[Launch the Knowledge Center Link Finder](https://ja-hines.github.io/library-tools/knowledge-center-link-finder/)**

The tool runs in your browser. No installation or account is required. Suggested destinations still need to be checked before use.

## Quick start

1. **[Open the live tool](https://ja-hines.github.io/library-tools/knowledge-center-link-finder/)**, or download `index.html` and open it locally.
2. Paste up to **500** `knowledge.exlibrisgroup.com` URLs, separated by commas or line breaks.
3. Select **Generate candidates**.
4. Open each suggested destination and verify the page and, where applicable, the specific `#section` anchor.
5. Use the copy buttons, **Download CSV**, **Copy CSV**, or **Copy JSON** to save results.

No account, installation, build process, or external JavaScript dependencies are required. Conversion runs locally in your browser. Clicking a destination or search link opens Clarivate's site.

## Understanding results

| Result type | Code | Meaning |
| --- | --- | --- |
| **Pattern match** | `pattern` | A possible replacement was generated from a recognized URL migration structure. |
| **Possible match** | `possible` | A URL was generated, but the Alma module is unfamiliar or the filename contains unusual characters. |
| **Search suggested** | `search` | No reliable direct conversion rule applies; the tool provides a Knowledge Portal title search. |
| **Not converted** | `none` | The input is not a valid old Knowledge Center URL. |

None of these labels means **verified**. When an old URL includes a `#section` anchor, the tool copies it provisionally and highlights the need to verify the destination page and section separately. Some migrated pages use different anchors or no anchor at all.

## Supported conversions

| Old URL family | What the tool attempts |
| --- | --- |
| **Alma online help** | Simplifies the old documentation hierarchy, removes numbered prefixes and intermediate directories, and normalizes known module names. |
| **Primo VE documentation** | Removes the old `Primo_VE_(English)` wrapper while generally retaining the remaining numbered directory hierarchy. |
| **Alma and Primo VE release notes** | Converts supported `mon=YYYYMM` links to month-specific pages. |
| **Alma release and maintenance schedule** | Applies the known schedule-page mapping. |
| **Knowledge Articles, training, other products, and unsupported paths** | Creates an unrestricted Clarivate Knowledge Portal search using a title derived from the old URL. |

For example, an Alma documentation link containing `070Alma-Summon_Integration/080Other_Configuration/Configuring_a_Custom_URL_for_Electronic_Collections` may produce a candidate under `Alma_Summon_Integration/Configuring_a_Custom_URL_for_Electronic_Collections.html`.

The converter does not generally preserve query parameters; the release-note month parameter is interpreted when supported. Page renames, consolidations, and changes in section anchors may require manual investigation.

## Exports

Every export is built from the same flat records, so the CSV and JSON always contain the same information. The labels are independent of any institution's tracking workflow.

| CSV column | JSON key | Contents |
| --- | --- | --- |
| `Row` | `row` | Input position, starting at 1. Use it to restore the original order after sorting. |
| `OriginalURL` | `originalUrl` | The URL as entered. |
| `ResultType` | `resultType` | Human-readable label: Pattern match, Possible match, Search suggested or Not converted. |
| `ResultCode` | `resultCode` | Stable code for scripts and filters: `pattern`, `possible`, `search` or `none`. |
| `CandidateURL` | `candidateUrl` | The suggested replacement, or empty. |
| `SearchURL` | `searchUrl` | The Knowledge Portal title search, or empty. |
| `SearchTitle` | `searchTitle` | The title used for the search, or empty. |
| `Anchor` | `anchor` | The original `#section` kept on the candidate URL, or empty. Filter on this column to find rows that need an anchor check. |
| `Warnings` | `warnings` | Things a person must check, such as an unverified anchor. |
| `Notes` | `notes` | Informational remarks about how the URL was built. |
| `Error` | `error` | Why a URL could not be converted, or empty. |

Notes on the formats:

- In the CSV, a cell with several warnings or notes joins them with ` | `. Split on that to get a list. In the JSON, `warnings` and `notes` are real arrays.
- In the JSON, missing values are `null`.
- Values that could be interpreted as spreadsheet formulas are escaped in the CSV.
- **Download CSV** adds a UTF-8 byte-order mark so Excel reads accented characters correctly. **Copy CSV** and **Copy JSON** do not.
- **Copy candidate URLs** copies only generated candidates, one per line.

## GitHub Pages

The application is a single `index.html` file and can be hosted as a static site. In this repository, it lives in `knowledge-center-link-finder/`, alongside other library tools.

1. Keep `index.html` in `library-tools/knowledge-center-link-finder/`.
2. In the **`library-tools` repository**, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main`, and select **/ (root)**.
4. Save the settings. Once GitHub Pages publishes the site, open **[the Link Finder](https://ja-hines.github.io/library-tools/knowledge-center-link-finder/)**.

The Pages source is the **repository root**, not the `knowledge-center-link-finder` subfolder. GitHub Pages serves that subfolder's `index.html` at the link above.

You can also download and open `index.html` directly without hosting it.

## Development and maintenance

The application uses embedded CSS and vanilla JavaScript. Its code is organized into:

- **Conversion rules:** `convertUrl()` selects an appropriate function from `RULES` to construct a candidate or suggest a search.
- **CSV handling:** `toCsv()` and `csvCell()` format exported results.
- **Interface:** `render()` builds results using DOM elements rather than interpreting pasted URLs as HTML.

### Adding a conversion rule

1. Identify multiple reliable old/new URL examples. Avoid generalizing from a single renamed page.
2. Add a conversion function accepting the parsed URL context and returning a relative destination path, explanatory notes, and an uncertainty indicator where appropriate.
3. Register the matcher and converter in `RULES`. The first matching rule wins, so place more specific rules before broader ones.
4. Add representative examples to `tests/converter.test.mjs`, including an unsupported or unusual case.
5. Keep unsupported URL families on the title-search fallback rather than constructing speculative destinations.

`ALMA_MODULES` and `MODULE_RENAMES` are maintained manually. Their contents should be revisited when Clarivate changes documentation structure. A plausible generated URL can still be wrong.

### Testing

Use **Node.js 20 or later**. There are no packages to install. From the **`knowledge-center-link-finder` directory**, run:

```bash
npm test
```

This runs `node --test`, which executes `tests/converter.test.mjs`. The tests read `index.html`, extract the code between the `conversion-rules` comment markers, and run it in Node. Keep those markers in place, and keep that section free of `document` and `window` references. The tests cover representative conversions, the search fallback and CSV behavior; they do not verify live Knowledge Portal destinations. Browser testing is still needed for layout, keyboard interaction, clipboard behavior, and downloaded files.

## Accessibility and browser support

The interface uses labeled controls, semantic landmarks, keyboard focus indicators, accessible copy-button names, and announcements for result summaries and copy feedback. It supports responsive layouts and reduced-motion preferences.

Use a recent version of Chrome, Edge, Firefox, or Safari. Automated checks do not replace testing with assistive technology, and feedback from screen-reader users is welcome.

## Limitations

- The tool does **not** verify page availability, content equivalence, or section anchors.
- Some old pages have moved, been renamed or consolidated, or may not have direct replacements.
- Search results require human review; a search URL is not a replacement URL.
- The Knowledge Portal search URL format may change.
- Input is limited to 500 URLs per run. Encode literal commas inside a URL as `%2C`.

## Changelog

Release history is kept in [`CHANGELOG.md`](CHANGELOG.md), which follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and uses [Semantic Versioning](https://semver.org/) for version numbers.

When you change behavior, add an entry under an `Unreleased` heading at the top of `CHANGELOG.md` using these groups: **Added**, **Changed**, **Fixed**, **Removed** and **Accessibility**. When you cut a release, rename `Unreleased` to the new version and date, and update `"version"` in `package.json` to match. Record changes to conversion rules, result types or CSV columns, because people who track results elsewhere may depend on them.

## Project layout

```
index.html                  The whole application
tests/converter.test.mjs    Node tests for conversion and CSV logic
package.json                Defines the `npm test` script (no dependencies)
CHANGELOG.md                Release history
```
## AI-Assisted Development

This project was developed by Jeffrey Hines with assistance from
Microsoft Copilot and Perplexity AI.

AI tools contributed to code generation, debugging, code review,
testing, and documentation. Jeffrey wrote and modified code,
tested functionality, refined the design, and made final implementation
decisions.

## Disclaimer

This is an independent community utility, not an official Ex Libris or Clarivate product. Product names and trademarks belong to their respective owners.
