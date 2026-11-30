import { DesignEditor } from "@/features/studio/design-editor";
import { loadStudy } from "@/features/studio/server";

export default async function DesignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { study, workspace } = await loadStudy(id);
  return <DesignEditor key={`${study.id}-${study.version}`} study={study} canEdit={workspace.role !== "reviewer" && study.status !== "closed"} />;
}
