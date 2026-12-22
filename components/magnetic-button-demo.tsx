"use client";

import * as React from "react";
import { MagneticButton } from "@/components/ui/magnetic-button";

export function MagneticButtonDemo() {
  const [status, setStatus] = React.useState(
    "Move toward the button. It leans with you, and the label leans farther."
  );

  return (
    <div className="space-y-8">
      <div className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-xl border px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">Hero CTA</p>
        <h2 className="text-2xl font-medium tracking-tight">Ship the calmer UI</h2>
        <MagneticButton size="lg" onClick={() => setStatus("Get started clicked.")}>
          Get started
        </MagneticButton>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>

      <div className="flex min-h-44 flex-col items-center justify-center gap-4 rounded-xl border px-6 py-10 text-center">
        <p className="text-sm text-muted-foreground">Idle drift enabled</p>
        <MagneticButton idleDrift variant="outline" size="lg">
          Keep floating
        </MagneticButton>
      </div>

      <div className="flex justify-center">
        <MagneticButton disabled>Disabled</MagneticButton>
      </div>
    </div>
  );
}
