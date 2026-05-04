import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";
import { startOfDay, endOfDay, addDays } from "date-fns";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const daysAhead = parseInt(searchParams.get("days") || "7", 10);

  const start = startOfDay(new Date());
  const end = endOfDay(addDays(new Date(), daysAhead));

  const events = await prisma.calendarEvent.findMany({
    where: {
      startTime: { gte: start, lte: end },
    },
    include: { items: true },
    orderBy: { startTime: "asc" },
  });

  const itemsWithDates = await prisma.item.findMany({
    where: {
      status: "active",
      dueDate: { gte: start, lte: end },
    },
    include: { contact: true },
    orderBy: { dueDate: "asc" },
  });

  return Response.json({ events, items: itemsWithDates });
}
