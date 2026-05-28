import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import jwt from 'jsonwebtoken';

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async session({ session, token }) {
      // Inject the signed JWT token into the session object so the client can use it in headers
      const signedToken = jwt.sign(token, process.env.NEXTAUTH_SECRET as string);
      (session as any).accessToken = signedToken;
      return session;
    },
  },
  pages: {
    signIn: '/login', // We will just use the default NextAuth login page if not defined, but redirect is better.
  },
});

export { handler as GET, handler as POST };
