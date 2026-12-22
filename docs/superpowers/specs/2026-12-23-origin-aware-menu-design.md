# Origin Aware Menu Design

Date: 2026-12-23

## Goal

Add the seventh SmartUX component: Origin Aware Menu. The menu grows from the button you click, downward, instead of appearing from nowhere. Close reverses that morph back into the button.

## Architecture

`OriginAwareMenu` wraps shadcn dropdown primitives built on Base UI Menu. It does not create a second menu system.

- Open, close, keyboard, focus, and dismiss come from Menu.
- The dropdown primitives are added during implementation if they are not already in the project.
- The trigger is the origin. On open, the panel is measured against that button’s box.
- The panel starts as the button: same width, height, and corner radius, aligned to the button’s start edge.
- It then stretches into the menu, downward by default. Items fade in as the box grows.
- Close reverses the morph. The panel shrinks back into the button, then unmounts.
- If there is not enough room below, the menu flips above the trigger and grows upward from the button’s top edge.
- Alignment stays start-aligned.
- `prefers-reduced-motion` skips the morph. The menu appears and disappears in place.
- Unmount cancels animation frames and timers.

No layout animation library.

## Interaction

Closed is the default.

1. Click, Enter, Space, or Arrow Down opens the menu.
2. The panel is placed start-aligned under the trigger, or above it if there is no room below.
3. The first frame matches the trigger box: width, height, and radius.
4. Over `duration`, the panel stretches to the menu’s full size. Default is `280` ms.
5. Items fade in during the second half of the morph.

Close:

1. Escape, outside click, or choosing an item starts the close.
2. Items fade out, then the panel shrinks back into the trigger box.
3. After the reverse morph, the menu unmounts.

Flip:

- Bottom placement grows down from the trigger’s bottom-start corner.
- Top placement grows up from the trigger’s top-start corner.
- Close still shrinks back into the same trigger.

Choosing an item fires that item’s action, then closes with the reverse morph.

## Component API

```tsx
<OriginAwareMenu>
  <OriginAwareMenuTrigger>Actions</OriginAwareMenuTrigger>
  <OriginAwareMenuContent>
    <OriginAwareMenuItem>Edit</OriginAwareMenuItem>
    <OriginAwareMenuItem>Duplicate</OriginAwareMenuItem>
    <OriginAwareMenuItem>Archive</OriginAwareMenuItem>
  </OriginAwareMenuContent>
</OriginAwareMenu>
```

| Piece | Purpose |
| --- | --- |
| `OriginAwareMenu` | Root. Owns open state. |
| `OriginAwareMenuTrigger` | The button the menu grows from. |
| `OriginAwareMenuContent` | The morphing panel. |
| `OriginAwareMenuItem` | A selectable action. |
| `OriginAwareMenuSeparator` | A divider between items. |

Root props:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `open` / `defaultOpen` | `boolean` | `false` | Controlled or uncontrolled open state. |
| `onOpenChange` | `(open: boolean) => void` | none | Fires as soon as open state changes, not after the morph finishes. |
| `duration` | `number` | `280` | Morph time in ms, open and close. |

`OriginAwareMenuContent` defaults to `side="bottom"` and `align="start"`. Collision handling may flip `side` to `top`. Other Menu props pass through.

`OriginAwareMenuTrigger` can render as the shadcn `Button` through the usual `render` pattern, or as its own button. The docs demo uses a button labeled Actions.

## Rendering and motion

- Width, height, and radius are animated on the panel, not with a center scale.
- Overflow is clipped while the box is smaller than the menu.
- The start box is measured from the live trigger, not hard-coded.
- The end box is the menu’s natural size after items render.
- Motion writes happen on the panel node, not through React state on every frame.
- Reduced motion skips the morph. The menu appears and disappears at full size.
- If `duration` is negative, treat it as `0`.

## Accessibility

- Menu semantics stay in place: roles, arrow keys, typeahead, and dismiss.
- The trigger keeps `aria-expanded` and `aria-haspopup`.
- Focus moves into the menu on open and returns to the trigger on close.
- Disabled items stay disabled.
- The morph is visual only. It does not change the accessible names.
- Reduced motion does not remove keyboard access.

## Docs page

The Origin Aware Menu page includes:

- One file row with an Actions menu: Edit, Duplicate, Archive.
- Choosing an item closes the menu with the reverse morph.
- A copy-paste usage snippet.
- Home and header links to the new page.

The file row is the main example. Flip can be checked by placing that row near the bottom of a short viewport.

## Error handling

- If the trigger cannot be measured, the menu opens at full size with no morph.
- A disabled trigger does not open the menu.
- A disabled item cannot be chosen.
- If close starts during the open morph, the reverse morph begins from the panel’s current box.
- If open starts during the close morph, the open morph begins from the panel’s current box.
- Unmount cancels pending frames and timers, even mid-morph.

## Testing

Automated checks:

- The trigger opens the menu, and an item or Escape closes it.
- On open, the panel starts at the trigger’s size, then reaches the menu size.
- Close shrinks the panel back toward the trigger before it unmounts.
- Keyboard open and arrow-key movement still work.
- A disabled item cannot be chosen.
- If there is no room below, the menu opens above the trigger.
- Reduced motion skips the morph and still opens and closes.

Manual check on the docs page: open morph, reverse close, item choose, keyboard, and flip near the bottom of the viewport.

## Out of scope

- Context menus.
- Submenus.
- Checkbox or radio items.
- Registry publishing.

## Implementation notes

- Keep `OriginAwareMenu` in `components/ui`.
- Add shadcn dropdown primitives if they are missing.
- Follow the existing SmartUX docs pattern for the new page.
- Default demo: one file row with Actions, Edit, Duplicate, and Archive.
