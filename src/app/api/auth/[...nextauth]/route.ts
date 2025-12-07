/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectToDatabase } from '../../../lib/mongoose';
import { User } from '../../../models/User';
import bcrypt from 'bcryptjs';

declare module 'next-auth' {
  interface Session {
    user: {
      username?: string;
      theme?: string;
      preferredUnits?: string;
      image?: string;
    };
  }
  interface User {
    username?: string;
    theme?: string;
    preferredUnits?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    username?: string;
    theme?: string;
    preferredUnits?: string;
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

          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.passwordHash,
          );
          if (!isValidPassword) return null;

          return {
            id: user._id.toString(),
            username: user.username,
            theme: user.theme || 'default',
            preferredUnits: user.preferredUnits || 'default',
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // When logging in, attach user data from DB
      if (user) {
        token.username = user.username as string;
        token.theme = user.theme as string;
        token.preferredUnits = user.preferredUnits as string;
      }

      // When update() is called, patch the token
      if (trigger === 'update' && session) {
        if (session.username !== undefined)
          token.username = session.username as string;
        if (session.theme !== undefined) token.theme = session.theme as string;
        if (session.preferredUnits !== undefined)
          token.preferredUnits = session.preferredUnits as string;
        if (session.image !== undefined)
          token.picture = session.image as string;
      }

      return token;
    },
    async session({ session, token }) {
      // Sync fields from token → session
      if (token.username) session.user.username = token.username as string;
      if (token.theme) session.user.theme = token.theme as string;
      if (token.preferredUnits)
        session.user.preferredUnits = token.preferredUnits as string;
      if (token.picture) session.user.image = token.picture as string;

      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt' },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
