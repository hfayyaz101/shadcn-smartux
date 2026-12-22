"use client";

import * as React from "react";
import { SearchExpand } from "@/components/ui/search-expand";

export function SearchExpandDemo() {
  const [leftQuery, setLeftQuery] = React.useState("");
  const [rightQuery, setRightQuery] = React.useState("");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <SearchExpand
          side="left"
          placeholder="Search files"
          onValueChange={setLeftQuery}
        />
        <p className="min-w-0 truncate text-sm text-muted-foreground">
          {leftQuery ? `Left query: ${leftQuery}` : "Icon on the left"}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <p className="min-w-0 truncate text-sm text-muted-foreground">
          {rightQuery ? `Right query: ${rightQuery}` : "Icon on the right"}
        </p>
        <SearchExpand
          side="right"
          placeholder="Search files"
          onValueChange={setRightQuery}
        />
      </div>
    </div>
  );
}
