import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { getDb } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/auth/password";
import type { AuthUserDocument } from "@/types/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";

        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          return null;
        }

        const db = await getDb();

        const user = await db
          .collection<AuthUserDocument>("users")
          .findOne({ email });

        // Do not allow login before email verification.
        if (!user || !user.emailVerified) {
          return null;
        }

        // Only active accounts can sign in.
        if (user.status !== "active") {
          return null;
        }

        const passwordIsValid = await verifyPassword(
          password,
          user.passwordHash,
        );

        if (!passwordIsValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.email,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }

      return session;
    },
  },

  pages: {
    signIn: "/sign-in",
  },
});
