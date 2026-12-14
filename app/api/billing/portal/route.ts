import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";

export async function POST() {
  const { user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = process.env.PAYPAL_MODE === "live"
    ? "https://www.paypal.com/myaccount/autopay/"
    : "https://www.sandbox.paypal.com/myaccount/autopay/";
  return NextResponse.json({ url });
}
