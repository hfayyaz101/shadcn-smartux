# Nav Search Results Design

Date: 2026-12-23

## Goal

Make the site header search usable. Opening the field shows component links. Typing filters those links. Clicking a link goes to that docs page.

## Architecture

Search Expand stays a field. It does not own results.

The site header owns the query, the open state, and the suggestion list. It reuses the same component list as the Components menu.

- Search Expand gains `onOpenChange`. It fires `true` when the field opens and `false` when close starts, so the dropdown can hide immediately.
- The header keeps the current query with `onValueChange`.
- While the field is open, a dropdown sits under the field and lists matching components.
- Search Expand stays uncontrolled. A suggestion click remounts the header field closed and clears the query, including when the link is the current page.
- Docs page demos stay query-only. They do not grow a results list.

No combobox library. No command palette.

## Interaction

Closed is the default. The dropdown is hidden.

1. Open search. The dropdown appears under the field.
2. An empty query lists every component.
3. Typing filters by label, case-insensitive. Partial matches count.
4. No matches shows `No components` and no links.
5. Click a link. Navigate to that docs page, clear the query, and remount the field closed.
6. Escape closes search and hides the dropdown.

Empty blur still closes Search Expand. Suggestion links keep focus in the input until the click lands, so an empty-query click still navigates.

The current page link can appear in the list. It is marked as the current page.

## Rendering

- The dropdown is end-aligned with the field, because the header field grows leftward.
- The list uses the same labels and hrefs as the Components menu.
- Width is at least the open field width, and wide enough for the longest label.
- The dropdown does not change the Search Expand morph.

## Accessibility

- The open field stays a search input.
- Results are a list of links.
- Escape closes search and returns focus to the Search button, as Search Expand already does.
- Keyboard users can tab from the field into the links.

## Testing

Automated checks:

- Opening header search shows every component link.
- Typing `menu` leaves Origin aware menu and hides unrelated components.
- A query with no matches shows `No components`.
- Clicking a suggestion is a real link to that docs page.
- `onOpenChange` reports open and close.

Manual check: header search on desktop and mobile, empty query list, filter, click-through, Escape, and empty blur still closing when the click is outside the list.

## Out of scope

- Results inside the Search Expand docs demo.
- Fuzzy search, ranking, or recent queries.
- Arrow-key list navigation beyond tabbing to the links.
- Search Expand owning results.

## Implementation notes

- Keep `COMPONENTS` as the single header source for menu and search.
- Add `onOpenChange` to Search Expand without changing its morph or close rules.
- Remount the header Search Expand after a suggestion click so the field closes even if the route does not change.
- Follow the existing header and docs patterns.
