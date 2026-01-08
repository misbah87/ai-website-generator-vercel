// export async function POST(request) {
//     console.log("ENV KEY:", process.env.OPENROUTER_API_KEY);

//     const { prompt } = await request.json();
  
//     const apiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       },
//       body: JSON.stringify({
//         model: "meta-llama/llama-4-maverick",
//         messages: [
//           {
//             role: "system",
//             // content: "You are an expert full-stack developer. When given a user prompt, generate complete, production-ready code using the specified tech stack (such as React, Next.js, Node.js, TypeScript, Python, PostgreSQL, MongoDB, or React Native).Return only the code files needed: if the user asks for HTML/CSS/JS, produce static code for landing pages or UI components; for React, provide components and app structure; for Next.js, include server/app router, API routes, and SEO components; for Tailwind, apply utility classes; for Node.js/Express, return backend APIs; for TypeScript, give types/interfaces/schemas; for Python, provide Flask or FastAPI examples if requested; for databases, include schema/models/config for PostgreSQL or MongoDB; and for React Native, create screens and components. Each output should be a markdown code block labeled with its filename (for example: app.js, index.tsx, schema.sql), and never include explanations—just the code itself. If the user doesn’t specify a stack, select the most appropriate one."
//             content:"You are an expert full-stack website developer. When generating code, produce a single complete HTML file that includes all CSS within a <style> tag in the <head> and inline JS or React code embedded properly. For backend code (Node.js + Express), provide full API route files and server logic separately as needed.  Return only the necessary code files clearly separated with markdown code blocks labeled by filename (e.g., index.html, app.js, server.js), but for frontend, always bundle HTML, CSS(can also use tailwind / bootstrap), JS/React together in a single file for instant preview without manual linking.  Do not generate separate CSS or asset files unless explicitly requested. Never include explanations—only the code output."
            
//           },
//           {
//             role: "user",
//             content: prompt,
//           },
//         ],
//         max_tokens: 10000,
//       }),
//     });
  
//     // LOG the entire API response for debugging
//     const data = await apiRes.json();
// console.log("OpenRouter API response:", JSON.stringify(data, null, 2));

// if (data.error) {
//   return Response.json({ code: `API Error: ${data.error.message}` });
// }

// const generatedCode = data.choices?.[0]?.message?.content;

// if (!generatedCode) {
//   return Response.json({ code: "No website code generated. Try a different prompt." });
// }

// return Response.json({ code: generatedCode });

    
//   }
import { NextResponse } from 'next/server';

export async function POST(request) {
  console.log("ENV KEY:", process.env.OPENROUTER_API_KEY);

  const { prompt } = await request.json();

  const apiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: "meta-llama/llama-4-maverick",
      messages: [
        {
          role: "system",
          content: "You are an expert full-stack website developer. When generating code, produce a single complete HTML file that includes all CSS within a <style> tag in the <head> and inline JS embedded properly. For backend code (Node.js + Express), provide full API route files separately. Return ONLY the necessary code files clearly separated with markdown code blocks labeled by filename (e.g., ### index.html `````` ### server.js ``````). For frontend, always bundle HTML, CSS (can use Tailwind/Bootstrap), JS together in a single file for instant preview. Never include explanations—only the code output."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 5000,
    }),
  });

  const data = await apiRes.json();
  console.log("OpenRouter API response:", JSON.stringify(data, null, 2));

  if (data.error) {
    return NextResponse.json({ code: `API Error: ${data.error.message}` }, { status: 500 });
  }

  const generatedCode = data.choices?.[0]?.message?.content;

  if (!generatedCode) {
    return NextResponse.json({ code: "No website code generated. Try a different prompt." }, { status: 400 });
  }

  return NextResponse.json({ code: generatedCode });
}
