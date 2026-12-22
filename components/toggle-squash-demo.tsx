"use client";

import * as React from "react";
import { ToggleSquash } from "@/components/ui/toggle-squash";

export function ToggleSquashDemo() {
  const [airplane, setAirplane] = React.useState(false);
  const [wifi, setWifi] = React.useState(true);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <div>
          <p className="font-medium">Airplane mode</p>
          <p className="text-sm text-muted-foreground">
            Drag the knob, or click to toggle.
          </p>
        </div>
        <ToggleSquash
          checked={airplane}
          onCheckedChange={setAirplane}
          aria-label="Airplane mode"
        />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <div>
          <p className="font-medium">Wi-Fi</p>
          <p className="text-sm text-muted-foreground">
            {wifi ? "Connected" : "Off"}
          </p>
        </div>
        <ToggleSquash
          checked={wifi}
          onCheckedChange={setWifi}
          aria-label="Wi-Fi"
        />
      </div>

      <ToggleSquash disabled aria-label="Locked setting">
        Disabled
      </ToggleSquash>
    </div>
  );
}
