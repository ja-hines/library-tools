# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.1.0] - 2026-12-30

### Added
- **Copy JSON** button. JSON and CSV are built from the same records.
- CSV and JSON fields for row number, result code, search title, kept anchor, warnings, notes and error.
- Tests for the new export formats.

### Fixed
- **Download CSV** now attaches its temporary link to the page before clicking, which some browsers require.

### Changed
- Internal cleanups with no change in behavior: failed conversions share the shape of successful ones, one shared filename check, simpler `line()` helper.
- CSV layout now has 11 columns: `Row`, `OriginalURL`, `ResultType`, `ResultCode`, `CandidateURL`, `SearchURL`, `SearchTitle`, `Anchor`, `Warnings`, `Notes`, `Error`. Anyone consuming the 1.0.0 five-column CSV must update their import.
- Warnings and notes are separate columns. Multiple items in one CSV cell are joined with ` | `.
- Error messages now appear in `Error` instead of in `Notes`.

## [1.0.0] - 2026-12-30

First public release.

### Added
- Rule-based conversion for Alma online help, Primo VE documentation, monthly release notes and the Alma release schedule.
- Knowledge Portal title-search fallback for URLs without a reliable rule. It uses the deepest folder with a usable name.
- Result types: Pattern match, Possible match, Search suggested, Not converted.
- Prominent "Check" warning whenever a `#section` anchor is kept, with extra text for known exceptions (Z39.50, ViewIt).
- Copy candidate URLs, Download CSV and Copy CSV.
- CSV export with tool-neutral columns and spreadsheet-formula protection.
- Notice of how many URLs were ignored beyond the 500-URL limit.
- Node test suite (`npm test`) covering conversion rules and CSV output.

### Changed
- Conversion logic restructured into one function per URL family selected from a `RULES` table.
- Two-panel responsive layout with a refreshed color palette; reflows to phone width without sideways scrolling.
- Wording made institution-neutral.

### Accessibility
- Unique accessible names for per-result copy buttons.
- Live-region announcements for the summary and for copy confirmations.
- "Opens in new tab" announced for external links.
- Contrast adjusted so text on orange meets WCAG AA.
- Sticky toolbar no longer hides keyboard focus; reduced-motion preference respected.
