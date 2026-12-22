# Magnetic Button Design

Date: 2026-12-23

## Goal

Add the third SmartUX component: Magnetic Button. It is a hero CTA that leans toward the cursor. The label leans farther than the button.

## Architecture

`MagneticButton` wraps the shadcn `Button`. It does not create a second button system.

- Variants, sizes, disabled, type, and click behavior come from `Button`.
- A field wrapper around the button listens for pointer movement. The field is larger than the button, so the pull can start before the cursor arrives.
- The whole `Button`, including its hit area, translates toward the cursor.
- The label sits in an inner span and translates farther in the same direction.
- Motion is applied with `requestAnimationFrame` and CSS transforms, not React state on every pointer move.
- When the pointer leaves the field, the button and label spring back to rest.
- `prefers-reduced-motion` uses a smaller lean and disables idle drift.
- Unmount removes listeners and cancels the animation frame.

## Interaction

- Pointer enters the field: the button starts leaning toward the cursor. A closer cursor means a stronger pull, capped by `strength`.
- The label uses the same direction and leans farther by `labelStrength`.
- Pointer leave: both spring back to rest over about 280 ms.
- The hit area moves with the button, so the control stays clickable while leaned.
- Touch stays still by default. `idleDrift` adds a light idle motion when no pointer is nearby.
- Keyboard users get a normal Button: Tab focuses it, Enter or Space activates it, with no magnet motion required.
- Default pull is subtle.

## Component API

`MagneticButton` accepts shadcn `Button` props, plus:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `strength` | `number` | `0.35` | How far the button leans. `0.35` is the subtle pull. |
| `labelStrength` | `number` | `0.55` | Extra lean applied to the label, on top of the button. |
| `radius` | `number` | `96` | Magnetic field padding around the button, in px. |
| `idleDrift` | `boolean` | `false` | Light idle motion when no pointer is nearby. |
| `children` | `React.ReactNode` | none | Button label. Rendered in the inner span that leans farther. |

`variant`, `size`, `disabled`, `onClick`, `className`, and other `Button` props pass through.

`strength` and `labelStrength` are fractions of the field pull, not raw pixels. At the default subtle setting, the button moves a little and the label moves farther.

Disabled buttons do not lean, drift, or receive the magnetic field.

## Rendering and motion

- The field wrapper is `position: relative` and expands the pointer target by `radius` without changing layout of surrounding content. Use padding on the wrapper and negative margin so the visual button stays in place at rest.
- On each animation frame, compute the pointer offset from the button center. If the pointer is outside the padded field, the target offset is `0`.
- Button translation is `offset * strength`, clamped so the button stays inside the field.
- Label translation is `offset * labelStrength`, also clamped, and is applied in addition to the button translation so the label leads. The label stays inside the button box: its extra travel is limited to the free space between the label and the button edges.
- Resting return uses an ease-out spring over about 280 ms.
- `idleDrift`, when enabled and a fine pointer is absent or idle, applies a small looping offset. Drift stays off by default.
- Reduced motion multiplies `strength` and `labelStrength` by `0.45` and forces `idleDrift` off.
- Transforms are written to the DOM nodes directly.

## Accessibility

- Button semantics stay in place.
- Disabled ignores pointer lean, idle drift, and click.
- Visible focus ring comes from Button.
- Accessible name comes from `children`, `aria-label`, or `aria-labelledby`.
- Keyboard activation does not depend on pointer magnetism.

## Docs page

The Magnetic Button page includes:

- A hero-style demo with one prominent CTA.
- Pointer field, label lead, and spring back visible on that demo.
- A second example with `idleDrift` enabled.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- Disabled does nothing.
- If the pointer leaves the window, the button springs back to rest.
- If `strength`, `labelStrength`, or `radius` is negative, treat it as `0`.

## Testing

Automated checks:

- Renders as a button with its label.
- Click fires `onClick`.
- Pointer movement inside the field translates the button, and the label farther.
- Pointer leave returns both to rest.
- Disabled ignores pointer lean and click.
- `idleDrift` can be turned on.
- Reduced motion uses a smaller lean and no drift.
- Keyboard activation still works.

Manual check on the docs page: field pull, label leading, spring back, and the hero CTA.

## Out of scope

- Custom button that does not wrap `Button`.
- Magnetism that keeps a fixed hit area while only the visuals move.
- Page-wide cursor tracking outside the field.
- Registry publishing.

## Implementation notes

- Keep `MagneticButton` in `components/ui`.
- Follow the Hold to Confirm docs pattern for the new page.
- Wrap the existing shadcn `Button`. Do not restyle it beyond what magnetism needs.
