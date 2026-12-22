# Skeleton Handoff Design

Date: 2026-12-23

## Goal

Add the fifth SmartUX component: Skeleton Handoff. The shimmer itself reveals the content. There is no hard swap from bones to the real UI.

## Architecture

`SkeletonHandoff` wraps whatever content the developer passes in. It does not ship a separate skeleton kit or a profile-card primitive.

- While `loading` is true, the real children stay mounted and hidden.
- Bones are measured from those children and drawn as an overlay.
- Nested wrappers flatten to visible leaves, so a card does not become one giant bone.
- Text blocks become rounded bars. Images, avatars, and other replaced or shaped elements keep their box, including circles when the child is round.
- A `ResizeObserver` remeasures when content, size, or fonts change.
- Measurement uses live layout boxes. No extra layout library unless measurement proves unreliable.
- The shimmer runs across the wrapper, left to right.
- When `loading` becomes false, that same shimmer keeps traveling. Behind the wave, bones disappear and the real content is visible. Ahead of the wave, bones remain.
- The reveal is the shimmer pass already in flight. That pass finishes the handoff.
- If `loading` turns true again, bones return and the shimmer restarts.
- `prefers-reduced-motion` skips the wake: bones go away and the content is shown immediately.
- Unmount cancels animation frames and observers.

## Interaction

- Loading: bones cover the measured children, the shimmer loops, and the content stays hidden.
- Load complete: the shimmer pass already in flight becomes the reveal wave. Content appears in the wake.
- The handoff ends when that pass finishes. There is no separate duration timer.
- Replay: setting `loading` true again restores the bones.
- Reduced motion: immediate handoff, no shimmer travel.
- After the wake finishes, the content is interactive.

## Component API

```tsx
<SkeletonHandoff loading={isLoading}>
  <ProfileCard user={user} />
</SkeletonHandoff>
```

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | Shows bones and shimmer while true. Starts the wake when it turns false. |
| `children` | `ReactNode` | none | The real content. Stays mounted while loading. |
| `className` | `string` | none | Wrapper class. |

`SkeletonHandoff` owns measurement, bones, shimmer, and the reveal. Children keep their own markup, styles, and behavior. Once the handoff finishes, the wrapper is a plain container around the content.

## Rendering and motion

- The wrapper is `position: relative`. Bones are an overlay, not a second copy of the layout.
- Bone positions and sizes come from measured child boxes, not hard-coded profile-card geometry.
- The shimmer and the reveal share one left-to-right wave.
- Motion writes happen on overlay nodes, not through React state on every frame.
- Transforms, masks, or clip paths reveal content behind the wave. The content itself does not fade in as a separate swap.

## Accessibility

- While loading, children stay in the layout but are visually hidden and `aria-hidden`.
- The wrapper sets `aria-busy="true"` while loading or while the wake is running.
- Pointer events on the hidden content are disabled until the handoff finishes.
- After the wake, bones unmount, `aria-busy` clears, and the content is exposed to assistive tech.
- The shimmer and wake are decorative.
- Reduced motion shows the content immediately.

## Docs page

The Skeleton Handoff page includes:

- A profile card demo: avatar, name, and two lines.
- A control that replays loading so the shimmer wake can be watched again.
- A second mixed example, such as an image plus text, using the same wrapper.
- A copy-paste usage snippet.
- Home and header links to the new page.

## Error handling

- If there are no measurable children, the wrapper shows a single full-size bone until content appears.
- If measurement fails, the content is shown rather than leaving a blank hole.
- If `loading` becomes true during a wake, the reveal cancels and the bones return.
- Unmount clears observers and animation frames.

## Testing

Automated checks:

- While `loading`, bones are shown and the content is hidden from assistive tech.
- When `loading` turns false, the wake runs and the content becomes visible.
- There is no instant swap: content stays covered until the shimmer pass finishes.
- Reduced motion shows the content immediately.
- Setting `loading` back to true restores the bones.
- Resize remeasures the bones.

Manual check on the docs page: profile card handoff, mixed content, replay, and reduced motion.

## Out of scope

- A separate composable skeleton primitive kit.
- Data fetching.
- Registry publishing.

## Implementation notes

- Keep the wrapper in `components/ui`.
- Follow the existing SmartUX docs pattern for the new page.
- Default demo: a profile card. Second demo: mixed content.
