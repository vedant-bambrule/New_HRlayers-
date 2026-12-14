import { notFound } from "next/navigation";
import { currentUser } from "@/lib/session";
import MemoEditor from "./MemoEditor";
export const dynamic = "force-dynamic";

export default async function MemoPage({ params }: { params: { id: string } }) {
  const { sb } = await currentUser();
  const { data: memo } = await sb.from("memos").select("*").eq("id", params.id).single();
  if (!memo) notFound();
  const { data: findings } = await sb
    .from("findings")
    .select("*")
    .eq("memo_id", params.id)
    .order("start_idx");
  return <MemoEditor memo={memo} findings={findings ?? []} />;
}
