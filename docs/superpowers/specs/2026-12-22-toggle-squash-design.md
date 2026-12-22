# Toggle Squash Design

Date: 2026-12-22

## Goal

Add the second SmartUX component: Toggle Squash. It is a switch whose knob stretches as it slides, then lands round.

## Architecture

`ToggleSquash` wraps the shadcn `Switch`. It does not create a second switch system.

- Checked state, disabled, keyboard, name, and form behavior come from `Switch`.
- Drag, click travel, stretch, and settle live in the wrapper.
- The default Switch thumb is hidden. The wrapper draws the moving knob.
- `Switch` is added during implementation if it is not already in the project.

## Interaction

- Click or tap toggles. The knob travels, stretches, then lands round.
- Drag the knob. Stretch follows the slide. Release at 50% or more snaps on. Release below 50% snaps off.
- A drag shorter than 4 px counts as a click.
- Keyboard uses Switch behavior: Space or Enter toggles, with the same travel and squash.
- Stretch default is medium: `0.38`.

## Component API

`ToggleSquash` accepts shadcn `Switch` props, plus:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `stretch` | `number` | `0.38` | Maximum squash amount while moving. |
| `children` | `React.ReactNode` | none | Optional label rendered beside the switch. |

`checked`, `defaultChecked`, `disabled`, `onCheckedChange`, `name`, `id`, `className`, and other `Switch` props pass through.

Controlled and uncontrolled use both work, matching Switch.

## Rendering and motion

- Knob position and stretch are driven with `requestAnimationFrame`, not React state on every frame.
- While dragging, stretch scales with movement and is capped at `stretch`.
- Horizontal stretch uses `scaleX = 1 + amount` and `scaleY = 1 - amount * 0.45`.
- On release or click, the knob travels to the end over about 220 ms and stretch eases back to `0`, so the knob lands round.
- Track color follows checked state, using Switch tokens.
- `prefers-reduced-motion`: the knob jumps to the end state and stays round.
- Unmount cancels the animation frame.

## Accessibility

- Switch semantics stay in place, including `role="switch"` and `aria-checked`.
- Disabled ignores click, drag, and keyboard toggle.
- Visible focus ring comes from Switch.
- Accessible name comes from `children`, `aria-label`, or `aria-labelledby`.
- If `children` is present, clicking the label toggles the switch.

## Docs page

The Toggle Squash page includes:

- A settings-style demo, Airplane mode.
- Click and drag both available on the same control.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- Disabled does nothing.
- Pointer cancel snaps to the nearest end using the current drag position.
- If a drag ends between ends, the knob always settles fully off or fully on.

## Testing

Automated checks:

- Click toggles checked state.
- Drag past halfway turns it on.
- Drag released before halfway returns off.
- Disabled ignores click and drag.
- Keyboard toggle still works.

Manual check on the docs page: click, drag, stretch, land round.

## Out of scope

- Custom toggle that does not wrap Switch.
- Vertical switches.
- Extra stretch presets beyond the `stretch` prop.
- Registry publishing.

## Implementation notes

- Add shadcn `Switch` if needed.
- Keep `ToggleSquash` in `components/ui`.
- Follow the Hold to Confirm docs pattern for the new page.
