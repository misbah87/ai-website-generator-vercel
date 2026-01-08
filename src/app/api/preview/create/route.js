
// import { NextResponse } from 'next/server';
// import { previewStore } from '../../preview/store';

// export async function POST(request) {
//   try {
//     const { files } = await request.json();

//     const id = Math.random().toString(36).slice(2, 10);

//     previewStore.set(id, {
//       html: files['index.html'] || '',
//       css: files['styles.css'] || '',
//       js: files['script.js'] || '',
//       createdAt: Date.now(),
//     });

//     return NextResponse.json({
//       success: true,
//       previewUrl: `/preview/${id}`,
//     });
//   } catch (error) {
//     return NextResponse.json(
//       { success: false, error: error.message },
//       { status: 500 }
//     );
//   }
// }
//import { NextResponse } from 'next/server';
import { NextResponse } from 'next/server';
import { previewStore } from '../store';

export async function POST(req) {
  try {
    const body = await req.json();
    const { files } = body;

    if (!files || Object.keys(files).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No files provided' },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();

    previewStore.set(id, {
      files,
      createdAt: Date.now(),
    });

    return NextResponse.json({
      success: true,
      previewUrl: `/preview/${id}`,
    });

  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || 'Preview error' },
      { status: 500 }
    );
  }
}
