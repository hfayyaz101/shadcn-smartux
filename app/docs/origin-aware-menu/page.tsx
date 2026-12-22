import { OriginAwareMenuDemo } from "@/components/origin-aware-menu-demo";

const usage = `import {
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
</OriginAwareMenu>`;

export default function OriginAwareMenuPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Origin aware menu</h1>
        <p className="max-w-2xl text-muted-foreground">
          The menu grows from the button you click, then shrinks back into it
          on close. If there is no room below, it opens above the trigger.
        </p>
      </div>

      <OriginAwareMenuDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
