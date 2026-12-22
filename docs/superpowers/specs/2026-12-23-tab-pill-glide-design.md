# Tab Pill Glide Design

Date: 2026-12-23

## Goal

Add the fourth SmartUX component: Tab Pill Glide. It is a settings-style tab list whose filled pill glides to the active tab. The front edge moves first, and the back edge catches up later.

## Architecture

`TabPillGlide` wraps the shadcn `Tabs` primitives. It does not create a second tabs system.

- Selection, panels, orientation, and keyboard behavior come from `Tabs`.
- `Tabs` is added during implementation if it is not already in the project.
- A filled pill is drawn behind the active trigger, inside the list.
- Pill position and width are measured from the active trigger, not hard-coded.
- On tab change, the leading edge moves first. The trailing edge catches up after a short delay.
- If the jump skips a tab, the pill stretches across the skipped trigger, then settles on the destination.
- Unequal tab widths are supported.
- `prefers-reduced-motion` uses a shorter stretch and a smaller back-edge delay.
- Unmount cancels timers and animation frames.

## Interaction

- Click or tap a trigger: the pill glides to that tab. The front edge arrives first, then the back edge catches up over about 380 ms.
- Jumping over a tab stretches the pill across the skipped trigger, then settles on the destination.
- Keyboard follows Tabs: arrow keys move selection, and the same glide runs.
- The active trigger label stays readable on top of the filled pill.
- Disabled triggers ignore click and keyboard selection. The pill does not glide to a disabled tab.
- Reduced motion: shorter stretch, smaller back-edge delay, still settles on the active tab.
- Resize or font load remeasures the pill so it stays aligned.

## Component API

`TabPillGlide` wraps shadcn `Tabs` and keeps the same composition:

```tsx
<TabPillGlide defaultValue="account">
  <TabPillGlideList>
    <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
    <TabPillGlideTrigger value="billing">Billing</TabPillGlideTrigger>
    <TabPillGlideTrigger value="notifications">Notifications</TabPillGlideTrigger>
  </TabPillGlideList>
  <TabPillGlideContent value="account">...</TabPillGlideContent>
  <TabPillGlideContent value="billing">...</TabPillGlideContent>
  <TabPillGlideContent value="notifications">...</TabPillGlideContent>
</TabPillGlide>
```

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `defaultValue` / `value` | `string` | none | Uncontrolled or controlled active tab. |
| `onValueChange` | `(value: string) => void` | none | Fires when the active tab changes. |
| `duration` | `number` | `380` | Back-edge settle time in ms. Medium timing. |

`orientation`, `className`, and other `Tabs` props pass through. Trigger and content props match shadcn.

The front-edge duration is shorter than `duration`, so the lead stays visible. Default front-edge time is about 220 ms.

## Rendering and motion

- The list is `position: relative`. The pill is an absolutely positioned sibling behind the triggers.
- On mount, measure the active trigger and place the pill with no animation.
- On value change, compute the current pill box and the destination trigger box.
- Going right: the right edge animates to the destination first; the left edge follows after a delay.
- Going left: the left edge animates to the destination first; the right edge follows after a delay.
- Width is derived from the two edges, so the pill stretches while the back edge lags.
- After the back edge arrives, the pill matches the active trigger box exactly.
- `duration` controls the back-edge settle. Negative `duration` is treated as `0`.
- Reduced motion uses about 60% of the durations and a shorter delay.
- Transforms and left/width writes happen on the pill node, not through React state on every frame.
- A `ResizeObserver` on the list remeasures the active trigger and snaps the pill if no glide is running.

## Accessibility

- Tabs semantics stay in place, including roles, `aria-selected`, and arrow-key movement.
- The pill is decorative: `aria-hidden="true"`.
- Focus ring comes from the trigger.
- Disabled triggers stay disabled.
- Active trigger text uses a contrasting color on the filled pill.

## Docs page

The Tab Pill Glide page includes:

- A settings-style demo: Account, Billing, Notifications.
- Adjacent switches and a skip from Account to Notifications.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- If no trigger matches the active value, the pill hides until a match exists.
- Disabled triggers do not change value.
- If a glide is interrupted by another tab change, the new glide starts from the pill’s current box.
- Unmount clears pending timeouts.

## Testing

Automated checks:

- Renders the triggers and the default panel.
- Clicking a trigger shows its panel.
- The pill moves to the active trigger.
- During a glide, the pill stretches: front edge leads, back edge lags.
- Keyboard arrow keys change the tab and move the pill.
- A disabled trigger does not become active.
- Reduced motion still settles the pill on the active tab.

Manual check on the docs page: adjacent glide, skip-tab stretch, keyboard, and settings panels.

## Out of scope

- Custom tabs that do not wrap `Tabs`.
- Underline or outline indicators.
- Vertical pill physics beyond passing `orientation` through.
- Registry publishing.

## Implementation notes

- Add shadcn `Tabs` if needed.
- Keep the wrappers in `components/ui`.
- Follow the Hold to Confirm docs pattern for the new page.
- Default demo tabs: Account, Billing, Notifications.
