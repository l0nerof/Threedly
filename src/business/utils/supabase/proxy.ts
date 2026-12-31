import type { Database } from "@/src/business/types/database.generated";
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { LocaleCode } from "../../constants/localization";
import { protectedRoutes } from "../../constants/protectedRoutes";
import { authHref, readReturnPath } from "../returnPath";

/** The address as the router reads it: `/%70rofile` is `/profile` too. */
function decodePath(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // With Fluid compute, don't put this client in a global environment
  // variable. Always create a new one on each request.
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();

  const user = data?.claims;

  const { pathname, search } = request.nextUrl;
  const path = decodePath(pathname);
  const matchedLocale = Object.values(LocaleCode).find(
    (locale) => path === `/${locale}` || path.startsWith(`/${locale}/`),
  );
  const page = matchedLocale ? path.slice(matchedLocale.length + 1) : path;
  const isProtected = protectedRoutes.some(
    (route) => page === route || page.startsWith(`${route}/`),
  );

  if (!user && isProtected) {
    const next = readReturnPath(pathname + search);
    const login = `/${matchedLocale ?? LocaleCode.Ukrainian}${authHref("/login", { next })}`;
    return NextResponse.redirect(new URL(login, request.url));
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
  // creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
