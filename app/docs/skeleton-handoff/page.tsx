import { SkeletonHandoffDemo } from "@/components/skeleton-handoff-demo";

const usage = `import { SkeletonHandoff } from "@/components/ui/skeleton-handoff"

<SkeletonHandoff loading={isLoading}>
  <ProfileCard user={user} />
</SkeletonHandoff>`;

export default function SkeletonHandoffPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Skeleton handoff</h1>
        <p className="max-w-2xl text-muted-foreground">
          The shimmer keeps traveling, and the real content appears in its wake.
          There is no hard swap from bones to the loaded card.
        </p>
      </div>

      <SkeletonHandoffDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
