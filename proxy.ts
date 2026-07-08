import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 1. Cookies se token uthayen
  const token = request.cookies.get('token')?.value;

  // 2. Auth routes ko bypass hone den (In par koi restriction nahi)
  if (
    pathname.startsWith('/login') || 
    pathname.startsWith('/register') || 
    pathname.startsWith('/verify-otp') ||
    pathname.startsWith('/setup')
  ) {
    return NextResponse.next();
  }

  // 3. Agar token nahi hai toh seedha login par bhejen
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    // JWT Token decode karke role nikalen
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));
    const userRole = decoded.role;

    // 🛑 RULE 1: Sales Agent onboarding par nahi bhatak sakta, direct dashboard jaye
    if (userRole === 'SALES_AGENT' && pathname.startsWith('/onboarding')) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // 👑 RULE 2: Admin Steps Management (Shakir ke flow ke mutabiq)
    if (userRole === 'ADMIN') {
      const res = await fetch('http://localhost:3000/api/v1/onboarding', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const resData = await res.json();
      const onboardingStatus = resData?.data?.status; // 'IN_PROGRESS' ya 'COMPLETED'

      // ✅ Agar onboarding mukammal (COMPLETED) ho chuki hai, toh use waapas onboarding pages par mat jaane do
      if (onboardingStatus === 'COMPLETED' && pathname.startsWith('/onboarding')) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

      // 🔐 Agar onboarding abhi chal rahi hai (IN_PROGRESS) aur Admin direct URL badal kar dashboard kholne ki koshish kare, toh use waapas onboarding par phekho
      if (onboardingStatus !== 'COMPLETED' && pathname.startsWith('/dashboard')) {
        return NextResponse.redirect(new URL('/onboarding', request.url));
      }
      
      // ✨ NOTE: Agar user /onboarding/payment ya /onboarding/team par hai aur status IN_PROGRESS hai, 
      // toh yeh proxy use redirect NAHI karega. User sakoon se apna form fill kar sakega!
    }
  } catch (error) {
    console.error("Proxy evaluation failed:", error);
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

// Sirf in routes par proxy active hoga
export const config = {
  matcher: ['/dashboard/:path*', '/onboarding/:path*'],
};