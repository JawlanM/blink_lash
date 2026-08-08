import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const services = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(services);
}

const serviceSchema = z.object({
  name: z.string().min(1).max(100),
  eyebrow: z.string().max(100).nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
  durationMin: z.coerce.number().int().min(1).max(600),
  price: z.coerce.number().min(0),
  imageUrl: z.string().url().nullable().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = serviceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service data." }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: { ...parsed.data, active: true },
  });
  return NextResponse.json(service);
}
