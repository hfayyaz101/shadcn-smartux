import { TabPillGlideDemo } from "@/components/tab-pill-glide-demo";

const usage = `import {
  TabPillGlide,
  TabPillGlideContent,
  TabPillGlideList,
  TabPillGlideTrigger,
} from "@/components/ui/tab-pill-glide"

<TabPillGlide defaultValue="account">
  <TabPillGlideList>
    <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
    <TabPillGlideTrigger value="billing">Billing</TabPillGlideTrigger>
    <TabPillGlideTrigger value="notifications">Notifications</TabPillGlideTrigger>
  </TabPillGlideList>
  <TabPillGlideContent value="account">...</TabPillGlideContent>
</TabPillGlide>`;

export default function TabPillGlidePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-medium tracking-tight">Tab pill glide</h1>
        <p className="max-w-2xl text-muted-foreground">
          The pill front edge moves first. The back edge catches up later, even
          when the jump skips a tab.
        </p>
      </div>

      <TabPillGlideDemo />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Usage</h2>
        <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 text-sm">
          <code>{usage}</code>
        </pre>
      </section>
    </main>
  );
}
