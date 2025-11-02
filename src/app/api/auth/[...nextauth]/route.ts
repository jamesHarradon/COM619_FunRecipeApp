import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectToDatabase } from '../../../lib/mongoose';
import { User } from '../../../models/User';
import bcrypt from 'bcryptjs';

declare module 'next-auth' {
  interface Session {
    user: {
      username?: string;
      image?: string | null;
      theme?: string;
      preferredUnits?: string;
    };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'username' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        try {
          await connectToDatabase();
          const user = (await User.findOne({
            username: credentials.username,
          }).lean()) as any;
          if (!user) return null;

          // Verify password
          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.passwordHash,
          );
          if (!isValidPassword) return null;

          // Return user in NextAuth format
          return {
            id: user._id.toString(),
            username: user.username,
            theme: user.theme,
            preferredUnits: user.preferredUnits,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.username = (user as any).username;
        token.theme = (user as any).theme;
        token.preferredUnits = (user as any).preferredUnits;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).username = token.username as string;
        (session.user as any).theme = token.theme as string;
        (session.user as any).preferredUnits = token.preferredUnits as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt' },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
