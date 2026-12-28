import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rateLimit";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  if (!(await rateLimit(`password-change:${session.user.id}`, 10, 15 * 60 * 1000))) {
    return Response.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { hashedPassword: true },
  });
  if (!user) return new Response(null, { status: 404 });

  const currentMatches = await bcrypt.compare(
    parsed.data.currentPassword,
    user.hashedPassword
  );
  if (!currentMatches) {
    return Response.json(
      { error: "Current password is incorrect" },
      { status: 400 }
    );
  }

  const hashedPassword = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { hashedPassword },
  });

  return Response.json({ success: true });
}
