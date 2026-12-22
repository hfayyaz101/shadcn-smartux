# SmartUX

Next.js + shadcn component library. Components: Hold to Confirm, Toggle Squash, Magnetic Button, Tab Pill Glide, Skeleton Handoff, Button to Progress, Origin Aware Menu, Search Expand.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Live docs: [https://hfayyaz101.github.io/shadcn-smartux/](https://hfayyaz101.github.io/shadcn-smartux/)

## Install

The target app needs [shadcn/ui](https://ui.shadcn.com) already set up. SmartUX is built on the Base UI shadcn style (`base-nova`).

Install every component:

```bash
npx shadcn@latest add hfayyaz101/shadcn-smartux/smartux
```

Or install one component:

```bash
npx shadcn@latest add hfayyaz101/shadcn-smartux/hold-to-confirm
```

## Hold to Confirm

```tsx
import { HoldToConfirm } from "@/components/ui/hold-to-confirm"

<HoldToConfirm
  variant="destructive"
  duration={1500}
  onConfirm={() => deleteFile(id)}
>
  Hold to delete
</HoldToConfirm>
```

Hold to fill. Release early to drain. Default hold is 1500 ms.

## Toggle Squash

```tsx
import { ToggleSquash } from "@/components/ui/toggle-squash"

<ToggleSquash
  checked={airplane}
  onCheckedChange={setAirplane}
>
  Airplane mode
</ToggleSquash>
```

Drag or click. The knob stretches while it moves, then lands round.

## Magnetic Button

```tsx
import { MagneticButton } from "@/components/ui/magnetic-button"

<MagneticButton size="lg" onClick={() => start()}>
  Get started
</MagneticButton>
```

The button leans toward the cursor. The label leans farther.

## Tab Pill Glide

```tsx
import {
  TabPillGlide,
  TabPillGlideContent,
  TabPillGlideList,
  TabPillGlideTrigger,
} from "@/components/ui/tab-pill-glide"

<TabPillGlide defaultValue="account">
  <TabPillGlideList>
    <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
    <TabPillGlideTrigger value="billing">Billing</TabPillGlideTrigger>
  </TabPillGlideList>
  <TabPillGlideContent value="account">...</TabPillGlideContent>
</TabPillGlide>
```

The pill front edge moves first. The back edge catches up later.

## Skeleton Handoff

```tsx
import { SkeletonHandoff } from "@/components/ui/skeleton-handoff"

<SkeletonHandoff loading={isLoading}>
  <ProfileCard user={user} />
</SkeletonHandoff>
```

The shimmer keeps traveling, and the content appears in its wake.

## Button to Progress

```tsx
import { ButtonToProgress } from "@/components/ui/button-to-progress"

<ButtonToProgress successLabel="Saved" onClick={() => save()}>
  Save
</ButtonToProgress>
```

Click, and the button becomes progress. Then it turns back.

## Origin Aware Menu

```tsx
import {
  OriginAwareMenu,
  OriginAwareMenuContent,
  OriginAwareMenuItem,
  OriginAwareMenuTrigger,
} from "@/components/ui/origin-aware-menu"

<OriginAwareMenu>
  <OriginAwareMenuTrigger>Actions</OriginAwareMenuTrigger>
  <OriginAwareMenuContent>
    <OriginAwareMenuItem>Edit</OriginAwareMenuItem>
    <OriginAwareMenuItem>Duplicate</OriginAwareMenuItem>
    <OriginAwareMenuItem>Archive</OriginAwareMenuItem>
  </OriginAwareMenuContent>
</OriginAwareMenu>
```

The menu grows from the button you click. Close reverses the morph.

## Search Expand

```tsx
import { SearchExpand } from "@/components/ui/search-expand"

<SearchExpand
  side="right"
  placeholder="Search components"
  onValueChange={(value) => setQuery(value)}
/>
```

The icon unrolls into a field. Close reverses the morph.

## Test

```bash
npm test
```
