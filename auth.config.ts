import type { NextAuthConfig } from "next-auth";
import type { JWT } from "next-auth/jwt";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/auth/signin",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.role = (user as { role?: JWT["role"] }).role ?? "CLIENT";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const path = request.nextUrl.pathname;
      const role = auth?.user?.role;

      const protectedPrefixes: Record<string, string> = {
        "/admin": "OWNER",
        "/staff": "STAFF",
        "/client": "CLIENT",
      };

      for (const prefix in protectedPrefixes) {
        if (path.startsWith(prefix)) {
          if (!isLoggedIn) return false;
          if (role !== protectedPrefixes[prefix] && role !== "OWNER") return false;
        }
      }
      return true;
    },
  },
  providers: [],
};