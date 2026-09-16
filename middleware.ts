import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  // हम चेक कर रहे हैं कि कोई /admin पेज खोलने की कोशिश कर रहा है या नहीं
  const url = req.nextUrl;
  
  if (url.pathname.startsWith('/admin')) {
    const basicAuth = req.headers.get('authorization');

    if (basicAuth) {
      const authValue = basicAuth.split(' ')[1];
      const [user, pwd] = atob(authValue).split(':');

      // यहाँ से आपका यूज़रनेम और पासवर्ड चेक होगा
      const validUser = process.env.ADMIN_USERNAME || 'rishabh_verma_02';
      const validPwd = process.env.ADMIN_PASSWORD || 'rishabh735574';

      if (user === validUser && pwd === validPwd) {
        return NextResponse.next();
      }
    }

    // अगर पासवर्ड गलत है या नहीं डाला, तो पॉपअप दिखाओ
    return new NextResponse('Authentication Required', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Secure Admin Area"',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/admin'],
};