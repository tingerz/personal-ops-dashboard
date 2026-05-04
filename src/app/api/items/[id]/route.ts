import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (body.dueDate) {
    body.dueDate = new Date(body.dueDate);
  }
  if (body.snoozedUntil) {
    body.snoozedUntil = new Date(body.snoozedUntil);
  }

  const item = await prisma.item.update({
    where: { id },
    data: body,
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
