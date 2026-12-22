import { ButtonToProgressDemo } from "@/components/button-to-progress-demo";

const usage = `import { ButtonToProgress } from "@/components/ui/button-to-progress"

<ButtonToProgress successLabel="Saved" onClick={() => save()}>
  Save
</ButtonToProgress>

<ButtonToProgress
  progress={uploadProgress}
  error={uploadFailed}
  progressLabel="Uploading"
  successLabel="Uploaded"
  onClick={() => startUpload()}
>
  Upload
</ButtonToProgress>`;

export default function ButtonToProgressPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Button to progress</h1>
        <p className="max-w-2xl text-muted-foreground">
          Click, and the button becomes progress. When the work finishes, it
          holds a short success state, then turns back into the button.
        </p>
      </div>

      <ButtonToProgressDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
