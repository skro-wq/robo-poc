import type { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Demo mode: accept any email/password for the PoC
        if (credentials?.email && credentials?.password) {
          return { id: "1", name: credentials.email.split("@")[0], email: credentials.email };
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.user_id = user.id ?? "1";
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as { user_id?: string }).user_id = token.user_id as string;
      return session;
    },
  },
  pages: { signIn: "/login" },
};
