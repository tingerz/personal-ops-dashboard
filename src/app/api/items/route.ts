import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { Item } from "@/generated/prisma/client";

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get("status") || "active";
  const category = searchParams.get("category");
  const contactId = searchParams.get("contactId");

  const where: Record<string, unknown> = {};

  if (status === "active") {
    where.OR = [
      { status: "active" },
      { status: "snoozed", snoozedUntil: { lte: new Date() } },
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
      { dueDate: "asc" },
      { createdAt: "desc" },
    ],
  });

  items.sort((a: Item, b: Item) => {
    const pa = PRIORITY_ORDER[a.priority] ?? 1;
    const pb = PRIORITY_ORDER[b.priority] ?? 1;
    return pa - pb;
  });

  return Response.json(items);
}
