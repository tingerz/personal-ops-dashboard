"use server";

import { prisma } from "@/lib/db";
import { classify } from "@/lib/classifier";
import { revalidatePath } from "next/cache";

export async function createItem(rawText: string) {
  const result = classify(rawText);

  let contactId: string | null = null;
  if (result.contactName) {
    let contact = await prisma.contact.findFirst({
      where: { name: { equals: result.contactName } },
    });
    if (!contact) {
      contact = await prisma.contact.create({
        data: { name: result.contactName },
      });
    }
    contactId = contact.id;
  }

  const item = await prisma.item.create({
    data: {
      rawText,
      title: result.title,
      category: result.category,
      priority: result.priority,
      suggestedDate: result.suggestedDate,
      dueDate: result.suggestedDate,
      source: result.source,
      contactId,
    },
    include: { contact: true },
  });

  revalidatePath("/");
  revalidatePath("/relationships");
  revalidatePath("/calendar");
  return item;
}

export async function updateItemStatus(id: string, status: string) {
  await prisma.item.update({
    where: { id },
    data: { status },
  });
  revalidatePath("/");
  revalidatePath("/relationships");
}

export async function snoozeItem(id: string, until: Date) {
  await prisma.item.update({
    where: { id },
    data: {
      status: "snoozed",
      snoozedUntil: until,
    },
  });
  revalidatePath("/");
}

export async function unsnoozeDueItems() {
  const now = new Date();
  await prisma.item.updateMany({
    where: {
      status: "snoozed",
      snoozedUntil: { lte: now },
    },
    data: { status: "active" },
  });
}

export async function updateItem(
  id: string,
  data: {
    title?: string;
    category?: string;
    priority?: string;
    dueDate?: Date | null;
    notes?: string;
    contactId?: string | null;
  }
) {
  await prisma.item.update({
    where: { id },
    data,
  });
  revalidatePath("/");
  revalidatePath("/relationships");
}

export async function deleteItem(id: string) {
  await prisma.item.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/relationships");
}

export async function createContact(data: {
  name: string;
  email?: string;
  company?: string;
  notes?: string;
}) {
  const contact = await prisma.contact.create({ data });
  revalidatePath("/relationships");
  return contact;
}

export async function createCalendarEvent(data: {
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
}) {
  const event = await prisma.calendarEvent.create({ data });
  revalidatePath("/calendar");
  return event;
}
