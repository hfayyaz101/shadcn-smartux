import { ToggleSquashDemo } from "@/components/toggle-squash-demo";

const usage = `import { ToggleSquash } from "@/components/ui/toggle-squash"

<ToggleSquash
  checked={airplane}
  onCheckedChange={setAirplane}
>
  Airplane mode
</ToggleSquash>`;

export default function ToggleSquashPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Toggle squash</h1>
        <p className="max-w-2xl text-muted-foreground">
          Drag or click the switch. The knob stretches while it moves, then
          lands round.
        </p>
      </div>

      <ToggleSquashDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
