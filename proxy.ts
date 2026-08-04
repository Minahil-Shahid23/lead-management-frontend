import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function withNoStore(res: NextResponse) {
  res.headers.set("Cache-Control", "no-store, no-cache, max-age=0, must-revalidate");
  res.headers.set("Pragma", "no-cache");
  res.headers.set("Expires", "0");
  return res;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("accessToken")?.value;

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/verify-otp") ||
    pathname.startsWith("/setup") ||
    pathname.startsWith("/accept-invite") ||
    pathname.startsWith("/invite") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/verify-reset")
  ) {
    return withNoStore(NextResponse.next());
  }

  if (!token) {
    return withNoStore(NextResponse.redirect(new URL("/login", request.url)));
  }

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64));
    const userRole = decoded.role;

    if (userRole === "SALES_AGENT" && pathname.startsWith("/onboarding")) {
      return withNoStore(NextResponse.redirect(new URL("/dashboard", request.url)));
    }

    if (userRole === "ADMIN") {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/onboarding`, {
        headers: { cookie: request.headers.get("cookie") ?? "" },
      });

      const resData = await res.json();
      const onboardingStatus = resData?.data?.status;

      if (
        onboardingStatus === "COMPLETED" &&
        pathname.startsWith("/onboarding")
      ) {
        return withNoStore(NextResponse.redirect(new URL("/dashboard", request.url)));
      }

      if (
        onboardingStatus &&
        onboardingStatus !== "COMPLETED" &&
        pathname.startsWith("/dashboard")
      ) {
        return withNoStore(
          NextResponse.redirect(
            new URL("/onboarding/business-details", request.url),
          ),
        );
      }
    }
  } catch (error) {
    console.error("Proxy evaluation failed:", error);
    return withNoStore(NextResponse.redirect(new URL("/login", request.url)));
  }

  return withNoStore(NextResponse.next());
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/leads/:path*",
    "/settings/:path*",
  ],
};
