import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-16">
      <p className="text-sm text-muted-foreground">shadcn component library</p>
      <h1 className="text-4xl font-medium tracking-tight">SmartUX</h1>
      <p className="max-w-xl text-muted-foreground">
        Components with more careful motion. Hold to confirm for deletes, a
        switch whose knob stretches as it slides, a button that leans toward
        the cursor, a tab pill whose front edge leads, a skeleton whose
        shimmer reveals the content, a button that becomes progress, a menu
        that grows from the button you click, and a search icon that unrolls
        into a field.
      </p>
      <div className="flex flex-col gap-2">
        <Link
          href="/docs/hold-to-confirm"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Hold to confirm
        </Link>
        <Link
          href="/docs/toggle-squash"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Toggle squash
        </Link>
        <Link
          href="/docs/magnetic-button"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Magnetic button
        </Link>
        <Link
          href="/docs/tab-pill-glide"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Tab pill glide
        </Link>
        <Link
          href="/docs/skeleton-handoff"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Skeleton handoff
        </Link>
        <Link
          href="/docs/button-to-progress"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Button to progress
        </Link>
        <Link
          href="/docs/origin-aware-menu"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Origin aware menu
        </Link>
        <Link
          href="/docs/search-expand"
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          Search expand
        </Link>
      </div>
    </main>
  );
}
