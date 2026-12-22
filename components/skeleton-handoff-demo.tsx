"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { SkeletonHandoff } from "@/components/ui/skeleton-handoff";

function ProfileCard() {
  return (
    <div className="flex gap-3 rounded-xl border p-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
        AR
      </div>
      <div className="space-y-1">
        <p className="font-medium">Amina Rahman</p>
        <p className="text-sm text-muted-foreground">Product designer</p>
        <p className="text-sm text-muted-foreground">Karachi · Available now</p>
      </div>
    </div>
  );
}

function MixedCard() {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="h-28 bg-muted" />
      <div className="space-y-1 p-4">
        <p className="font-medium">Studio notes</p>
        <p className="text-sm text-muted-foreground">
          Image, title, and body share the same shimmer handoff.
        </p>
      </div>
    </div>
  );
}

export function SkeletonHandoffDemo() {
  const [loading, setLoading] = React.useState(true);

  const replay = () => {
    setLoading(true);
  };

  React.useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setLoading(false), 1600);
    return () => window.clearTimeout(id);
  }, [loading]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" onClick={replay}>
          Replay loading
        </Button>
        <p className="text-sm text-muted-foreground">
          The shimmer keeps moving, and the card appears in its wake.
        </p>
      </div>
      <SkeletonHandoff loading={loading}>
        <ProfileCard />
      </SkeletonHandoff>
      <SkeletonHandoff loading={loading}>
        <MixedCard />
      </SkeletonHandoff>
    </div>
  );
}
