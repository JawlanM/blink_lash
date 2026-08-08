import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  return NextResponse.json(settings);
}

const settingsSchema = z.object({
  businessName: z.string().min(1).max(100),
  heroImageUrl: z.string().url().nullable().optional(),
  heroEyebrow: z.string().max(100),
  heroTitle: z.string().max(100),
  heroTitleItalic: z.string().max(100),
  rating: z.coerce.number().min(0).max(5),
  reviewCount: z.coerce.number().int().min(0),
  ctaHeadline: z.string().max(100),
  ctaHeadlineItalic: z.string().max(100),
  ctaSubtext: z.string().max(300),
  address: z.string().max(200),
  hours: z.string().max(200),
  phone: z.string().max(50),
  instagramUrl: z.string().url().nullable().optional().or(z.literal("")),
  facebookUrl: z.string().url().nullable().optional().or(z.literal("")),
});

export async function PUT(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings data." }, { status: 400 });
  }

  const data = { ...parsed.data };
  if (data.instagramUrl === "") data.instagramUrl = null;
  if (data.facebookUrl === "") data.facebookUrl = null;

  const settings = await prisma.siteSettings.update({
    where: { id: "singleton" },
    data,
  });
  return NextResponse.json(settings);
}
