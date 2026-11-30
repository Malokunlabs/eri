import type { Metadata } from "next";

import { requireWorkspace } from "@/features/studio/server";
import { StudioShell } from "@/features/studio/shell";
import { TemplatePicker } from "@/features/studio/template-picker";
import { PageTitle } from "@/features/studio/ui";

export const metadata: Metadata = { title: "New study" };

export default async function NewStudy() {
  const { workspace } = await requireWorkspace();
  return (
    <StudioShell workspace={workspace.name} plan={workspace.plan}>
      <PageTitle kicker="New study" title="Pick a starting point" />
      <p className="mt-3 max-w-[60ch] text-[15px] text-eri-grey-11">
        Every template brings questions, a consent script and a field guide built from studies Eri has run in Nigerian markets. Change anything before you launch.
      </p>
      <TemplatePicker workspaceId={workspace.id} canEdit={workspace.role !== "reviewer"} />
    </StudioShell>
  );
}
