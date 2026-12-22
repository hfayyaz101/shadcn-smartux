"use client";

import * as React from "react";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";

type FileRow = {
  id: string;
  name: string;
  size: string;
};

const INITIAL_FILES: FileRow[] = [
  { id: "invoice", name: "invoice-final.pdf", size: "2.4 MB" },
  { id: "notes", name: "q4-notes.md", size: "18 KB" },
];

export function HoldToConfirmDemo() {
  const [duration, setDuration] = React.useState(1500);
  const [files, setFiles] = React.useState(INITIAL_FILES);
  const [status, setStatus] = React.useState("Hold a delete button to confirm.");

  const removeFile = (id: string, name: string) => {
    setFiles((current) => current.filter((file) => file.id !== id));
    setStatus(`Deleted ${name}.`);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <label className="flex items-center justify-between gap-4 text-sm">
          <span>Hold duration</span>
          <span className="tabular-nums text-muted-foreground">{duration} ms</span>
        </label>
        <input
          type="range"
          min={600}
          max={3000}
          step={100}
          value={duration}
          onChange={(event) => setDuration(Number(event.target.value))}
          className="w-full accent-foreground"
        />
      </div>

      <div className="space-y-3">
        {files.length === 0 ? (
          <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            All sample files deleted.{" "}
            <button
              type="button"
              className="underline underline-offset-4"
              onClick={() => {
                setFiles(INITIAL_FILES);
                setStatus("Hold a delete button to confirm.");
              }}
            >
              Restore files
            </button>
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-4 rounded-xl border p-4"
            >
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">{file.size}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <HoldToConfirm
                  variant="outline"
                  duration={duration}
                  holdLabel="Keep holding"
                  confirmLabel="Deleted"
                  onConfirm={() => removeFile(file.id, file.name)}
                >
                  Hold to delete
                </HoldToConfirm>
                <HoldToConfirm
                  variant="destructive"
                  duration={duration}
                  holdLabel="Keep holding"
                  confirmLabel="Deleted"
                  onConfirm={() => removeFile(file.id, file.name)}
                >
                  Hold to delete
                </HoldToConfirm>
              </div>
            </div>
          ))
        )}
      </div>

      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  );
}
