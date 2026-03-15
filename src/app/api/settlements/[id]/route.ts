import { NextRequest, NextResponse } from "next/server";
import { settlements } from "@/lib/data/settlements";
import { errorResponse } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const settlement = settlements.find((s) => s.id === id);
  if (!settlement) {
    return errorResponse("NOT_FOUND", "精算が見つかりません", 404);
  }

  return NextResponse.json({ data: settlement });
}
