import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { staffInviteEmail } from "@/lib/email-templates";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const staff = await prisma.staffProfile.findMany({
    include: { user: true, availability: true, _count: { select: { bookings: true, reviews: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(staff);
}

const inviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = inviteSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }
  const { email, name, bio } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email }, include: { staffProfile: true } });
  if (existingUser?.staffProfile) {
    return NextResponse.json({ error: "This person is already staff." }, { status: 400 });
  }

  const user = existingUser
    ? await prisma.user.update({
        where: { id: existingUser.id },
        data: { role: existingUser.role === "OWNER" ? "OWNER" : "STAFF", name: name ?? existingUser.name },
      })
    : await prisma.user.create({ data: { email, name, role: "STAFF" } });

  const staffProfile = await prisma.staffProfile.create({
    data: { userId: user.id, bio },
    include: { user: true, availability: true },
  });

  await sendEmail({
    to: email,
    subject: "You've been added to the Blink Lash team",
    html: staffInviteEmail({ name: name || email }),
  }).catch((err) => console.error("Failed to send staff invite email", err));

  return NextResponse.json(staffProfile);
}
