"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  ButtonToProgress,
  type ButtonToProgressMorph,
} from "@/components/ui/button-to-progress";

const MORPHS: ButtonToProgressMorph[] = ["fill", "stretch", "collapse", "ring"];

export function ButtonToProgressDemo() {
  const [morph, setMorph] = React.useState<ButtonToProgressMorph>("stretch");
  const [progress, setProgress] = React.useState<number | undefined>(0);
  const [error, setError] = React.useState(false);
  const [failNext, setFailNext] = React.useState(false);
  const [status, setStatus] = React.useState(
    "Save uses a timer. Upload follows live progress."
  );
  const timerRef = React.useRef<number>(0);

  const stopUpload = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = 0;
    }
  };

  React.useEffect(() => stopUpload, []);

  React.useEffect(() => {
    if (error || progress !== 100) return;
    const id = window.setTimeout(() => setProgress(0), 1200);
    return () => window.clearTimeout(id);
  }, [error, progress]);

  const startUpload = () => {
    stopUpload();
    setError(false);
    setProgress(0);
    setStatus(failNext ? "Upload started. This run will fail." : "Uploading…");
    timerRef.current = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(100, (current ?? 0) + 8);
        if (failNext && next >= 48) {
          stopUpload();
          setError(true);
          setStatus("Upload failed. Retry clears the error and progress.");
          return 48;
        }
        if (next >= 100) {
          stopUpload();
          setStatus("Upload finished.");
        }
        return next;
      });
    }, 140);
  };

  const retry = () => {
    stopUpload();
    setError(false);
    setProgress(undefined);
    setFailNext(false);
    setStatus("Ready to upload again.");
    window.setTimeout(() => setProgress(0), 400);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {MORPHS.map((value) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={morph === value ? "default" : "outline"}
            onClick={() => setMorph(value)}
          >
            {value}
          </Button>
        ))}
      </div>

      <div className="flex min-h-16 flex-wrap items-center gap-3 rounded-xl border p-4">
        <ButtonToProgress
          morph={morph}
          successLabel="Saved"
          onClick={() => setStatus("Saving…")}
        >
          Save
        </ButtonToProgress>
        <p className="text-sm text-muted-foreground">
          Timed fill. No progress prop.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border p-4">
        <div className="flex min-h-16 flex-wrap items-center gap-3">
          <ButtonToProgress
            morph={morph}
            progress={progress}
            error={error}
            progressLabel="Uploading"
            successLabel="Uploaded"
            onClick={startUpload}
          >
            Upload
          </ButtonToProgress>
          <Button
            type="button"
            variant="outline"
            onClick={() => setFailNext((current) => !current)}
          >
            {failNext ? "Fail next upload: on" : "Fail next upload"}
          </Button>
          {error ? (
            <Button type="button" variant="outline" onClick={retry}>
              Retry
            </Button>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    </div>
  );
}
