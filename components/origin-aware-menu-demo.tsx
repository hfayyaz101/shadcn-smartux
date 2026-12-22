"use client";

import * as React from "react";
import {
  OriginAwareMenu,
  OriginAwareMenuContent,
  OriginAwareMenuItem,
  OriginAwareMenuTrigger,
} from "@/components/ui/origin-aware-menu";

export function OriginAwareMenuDemo() {
  const [status, setStatus] = React.useState(
    "Open Actions. The menu grows from the button."
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <div>
          <p className="text-sm font-medium">invoice-final.pdf</p>
          <p className="text-sm text-muted-foreground">2.4 MB</p>
        </div>
        <OriginAwareMenu>
          <OriginAwareMenuTrigger>Actions</OriginAwareMenuTrigger>
          <OriginAwareMenuContent>
            <OriginAwareMenuItem
              onClick={() => setStatus("Edit invoice-final.pdf.")}
            >
              Edit
            </OriginAwareMenuItem>
            <OriginAwareMenuItem
              onClick={() => setStatus("Duplicated invoice-final.pdf.")}
            >
              Duplicate
            </OriginAwareMenuItem>
            <OriginAwareMenuItem
              onClick={() => setStatus("Archived invoice-final.pdf.")}
            >
              Archive
            </OriginAwareMenuItem>
          </OriginAwareMenuContent>
        </OriginAwareMenu>
      </div>
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  );
}
