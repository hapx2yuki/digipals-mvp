import { NextResponse } from "next/server";
import { members } from "@/lib/data/members";

export async function GET() {
  let totalPaid = 0;
  let totalAttendance = 0;

  members.forEach((m) => {
    totalPaid += m.total_paid;
    totalAttendance += m.attendance_rate;
  });

  return NextResponse.json({
    data: {
      total: members.length,
      total_paid: totalPaid,
      average_attendance_rate: Math.round((totalAttendance / members.length) * 100) / 100,
      average_paid: Math.round(totalPaid / members.length),
    },
  });
}
