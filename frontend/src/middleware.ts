export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - login (the login page itself)
     * - api/auth (authentication API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - astratest-logo.png
     */
    '/((?!login|api/auth|_next/static|_next/image|favicon.ico|astratest-logo.png).*)',
  ],
};
