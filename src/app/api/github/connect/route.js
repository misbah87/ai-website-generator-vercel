// import { cookies } from 'next/headers';

// export async function GET(request) {
//   const { searchParams } = new URL(request.url);
//   const code = searchParams.get('code');
  
//   if (!code) {
//     const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo`;
//     return Response.redirect(githubAuthUrl);
//   }

//   try {
//     const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
//       method: 'POST',
//       headers: {
//         'Accept': 'application/json',
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         client_id: process.env.GITHUB_CLIENT_ID,
//         client_secret: process.env.GITHUB_CLIENT_SECRET,
//         code,
//       }),
//     });

//     const tokenData = await tokenRes.json();
//     const token = tokenData.access_token;

//     if (!token) {
//       throw new Error('Failed to get GitHub token');
//     }

//     cookies().set('github_token', token, { 
//       httpOnly: true, 
//       secure: process.env.NODE_ENV === 'production',
//       maxAge: 60 * 60 * 24 * 30 
//     });

//     return Response.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=success`);
//   } catch (error) {
//     console.error('GitHub auth error:', error);
//     return Response.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=error`);
//   }
// }
// import { cookies } from 'next/headers';
// import { cookies } from 'next/headers';
// import { NextResponse } from 'next/server';

// export async function GET(request) {
//   console.log("🌐 GitHub Callback HIT!");
//   console.log("🔑 Client ID loaded:", process.env.GITHUB_CLIENT_ID ? "YES" : "NO");
//   console.log("🔑 Secret loaded:", process.env.GITHUB_CLIENT_SECRET ? "YES" : "NO");
  
//   const { searchParams } = new URL(request.url);
//   const code = searchParams.get('code');
//   console.log("📄 Code received:", code ? code.substring(0, 20) + "..." : "NO CODE");
  
//   if (!code) {
//     console.log("❌ No code - redirect to GitHub login");
//     const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo`;
//     return NextResponse.redirect(githubAuthUrl);
//   }

//   try {
//     console.log("🔄 Fetching token from GitHub...");
    
//     const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
//       method: 'POST',
//       headers: {
//         'Accept': 'application/json',
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         client_id: process.env.GITHUB_CLIENT_ID,
//         client_secret: process.env.GITHUB_CLIENT_SECRET,
//         code,
//       }),
//     });

//     console.log("📡 Token response status:", tokenRes.status);
//     const tokenData = await tokenRes.json();
//     console.log("📄 Token response:", JSON.stringify(tokenData, null, 2));
    
//     const token = tokenData.access_token;

//     if (!token) {
//       console.error("❌ NO TOKEN! Response:", tokenData);
//       throw new Error('Failed to get GitHub token: ' + JSON.stringify(tokenData));
//     }

//     console.log("✅ TOKEN SUCCESS:", token.substring(0, 10) + "...");
    
//     cookies().set('github_token', token, { 
//       httpOnly: true, 
//       secure: process.env.NODE_ENV === 'production',
//       maxAge: 60 * 60 * 24 * 30 
//     });

//     console.log("✅ Token saved! Redirecting to success...");
//     return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=success`);
//   } catch (error) {
//     console.error("💥 FULL ERROR:", error);
//     return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=error&msg=${encodeURIComponent(error.message)}`);
//   }
// }
// import { headers, cookies } from 'next/headers';
// import { NextResponse } from 'next/server';

// export async function GET(request) {
//   console.log("🌐 GitHub Callback HIT!");
  
//   const cookieStore = cookies();
//   const headerStore = headers();
  
//   console.log("🔑 Client ID:", process.env.GITHUB_CLIENT_ID ? "LOADED" : "MISSING");
  
//   const { searchParams } = new URL(request.url);
//   const code = searchParams.get('code');
//   console.log("📄 Code:", code ? "RECEIVED" : "MISSING");
  
//   if (!code) {
//     const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo`;
//     return NextResponse.redirect(githubAuthUrl);
//   }

//   try {
//     const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
//       method: 'POST',
//       headers: {
//         'Accept': 'application/json',
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         client_id: process.env.GITHUB_CLIENT_ID,
//         client_secret: process.env.GITHUB_CLIENT_SECRET,
//         code,
//       }),
//     });

//     const tokenData = await tokenRes.json();
//     const token = tokenData.access_token;

//     if (!token) {
//       throw new Error('No access token received');
//     }

//     console.log("✅ TOKEN:", token.substring(0, 10) + "...");

//     // Next.js 16 + Turbopack: Set cookie via NextResponse
//     const response = NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=success`);
//     response.cookies.set('github_token', token, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       maxAge: 60 * 60 * 24 * 30,
//     });

//     console.log("✅ SUCCESS! Token set!");
//     return response;

//   } catch (error) {
//     console.error("💥 ERROR:", error.message);
//     const errorResponse = NextResponse.redirect(`${process.env.NEXT_PUBLIC_SITE_URL}/?github=error`);
//     return errorResponse;
//   }
// }
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request) {
  console.log("🌐 GitHub Callback HIT!");

  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  console.log("📄 Code:", code ? "RECEIVED" : "MISSING");
  console.log("🔑 Client ID:", process.env.GITHUB_CLIENT_ID ? "LOADED" : "MISSING");

  // Step 1: Redirect user to GitHub OAuth
  if (!code) {
    const githubAuthUrl =
      `https://github.com/login/oauth/authorize` +
      `?client_id=${process.env.GITHUB_CLIENT_ID}` +
      `&scope=repo`;

    return NextResponse.redirect(githubAuthUrl);
  }

  try {
    // Step 2: Exchange code for access token
    const tokenRes = await fetch(
      'https://github.com/login/oauth/access_token',
      {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
        }),
      }
    );

    const tokenData = await tokenRes.json();
    const token = tokenData.access_token;

    if (!token) {
      throw new Error('GitHub token not received');
    }

    console.log("✅ TOKEN RECEIVED");

    // ✅ Next.js 16 FIX
    const cookieStore = await cookies();

    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}/?github=success`
    );

    response.cookies.set('github_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    console.log("✅ GitHub token stored in cookie");
    return response;

  } catch (error) {
    console.error("💥 GitHub OAuth ERROR:", error);

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_SITE_URL}/?github=error`
    );
  }
}
