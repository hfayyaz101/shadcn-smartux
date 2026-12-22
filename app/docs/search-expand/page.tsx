import { SearchExpandDemo } from "@/components/search-expand-demo";

const usage = `import { SearchExpand } from "@/components/ui/search-expand"

<SearchExpand
  side="right"
  placeholder="Search components"
  onValueChange={(value) => setQuery(value)}
/>`;

export default function SearchExpandPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Search expand</h1>
        <p className="max-w-2xl text-muted-foreground">
          The search icon unrolls into a field. The icon slides as the field
          grows from its side of the layout, then rolls back on close.
        </p>
      </div>

      <SearchExpandDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
