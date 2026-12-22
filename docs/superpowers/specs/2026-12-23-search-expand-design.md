# Search Expand Design

Date: 2026-12-23

## Goal

Add the eighth SmartUX component: Search Expand. A search icon unrolls into one field. The icon slides as the field grows from its side of the layout. Close reverses that morph.

## Architecture

`SearchExpand` is a self-contained control in `components/ui`. It does not own search results.

- Closed, the control is an icon button.
- Open, the same box is a search field.
- Width is animated on the control, not with a center scale.
- The icon translates to the inner edge as the field grows.
- `side="right"` grows leftward. `side="left"` grows rightward.
- `prefers-reduced-motion` skips the morph. The field appears and disappears in place.
- Unmount cancels animation frames and timers.

No layout animation library.

## Interaction

Closed is the default.

1. Click, Enter, or Space opens the field.
2. The icon box grows to the field width over `duration`. Default is `280` ms.
3. The icon slides to the inner edge: left edge when `side="right"`, right edge when `side="left"`.
4. Focus moves into the input.

Close:

1. Escape always closes, even if the field has text.
2. Blur closes only when the field is empty.
3. A filled field stays open on blur.
4. Close reverses the morph. The field shrinks back into the icon, then the input hides.

The caller owns results. Search Expand only exposes the query.

## Component API

```tsx
<SearchExpand
  side="right"
  placeholder="Search components"
  onValueChange={(value) => setQuery(value)}
/>
```

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `value` / `defaultValue` | `string` | `""` | Controlled or uncontrolled query. |
| `onValueChange` | `(value: string) => void` | none | Fires as the query changes. |
| `placeholder` | `string` | `"Search"` | Input placeholder. |
| `side` | `"left"` \| `"right"` | `"right"` | Layout side. Right grows left; left grows right. |
| `duration` | `number` | `280` | Morph time in ms, open and close. |
| `disabled` | `boolean` | `false` | Closed icon does not open. |

Standard input props pass through to the field, except `size`, which stays reserved for the control.

## Rendering and motion

- The closed width and height match the icon button.
- The open width is the field’s natural expanded size.
- Overflow is clipped while the box is smaller than the field.
- The input fades in during the second half of the open morph, and fades out during the first half of the close morph.
- Motion writes happen on the control node, not through React state on every frame.
- If `duration` is negative, treat it as `0`.
- If open starts during the close morph, the open morph begins from the current box.
- If close starts during the open morph, the reverse morph begins from the current box.

## Accessibility

- Closed: the icon button is the tab stop, with an accessible name of `Search`.
- Open: focus moves to the input. The input keeps a search role or `type="search"`.
- Escape closes and returns focus to the icon button.
- The morph is visual only. It does not change the accessible name.
- Reduced motion does not remove keyboard access.
- A disabled control does not open.

## Docs page

The Search Expand page includes:

- A small toolbar with Search Expand.
- The same control in the site header, using `side="right"`.
- Typing a query filters nothing by itself. The demo can show the current query.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- If the control cannot be measured, it opens at full size with no morph.
- A disabled control does not open.
- Unmount cancels pending frames, even mid-morph.

## Testing

Automated checks:

- The icon opens the field, and Escape closes it.
- On open, the control starts at the icon size, then reaches the field size.
- Close shrinks the control back toward the icon before the field hides.
- Blur on an empty field closes it. Blur on a filled field leaves it open.
- `side="left"` grows rightward. `side="right"` grows leftward.
- Keyboard open still works.
- Reduced motion skips the morph and still opens and closes.

Manual check: docs toolbar, header placement, icon slide, reverse close, empty blur, filled stay-open, and mobile header.

## Out of scope

- Search results, suggestions, or filtering logic.
- Multiple fields.
- Command palette behavior.
- Registry publishing.

## Implementation notes

- Keep `SearchExpand` in `components/ui`.
- Add a shadcn input primitive only if the field needs it.
- Follow the existing SmartUX docs pattern for the new page.
- Header placement uses `side="right"` so the field grows leftward beside the Components menu.
