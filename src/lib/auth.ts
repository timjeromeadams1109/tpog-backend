import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "admin@tpog.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        // Fail closed, never fall back to a guessable default: if ADMIN_PASSWORD
        // isn't configured, no credentials login is possible rather than "admin".
        if (!ADMIN_PASSWORD) return null;

        if (credentials.email === ADMIN_EMAIL && credentials.password === ADMIN_PASSWORD) {
          return { id: "1", email: ADMIN_EMAIL, name: "Admin" };
        }
        return null;
      },
    }),
  ],
  pages: { signIn: "/auth/signin" },
  session: { strategy: "jwt" },
  // No fallback secret: NextAuth warns loudly if NEXTAUTH_SECRET is unset in
  // production rather than silently signing JWTs with a fixed, guessable value.
  secret: process.env.NEXTAUTH_SECRET,
};
