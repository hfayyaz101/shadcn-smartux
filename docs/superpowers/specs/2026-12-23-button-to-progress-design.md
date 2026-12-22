# Button to Progress Design

Date: 2026-12-23

## Goal

Add the sixth SmartUX component: Button to Progress. A click turns the button into a progress control. When the work finishes, it holds a short success state, then turns back into the button.

## Architecture

`ButtonToProgress` wraps the shadcn `Button`. It does not create a second button system, and it does not swap in a separate Progress widget.

- Look, variants, sizes, disabled, type, `onClick`, and `className` come from `Button`.
- The same control stays mounted for the whole run. Shape changes are CSS interpolations on that button.
- Idle size is measured on the starting click, so the control can morph out and return to the same box.
- `morph` chooses the shape: `fill`, `stretch`, `collapse`, or `ring`. Default is `stretch`.
- Click starts the run. Extra clicks are ignored until the control is idle again.
- If `progress` is omitted, a `duration` timer fills the bar.
- If `progress` is passed, the fill follows that value. `100` finishes the run.
- Fill motion uses `requestAnimationFrame` and CSS, not React state on every frame.
- On success, it holds `successLabel` for `successDuration`, then morphs back to the idle children.
- If `error` is true, it stays in the progress shape. Setting `error` to `false` and `progress` to `undefined` turns it back.
- `prefers-reduced-motion` skips the shape tween. The fill can still update, then it returns without the morph.
- Unmount cancels timers and animation frames.

No layout animation library.

## Interaction

Idle is the default.

1. Click, or keyboard activation of the button, measures the idle box, fires `onClick`, and starts the run.
2. The control morphs into the selected `morph` shape.
3. The fill advances from the timer or from live `progress`.
4. At 100, the success label replaces the progress label and holds for `successDuration`. Default hold is `800` ms.
5. The control morphs back to the idle button and children.

While the control is not idle, further clicks do nothing.

Live `progress` is read only during a run. The component does not clear `progress`. The starting `onClick` is the caller's chance to reset state and begin real work.

If `progress` is omitted, `duration` drives the fill. Default duration is `1800` ms.

Error:

- `error={true}` freezes the current progress shape and fill.
- The control does not return to idle while `error` is true.
- Recovery: set `error` to `false` and set `progress` back to `undefined`. Setting `progress` to `0` is not a reset. Then the control morphs back to idle.

`progress` is clamped to `0..100`.

## Component API

```tsx
<ButtonToProgress
  morph="stretch"
  duration={1800}
  successLabel="Saved"
  onClick={() => save()}
>
  Save
</ButtonToProgress>
```

Live work:

```tsx
<ButtonToProgress
  progress={uploadProgress}
  error={uploadFailed}
  progressLabel="Uploading"
  successLabel="Uploaded"
  onClick={() => startUpload()}
>
  Upload
</ButtonToProgress>
```

`ButtonToProgress` accepts all shadcn `Button` props, plus:

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `morph` | `"fill" \| "stretch" \| "collapse" \| "ring"` | `"stretch"` | How the button becomes progress. |
| `progress` | `number` | none | Live progress from `0` to `100`. Omit to use the timer. |
| `duration` | `number` | `1800` | Timed fill in ms when `progress` is omitted. |
| `progressLabel` | `React.ReactNode` | none | Shown while filling. Falls back to the percent. |
| `successLabel` | `React.ReactNode` | `"Done"` | Shown after the fill completes, before the control turns back. |
| `successDuration` | `number` | `800` | How long the success state holds, in ms. |
| `error` | `boolean` | `false` | Holds the progress shape after a failed task. |
| `children` | `React.ReactNode` | required | Idle button label. |

`variant`, `size`, `disabled`, `type`, `onClick`, and other `Button` props pass through.

## Rendering and motion

**Morphs**

- `fill`: keep the idle box. Fill runs left to right inside the button.
- `stretch`: widen into a pill bar, slightly shorter, then shrink back. Default.
- `collapse`: flatten into a thin track, fill runs, then grow back.
- `ring`: shrink into a circle. Progress is a ring, then expand back.

**Labels**

The visible label crossfades through the run:

1. Idle children
2. `progressLabel` if provided, otherwise the rounded percent
3. `successLabel`
4. Idle children again

- Stretch and fill keep the label readable on top of the fill.
- Collapse hides the visible label while the track is thin. Assistive tech still gets the value.
- Ring hides the percent in the small circle. Assistive tech still gets the value.

**Fill**

- Fill is an overlay inside the control.
- Width, or ring length, follows progress.
- Motion writes happen on overlay and shape styles, not through React state on every frame.

**Reduced motion**

- Skip the shape tween.
- Fill can still update.
- Success still shows for `successDuration`.
- Return to idle is immediate.

## Accessibility

- Renders a real `button`.
- Disabled uses the Button disabled behavior and does not start a run.
- Visible focus ring comes from `Button`. Focus stays on the control through the morph.
- The control keeps button semantics. It does not switch to `role="progressbar"`.
- While a run is active, including the error hold, it sets `aria-busy="true"` and exposes `aria-valuemin={0}`, `aria-valuemax={100}`, and `aria-valuenow`.
- The accessible name follows the visible label when a label is shown. During `collapse` and `ring`, the name stays the idle children, and progress is still exposed through the value attributes.
- Keyboard: Enter or Space starts the run, same as click. Extra activations during a run are ignored.

## Docs page

The Button to Progress page includes:

- A timed Save button with no `progress` prop.
- An Upload button with live `progress`, a success path, and a fail path that sets `error`.
- A retry after failure that clears `error` and `progress`.
- A `morph` switcher for `fill`, `stretch`, `collapse`, and `ring`.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- Disabled ignores click and keyboard start.
- A second click cannot start a new run until the control has returned to idle.
- `error={true}` holds the progress shape even if `progress` later changes.
- Clearing only `error` is not enough. `progress` must also be set back to `undefined`, otherwise live mode would still have a value to follow. Setting `progress` to `0` keeps the run in live mode at 0%.
- If `progress` is omitted, `error` can still hold the timed run. Clearing `error` returns the control to idle.
- Unmount cancels the duration timer, success timer, and animation frames.
- If `onClick` throws, the run still starts. The caller owns failure via `error`.

## Testing

Automated checks:

- Click starts the morph and ignores a second click while running.
- Omitted `progress` fills over `duration`, shows success, then returns to idle.
- Passed `progress` follows the value and finishes at `100`.
- `progressLabel` wins over the percent when provided.
- `error` holds the progress shape until `error` is false and `progress` is `undefined`.
- Each `morph` value is applied.
- Reduced motion skips the shape tween and still returns to idle.
- Disabled does not start.

Manual check on the docs page: timed Save, live Upload, fail and retry, all four morphs, and reduced motion.

## Out of scope

- Cancel in flight.
- Pause and resume.
- A separate Progress primitive.
- Registry publishing.

## Implementation notes

- Keep `ButtonToProgress` in `components/ui`.
- Follow the existing SmartUX docs pattern for the new page.
- Timed demo: Save. Live demo: Upload with success and fail.
- Show all four morphs on the docs page through a switcher.
