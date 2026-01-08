// import { previewStore } from '@/app/api/preview/store';

// export default function PreviewPage({ params }) {
//   const data = previewStore.get(params.id);

//   if (!data) {
//     return (
//       <div style={{ padding: 40, fontFamily: 'monospace' }}>
//         ❌ Preview expired or not found
//       </div>
//     );
//   }

//   const combinedHtml = `
// <!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8" />
// <style>${data.css}</style>
// </head>
// <body>
// ${data.html}
// <script>${data.js}</script>
// </body>
// </html>
// `;

//   return (
//     <iframe
//       srcDoc={combinedHtml}
//       style={{
//         width: '100vw',
//         height: '100vh',
//         border: 'none',
//       }}
//       title="Preview"
//     />
//   );
// }
import { previewStore } from '@/app/api/preview/store';

export default async function PreviewPage({ params }) {
  const { id } = await params; // ✅ REQUIRED in Next 16

  const data = previewStore.get(id);

  if (!data) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <h1 className="text-2xl font-bold">❌ Preview not found</h1>
      </div>
    );
  }

  const html = data.files['index.html'] || '';
  const css = data.files['styles.css'] || '';

  const combinedHtml = html.replace(
    '</head>',
    `<style>${css}</style></head>`
  );

  return (
    <iframe
      srcDoc={combinedHtml}
      className="w-screen h-screen border-none"
      title="Preview"
    />
  );
}
