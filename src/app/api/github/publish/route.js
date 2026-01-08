// import { cookies } from 'next/headers';
// import { Octokit } from '@octokit/rest';

// export async function POST(request) {
//   try {
//     const { files, repoName = `ai-website-${Date.now()}` } = await request.json();
//     const token = cookies().get('github_token')?.value;

//     if (!token) {
//       return Response.json({ success: false, error: 'Not connected to GitHub' });
//     }

//     const octokit = new Octokit({ auth: token });

//     const repoResponse = await octokit.rest.repos.createForAuthenticatedUser({
//       name: repoName,
//       description: 'AI-generated website from AI Website Builder',
//       private: false,
//       auto_init: true,
//     });

//     const repo = repoResponse.data;

//     const uploadPromises = Object.entries(files).map(async ([filename, content]) => {
//       if (filename.includes('error')) return;

//       await octokit.rest.repos.createOrUpdateFileContents({
//         owner: repo.owner.login,
//         repo: repo.name,
//         path: filename,
//         message: `Add ${filename}`,
//         content: Buffer.from(content, 'utf8').toString('base64'),
//       });
//     });

//     await Promise.all(uploadPromises);

//     return Response.json({
//       success: true,
//       repoUrl: repo.html_url,
//       repoName: repo.full_name,
//       message: `Published to ${repo.full_name}!`
//     });

//   } catch (error) {
//     console.error('Publish error:', error);
//     return Response.json({ success: false, error: error.message });
//   }
// }







2222
// import { cookies } from 'next/headers';
// import { Octokit } from '@octokit/rest';
// import { NextResponse } from 'next/server';

// export async function POST(request) {
//   try {
//     const { files, repoName = `ai-website-${Date.now()}` } = await request.json();
//     const token = cookies().get('github_token')?.value;

//     if (!token) {
//       return NextResponse.json({ success: false, error: 'Not connected to GitHub' }, { status: 401 });
//     }

//     const octokit = new Octokit({ auth: token });

//     const repoResponse = await octokit.rest.repos.createForAuthenticatedUser({
//       name: repoName,
//       description: 'AI-generated website from AI Website Builder',
//       private: false,
//       auto_init: true,
//     });

//     const repo = repoResponse.data;

//     const uploadPromises = Object.entries(files).map(async ([filename, content]) => {
//       if (filename.includes('error')) return;

//       await octokit.rest.repos.createOrUpdateFileContents({
//         owner: repo.owner.login,
//         repo: repo.name,
//         path: filename,
//         message: `Add ${filename}`,
//         content: Buffer.from(content, 'utf8').toString('base64'),
//       });
//     });

//     await Promise.all(uploadPromises);

//     return NextResponse.json({
//       success: true,
//       repoUrl: repo.html_url,
//       repoName: repo.full_name,
//       message: `Published to ${repo.full_name}!`
//     });

//   } catch (error) {
//     console.error('Publish error:', error);
//     return NextResponse.json({ success: false, error: error.message }, { status: 500 });
//   }
// }

// import { NextResponse } from 'next/server';
// import { cookies } from 'next/headers';
// import { Octokit } from '@octokit/rest';

// export async function POST(request) {
//   try {
//     console.log("🚀 Publish HIT!");
    
//     const cookieStore = cookies(); // Next.js 16 fix
//     const { files, repoName = `ai-website-${Date.now()}` } = await request.json();
    
//     const token = cookieStore.get('github_token')?.value;
//     console.log("🔑 Publish token:", token ? "FOUND" : "MISSING");

//     if (!token) {
//       return NextResponse.json({ success: false, error: 'Not connected to GitHub' }, { status: 401 });
//     }

//     const octokit = new Octokit({ auth: token });

//     console.log("📦 Creating repo:", repoName);
//     const repoResponse = await octokit.rest.repos.createForAuthenticatedUser({
//       name: repoName,
//       description: 'AI-generated website from AI Website Builder',
//       private: false,
//       auto_init: true,
//     });

//     const repo = repoResponse.data;
//     console.log("✅ Repo created:", repo.full_name);

//     console.log("📤 Uploading files...");
//     const uploadPromises = Object.entries(files).map(async ([filename, content]) => {
//       if (filename.includes('error')) return;
      
//       console.log(`📄 Uploading ${filename}`);
//       await octokit.rest.repos.createOrUpdateFileContents({
//         owner: repo.owner.login,
//         repo: repo.name,
//         path: filename,
//         message: `Add ${filename}`,
//         content: Buffer.from(content, 'utf8').toString('base64'),
//       });
//     });

//     await Promise.all(uploadPromises);
//     console.log("✅ ALL FILES UPLOADED!");

//     return NextResponse.json({
//       success: true,
//       repoUrl: repo.html_url,
//       repoName: repo.full_name,
//       message: `Published to ${repo.full_name}!`
//     });

//   } catch (error) {
//     console.error('💥 Publish ERROR:', error.message);
//     return NextResponse.json({ success: false, error: error.message }, { status: 500 });
//   }
// }
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { Octokit } from '@octokit/rest';

export async function POST(request) {
  try {
    console.log("🚀 Publish HIT!");

    // ✅ Next.js 16: cookies is async
    const cookieStore = await cookies();
    const token = cookieStore.get('github_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Not connected to GitHub' },
        { status: 401 }
      );
    }

    const { files, repoName = `ai-website-${Date.now()}` } = await request.json();

    const octokit = new Octokit({ auth: token });

    // 1️⃣ Create repo
    const repoRes = await octokit.rest.repos.createForAuthenticatedUser({
      name: repoName,
      description: 'AI-generated website from AI Website Builder',
      private: false,
      auto_init: true, // creates README.md
    });

    const owner = repoRes.data.owner.login;
    const repo = repoRes.data.name;

    console.log("✅ Repo created:", `${owner}/${repo}`);

    // 2️⃣ Upload files safely (create OR update)
    for (const [path, content] of Object.entries(files)) {
      if (!content || path.includes('error')) continue;

      let sha;

      try {
        // Check if file already exists
        const existing = await octokit.rest.repos.getContent({
          owner,
          repo,
          path,
        });

        sha = existing.data.sha;
        console.log(`🔄 Updating ${path}`);
      } catch (err) {
        // File does not exist → create
        console.log(`🆕 Creating ${path}`);
      }

      await octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path,
        message: `Add ${path}`,
        content: Buffer.from(content).toString('base64'),
        ...(sha && { sha }), // only include sha if exists
      });
    }

    console.log("🎉 ALL FILES PUBLISHED");

    return NextResponse.json({
      success: true,
      repoUrl: `https://github.com/${owner}/${repo}`,
    });

  } catch (error) {
    console.error("💥 Publish ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
