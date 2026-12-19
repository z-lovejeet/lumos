import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/app',
  '/semesters',
  '/subjects',
  '/marks',
  '/marking-schemes',
  '/grade-scales',
  '/notes',
  '/profile',
  '/attendance',
  '/calculator',
  '/compare',
  '/health',
  '/predictions',
  '/target-grade',
  '/what-if',
  '/strategy',
  '/chat',
  '/scanner',
  '/transcript',
  '/pyq',
  '/achievements',
  '/export',
  '/career',
]

function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register')
  const isProtectedRoute = isProtectedPath(pathname)

  // Skip session checks on pure public static pages for instant edge responses.
  if (!isAuthRoute && !isProtectedRoute && !pathname.startsWith('/auth')) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Verifies ES256 JWT locally via cached JWKS and refreshes expired sessions automatically.
  const { data, error } = await supabase.auth.getClaims()
  const hasUser = !error && Boolean(data?.claims?.sub)

  if (isProtectedRoute && !hasUser) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (isAuthRoute && hasUser) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
