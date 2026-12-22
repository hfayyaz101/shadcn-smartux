import { HoldToConfirmDemo } from "@/components/hold-to-confirm-demo";

const usage = `import { HoldToConfirm } from "@/components/ui/hold-to-confirm"

<HoldToConfirm
  variant="destructive"
  duration={1500}
  onConfirm={() => deleteFile(id)}
>
  Hold to delete
</HoldToConfirm>`;

export default function HoldToConfirmPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Hold to confirm</h1>
        <p className="max-w-2xl text-muted-foreground">
          Press and hold to fill the button. Let go early and it drains back.
          Use it for deletes and other actions that should not fire on a click.
        </p>
      </div>

      <HoldToConfirmDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
