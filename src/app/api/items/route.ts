import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get("status") || "active";
  const category = searchParams.get("category");
  const contactId = searchParams.get("contactId");

  const where: Record<string, unknown> = {};

  if (status === "active") {
    where.status = { in: ["active"] };
    where.OR = [
      { snoozedUntil: null },
      { snoozedUntil: { lte: new Date() } },
    ];
  } else if (status !== "all") {
    where.status = status;
  }

  if (category) where.category = category;
  if (contactId) where.contactId = contactId;

  const items = await prisma.item.findMany({
    where,
    include: { contact: true, calendarEvent: true },
    orderBy: [
      { priority: "asc" },
      { dueDate: "asc" },
      { createdAt: "desc" },
    ],
  });

  return Response.json(items);
}
