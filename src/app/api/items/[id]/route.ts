import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

const ALLOWED_KEYS = [
  "title",
  "category",
  "priority",
  "status",
  "dueDate",
  "snoozedUntil",
  "notes",
  "source",
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const data: Record<string, unknown> = {};
  for (const key of ALLOWED_KEYS) {
    if (key in body) {
      data[key] = body[key];
    }
  }

  if (data.dueDate) {
    data.dueDate = new Date(data.dueDate as string);
  }
  if (data.snoozedUntil) {
    data.snoozedUntil = new Date(data.snoozedUntil as string);
  }

  const item = await prisma.item.update({
    where: { id },
    data,
    include: { contact: true },
  });

  return Response.json(item);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.item.delete({ where: { id } });
  return Response.json({ success: true });
}
