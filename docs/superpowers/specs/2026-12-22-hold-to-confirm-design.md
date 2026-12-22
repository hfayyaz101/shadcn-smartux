# Hold to Confirm Design

Date: 2026-12-22

## Goal

Start a Next.js + shadcn component library named SmartUX. The first component is Hold to Confirm: a button you hold to confirm. While held, it fills. If released early, it drains back. The primary use case is preventing accidental deletes.

## Library shape

- Next.js App Router docs site.
- shadcn/ui initialized in the repo. Components are owned source, same pattern as shadcn.
- Registry install (`npx shadcn add`) is out of scope for this first slice.
- First pages: docs home, and a Hold to Confirm page with a delete demo.

## Architecture

`HoldToConfirm` wraps the shadcn `Button`. It does not create a second button system.

- Look, variants, sizes, disabled state, className, and children come from `Button`.
- Hold timing, fill, drain, confirm, and cancel live in the wrapper.
- `Button` must already exist in the project. The docs app will add it during scaffold.

Supported demo variants:

- `destructive`: solid delete button, darker fill left to right.
- `outline`: quiet delete button that fills left to right into a solid destructive look.

Both variants use the same left-to-right fill. Default variant is `destructive`.

## Interaction

Idle progress is `0`.

1. Pointer down, or holding Space / Enter, starts the hold.
2. Fill runs left to right over `duration`. Default duration is `1500` ms.
3. Release before complete: drain back to `0`. `onConfirm` does not fire. `onCancel` fires if provided.
4. Full hold: fire `onConfirm` once, then drain back to idle so the button can be held again.
5. A normal click does not confirm.

Click is suppressed. Only a completed hold confirms.

## Component API

`HoldToConfirm` accepts all shadcn `Button` props, plus:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `duration` | `number` | `1500` | Hold time in ms before confirm. |
| `drainDuration` | `number` | `1050` | Drain time in ms after cancel or confirm. Default is 70% of default duration. |
| `resetDelay` | `number` | `0` | Pause in ms after confirm before drain starts. |
| `onConfirm` | `() => void` | none | Fires once when the hold completes. |
| `onHoldStart` | `() => void` | none | Fires when a hold starts. |
| `onHoldEnd` | `() => void` | none | Fires when a hold ends, whether confirmed or cancelled. |
| `onCancel` | `() => void` | none | Fires when a hold ends before confirm. |
| `fill` | `"default"` | `"default"` | Left-to-right fill. Reserved so later fill styles can be added without an API break. |
| `holdLabel` | `React.ReactNode` | none | Optional label while the hold is in progress. Falls back to `children`. |
| `confirmLabel` | `React.ReactNode` | none | Optional label after confirm, shown until drain finishes. Falls back to `children`. |
| `children` | `React.ReactNode` | required | Idle button label and optional icons. |

`variant`, `size`, `disabled`, `className`, and other `Button` props pass through.

If `drainDuration` is omitted, use `Math.round(duration * 0.7)`.

Callers can set children to `Hold to delete` and skip the label props.

## Rendering and motion

- Progress is driven with `requestAnimationFrame`, not React state on every frame.
- Fill width is applied as a CSS percentage on an overlay inside the button.
- Overlay sits behind the label. Label stays readable in both variants.
- Outline variant text switches to the destructive foreground once fill passes 45%, so contrast holds during the fill.
- `prefers-reduced-motion`: fill still tracks the hold. Drain is instant.
- Unmount during a hold cancels the animation frame.

## Accessibility

- Renders a real `button`.
- Disabled uses the Button disabled behavior and ignores hold.
- Visible focus ring comes from `Button`.
- The control keeps button semantics. It does not switch to `role="progressbar"`. While a hold is active, progress is exposed with `aria-valuemin={0}`, `aria-valuemax={100}`, and `aria-valuenow`.
- Keyboard: hold Space or Enter to fill. Release to cancel. Same drain behavior as pointer.
- Screen reader name comes from the visible label: `holdLabel` or `confirmLabel` when those are showing, otherwise `children`.

## Docs page

The Hold to Confirm page includes:

- Delete as the main example.
- Destructive and outline side by side.
- A duration control so `1500` and other values can be tried.
- A copy-paste usage snippet.

## Error handling

- If `onConfirm` throws, the button still drains back to idle.
- Disabled ignores pointer and keyboard hold.
- Repeated holds after reset are allowed.
- A second confirm cannot fire until the button has returned to idle and a new hold completes.

## Testing

Automated checks cover hold logic:

- Early release never calls `onConfirm`.
- Full hold calls `onConfirm` once.
- After confirm, the button returns to idle.
- Disabled does not start a hold.
- Keyboard hold matches pointer hold.

Manual check on the docs page: hold, early release, drain, confirm, both variants.

## Out of scope

- shadcn registry publishing.
- Extra fill directions (bottom to top, center out).
- Success label lock after confirm.
- npm package publish.

## Implementation notes

- Scaffold with current Next.js, TypeScript, Tailwind, and shadcn.
- Keep `HoldToConfirm` in the components tree used by the docs app.
- Do not add a registry, package build, or extra components in this slice.
