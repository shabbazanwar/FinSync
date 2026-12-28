import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signInSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rateLimit";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  // Auth.js only auto-trusts the request Host header on Vercel; every other
  // host (Render, Railway, etc.) needs this explicit opt-in, since we set
  // NEXTAUTH_URL ourselves and control what host the app is served on.
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        identifier: {},
        password: {},
      },
      authorize: async (credentials) => {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { identifier, password } = parsed.data;

        // Keyed by identifier rather than IP — the goal is to stop
        // credential-stuffing against one account, which an IP-based limit
        // wouldn't catch from a distributed source. Failing closed (return
        // null) rather than surfacing a distinct error keeps the response
        // identical to "wrong password", per Auth.js's own guidance against
        // hinting at why a login attempt failed.
        if (!(await rateLimit(`login:${identifier.toLowerCase()}`, 10, 15 * 60 * 1000))) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: { OR: [{ email: identifier }, { username: identifier }] },
        });
        if (!user) return null;

        const passwordsMatch = await bcrypt.compare(
          password,
          user.hashedPassword
        );
        if (!passwordsMatch) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
