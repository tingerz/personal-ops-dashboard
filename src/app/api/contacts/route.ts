import { prisma } from "@/lib/db";

export async function GET() {
  const contacts = await prisma.contact.findMany({
    include: {
      items: {
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { items: true } },
    },
    orderBy: { name: "asc" },
  });
  return Response.json(contacts);
}
