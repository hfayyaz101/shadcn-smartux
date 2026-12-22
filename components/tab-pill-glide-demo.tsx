"use client";

import {
  TabPillGlide,
  TabPillGlideContent,
  TabPillGlideList,
  TabPillGlideTrigger,
} from "@/components/ui/tab-pill-glide";

export function TabPillGlideDemo() {
  return (
    <div className="space-y-6">
      <TabPillGlide defaultValue="account">
        <TabPillGlideList>
          <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
          <TabPillGlideTrigger value="billing">Billing</TabPillGlideTrigger>
          <TabPillGlideTrigger value="notifications">
            Notifications
          </TabPillGlideTrigger>
        </TabPillGlideList>
        <TabPillGlideContent value="account" className="rounded-xl border p-4">
          <p className="font-medium">Account</p>
          <p className="mt-1 text-muted-foreground">
            Name, email, and sign-in details. Jump to Notifications to see the
            pill stretch across Billing.
          </p>
        </TabPillGlideContent>
        <TabPillGlideContent value="billing" className="rounded-xl border p-4">
          <p className="font-medium">Billing</p>
          <p className="mt-1 text-muted-foreground">
            Plan, invoices, and payment method.
          </p>
        </TabPillGlideContent>
        <TabPillGlideContent
          value="notifications"
          className="rounded-xl border p-4"
        >
          <p className="font-medium">Notifications</p>
          <p className="mt-1 text-muted-foreground">
            Email and product alerts for this workspace.
          </p>
        </TabPillGlideContent>
      </TabPillGlide>

      <TabPillGlide defaultValue="account">
        <TabPillGlideList>
          <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
          <TabPillGlideTrigger value="billing" disabled>
            Billing
          </TabPillGlideTrigger>
          <TabPillGlideTrigger value="notifications">
            Notifications
          </TabPillGlideTrigger>
        </TabPillGlideList>
        <TabPillGlideContent value="account" className="text-sm text-muted-foreground">
          Billing is disabled. The pill will not glide there.
        </TabPillGlideContent>
        <TabPillGlideContent
          value="notifications"
          className="text-sm text-muted-foreground"
        >
          Notifications are still available.
        </TabPillGlideContent>
      </TabPillGlide>
    </div>
  );
}
