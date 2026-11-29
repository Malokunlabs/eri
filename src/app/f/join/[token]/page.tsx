import { JoinField } from "@/features/studio/field/join";

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <JoinField token={token} />;
}
