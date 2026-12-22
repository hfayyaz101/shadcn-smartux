import { MagneticButtonDemo } from "@/components/magnetic-button-demo";

const usage = `import { MagneticButton } from "@/components/ui/magnetic-button"

<MagneticButton size="lg" onClick={() => start()}>
  Get started
</MagneticButton>`;

export default function MagneticButtonPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Magnetic button</h1>
        <p className="max-w-2xl text-muted-foreground">
          A hero call to action that leans toward the cursor. The label leans
          farther, then both spring back when you leave.
        </p>
      </div>

      <MagneticButtonDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
