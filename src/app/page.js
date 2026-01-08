
//CHAAAAAAAAHHJHHHATTTTTTTT GGGGGGGGGGGGGGPPPPPPPPPPPTTPTPTPTPTPTPPT
'use client';
import './page.css';


import { useState, useEffect, useRef } from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { supabase } from '@/lib/supabaseClient';


import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';

/* ===============================
   FILE PARSER (AI → FILES)
================================ */
function parseFilesFromMarkdown(markdown) {
  const files = {};
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(markdown)) !== null) {
    const lang = (match[1] || 'html').toLowerCase();
    const code = match[2]?.trim();
    if (!code) continue;

    let filename = 'index.html';
    if (lang === 'css') filename = 'styles.css';
    else if (lang === 'js' || lang === 'javascript') filename = 'script.js';

    files[filename] = code;
  }

  if (Object.keys(files).length === 0 && markdown?.trim()) {
    files['index.html'] = markdown.trim();
  }

  return files;
}

/* ===============================
   LOVABLE-STYLE GITHUB EXPORT
================================ */
function formatForGitHub(files) {
  const output = {};

  // Always export index.html
  output['index.html'] =
    files['index.html'] ||
    Object.values(files).join('\n\n');

  if (files['styles.css']) {
    output['styles.css'] = files['styles.css'];
  }

  if (files['script.js']) {
    output['script.js'] = files['script.js'];
  }

  output['README.md'] = `
# AI Generated Website 🚀

Generated using **AI Website Builder**

## How to run
Open \`index.html\` in your browser.

---
Built with ❤️
`;

  return output;
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [files, setFiles] = useState({});
  const [activeFile, setActiveFile] = useState('');
  const [iframeHtml, setIframeHtml] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [githubConnected, setGithubConnected] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState(null);
  // Conversation memory (Lovable-style)
const [conversation, setConversation] = useState([]);
const [showInfo, setShowInfo] = useState(false);
const [showAuth, setShowAuth] = useState(false);
const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
const [user, setUser] = useState(null); // fake user for now
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [viewMode, setViewMode] = useState('split'); 
// 'split' | 'preview' | 'editor'


useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    if (data?.user) {
      setUser(data.user);
      loadLastProject(data.user.id);
    }
  });
}, []);

useEffect(() => {
  const syncUser = async () => {
    const { data } = await supabase.auth.getUser();
    if (data?.user) setUser(data.user);
  };
  syncUser();
}, []);




    /* ===============================
     TEMPLATES (UI ONLY)
  ================================ */
  const templates = [
  {
    title: 'Portfolio Website',
    description: 'Personal portfolio with projects and contact section',
    type: 'portfolio',
    prompt:
      'Create a modern personal portfolio website with a hero section, projects showcase, skills, and contact form using HTML, CSS, and JavaScript.',
  },
  {
    title: 'Business Landing Page',
    description: 'SaaS-style landing page for a startup',
    type: 'saas',
    prompt:
      'Build a professional SaaS landing page with navbar, hero section, features, pricing, testimonials, and footer.',
  },
  {
    title: 'E-commerce Store',
    description: 'Product listing with cart UI',
    type: 'ecom',
    prompt:
      'Design an e-commerce website with product cards, product details, add to cart UI, and checkout page using HTML, CSS, and JavaScript.',
  },
  {
    title: 'Blog Website',
    description: 'Clean blog layout with posts',
    type: 'blog',
    prompt:
      'Create a clean blog website with homepage, blog post list, individual post page, and responsive design.',
  },
];


  

  const initialized = useRef(false);

  /* ===============================
     INIT ACTIVE FILE
  ================================ */
  useEffect(() => {
    if (!initialized.current && Object.keys(files).length > 0) {
      setActiveFile(files['index.html'] ? 'index.html' : Object.keys(files)[0]);
      initialized.current = true;
    }
  }, [files]);

  /* ===============================
     LIVE PREVIEW
  ================================ */
  useEffect(() => {
    const html = files['index.html'] || '';
    const css = files['styles.css'] || '';

    if (html) {
      setIframeHtml(
        html.replace('</head>', `<style>${css}</style></head>`)
      );
    }
  }, [files]);

  /* ===============================
     GITHUB CALLBACK
  ================================ */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('github') === 'success') {
      setGithubConnected(true);
    }
  }, []);

 
async function handleGenerate(e) {
  e.preventDefault();
  if (!prompt.trim()) return;

  setIsGenerating(true);
  initialized.current = false;

  const updatedConversation = [...conversation, prompt];
  setConversation(updatedConversation);

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: `
You are building a website step by step.

Conversation so far:
${updatedConversation.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Generate the updated website code accordingly.
        `,
      }),
    });

    const data = await res.json();
    setFiles(parseFilesFromMarkdown(data.code || ''));
//     saveProject({
//   conversation: updatedConversation,
//   files: parseFilesFromMarkdown(data.code || ''),
// });
if (user) {
  saveProject({
    conversation: updatedConversation,
    files: parseFilesFromMarkdown(data.code || ''),
  });
}


    setPrompt(''); // clear input after each step
  } catch (err) {
    alert(err.message);
  } finally {
    setIsGenerating(false);
  }
}
async function handleLogin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  setUser(data.user);
  setShowAuth(false);
}


async function handleSignup(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  setUser(data.user);
  setShowAuth(false);
}
async function saveProject({ conversation, files }) {
  const {
    data: { user: authUser }
  } = await supabase.auth.getUser();

  if (!authUser) return;

  const { error } = await supabase.from('projects').insert([
    {
      user_id: authUser.id,
      conversation,
      files,
    },
  ]);

  if (error) {
    console.error('Save project error:', error.message);
  }
}

async function loadLastProject(userId) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return;

  if (data.conversation) setConversation(data.conversation);
  if (data.files) setFiles(data.files);
}



  /* ===============================
     CODE EDITOR
  ================================ */
  const highlight = (code) => {
    if (!code) return '';
    if (activeFile.endsWith('.html'))
      return Prism.highlight(code, Prism.languages.markup, 'html');
    if (activeFile.endsWith('.css'))
      return Prism.highlight(code, Prism.languages.css, 'css');
    return Prism.highlight(code, Prism.languages.javascript, 'js');
  };

  /* ===============================
     ZIP DOWNLOAD
  ================================ */
  async function downloadZip() {
    const zip = new JSZip();
    Object.entries(files).forEach(([f, c]) => zip.file(f, c));
    saveAs(await zip.generateAsync({ type: 'blob' }), 'website.zip');
  }

 
async function exportToGitHub() {
  if (!githubConnected) {
    window.location.href = '/api/github/connect';
    return;
  }

  // ✅ Open tab immediately (popup-safe)
  const deployTab = window.open('', '_blank');

  setExporting(true);
  const githubFiles = formatForGitHub(files);

  try {
    const res = await fetch('/api/github/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        files: githubFiles,
        repoName: `ai-website-${Date.now()}`
      }),
    });

    const data = await res.json();

    if (data.success) {
      const vercelUrl = `https://vercel.com/new/import?s=${data.repoUrl}`;
      deployTab.location.href = vercelUrl; // ✅ SAFE
    } else {
      deployTab.close();
      alert(data.error);
    }

  } catch (err) {
    deployTab.close();
    alert(err.message);
  } finally {
    setExporting(false);
  }
}
async function createPreviewLink() {
  try {
    const res = await fetch('/api/preview/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ files }),
    });

    const data = await res.json();

    if (!data.success) {
      alert(data.error);
      return;
    }

    const fullUrl = new URL(
      data.previewUrl,
      window.location.origin
    ).href;

    // Try clipboard (optional)
    try {
      await navigator.clipboard.writeText(fullUrl);
      alert(`🔗 Preview link copied!\n\n${fullUrl}`);
    } catch {
      // Fallback (always works)
      
      window.prompt('🔗 Copy your preview link:', fullUrl);
    }

  } catch (err) {
    alert(err.message);
  }
}



  /* ===============================
     UI
  ================================ */
//   return (
//     // 
//     <div className="app-shell">

//       <h1 className="text-6xl font-black text-center mb-10">
//         AI Website Builder
//       </h1>
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//   {/* <h1 className="text-6xl font-black text-center mb-10">AI Website Builder</h1> */}

//   {user ? (
//     <span style={{ fontSize: '14px', color: '#aaa' }}>
//       {user.email}
//     </span>
//   ) : (
//     <button
//       onClick={() => setShowAuth(true)}
//       style={{
//         background: '#111',
//         border: '1px solid #333',
//         padding: '8px 14px',
//         borderRadius: '10px',
//         fontSize: '14px',
//         color: '#fff'
//       }}
//     >
//       Login
//     </button>
//   )}
// </div>

//       <button
//   onClick={() => setShowInfo(true)}
//   style={{
//     margin: '0 auto 24px',
//     display: 'block',
//     background: '#111',
//     border: '1px solid #333',
//     color: '#fff',
//     padding: '8px 16px',
//     borderRadius: '10px',
//     fontSize: '14px'
//   }}
// >
//   How this works
// </button>

//      {/* ===============================
//     Templates Section
// ================================ */}
// <div className="templates-scroll">
//   {templates.map((tpl, idx) => (
//     <div
//       key={idx}
//       className={`template-card ${
//         activeTemplate === idx ? 'active' : ''
//       }`}
//       onClick={() => {
//         setPrompt(tpl.prompt);
//         setActiveTemplate(idx);
//       }}
//     >
//       <div className={`template-preview preview-${tpl.type}`}>
//         <div className="preview-bar"></div>
//         <div className="preview-box"></div>
//         <div className="preview-box"></div>
//       </div>

//       <div className="template-title">{tpl.title}</div>
//       <div className="template-desc">{tpl.description}</div>
//     </div>
//   ))}
// </div>

 


//       <form onSubmit={handleGenerate} className="max-w-4xl mx-auto space-y-4">
//         <textarea
//           className="w-full p-5 bg-gray-900 border border-gray-700 rounded-xl"
//           rows={5}
//           placeholder="Describe your website..."
//           value={prompt}
//           onChange={(e) => setPrompt(e.target.value)}
//         />
//         <button className="w-full py-4 bg-white text-black rounded-xl font-bold">
//           {isGenerating ? 'Generating...' : 'Generate Website'}
//         </button>
//       </form>

 


//       {Object.keys(files).length > 0 && (
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
//           <Editor
//             value={files[activeFile] || ''}
//             onValueChange={(code) =>
//               setFiles((p) => ({ ...p, [activeFile]: code }))
//             }
//             highlight={highlight}
//             padding={20}
//             className="bg-gray-900 rounded-xl min-h-125"
//           />

//           <iframe
//             srcDoc={iframeHtml}
//             className="w-full h-125 bg-white rounded-xl"
//             title="Preview"
//           />
//         </div>
//       )}

//       {Object.keys(files).length > 0 && (
//         <div className="flex gap-4 mt-8 justify-center">
//           <button onClick={downloadZip} className="px-6 py-3 bg-green-500 rounded-xl">
//             Download ZIP
//           </button>

//           <button
//   onClick={createPreviewLink}
//   className="px-6 py-3 bg-blue-500 rounded-xl text-white font-bold"
// >
//   🔗 Share Preview
// </button>


//           <button
//             onClick={exportToGitHub}
//             disabled={exporting}
//             className="px-6 py-3 bg-purple-600 rounded-xl"
//           >
//             {exporting ? 'Exporting...' : 'Export to GitHub'}
//           </button>
//         </div>
//       )}

/* ===============================
   UI (UPDATED – SaaS Layout)
================================ */
return (
  <div className="app-shell">

    {/* ===============================
        SIDEBAR
    ================================ */}
    <aside className="sidebar">
      <div className="sidebar-top">
        <h2 className="logo">AI Builder</h2>

        {user && (
          <div className="user-email">
            {user.email}
          </div>
        )}
      </div>

      <div className="sidebar-actions">
        <button className="sidebar-btn">➕ New Project</button>
        <button className="sidebar-btn">📁 My Projects</button>
      </div>
    </aside>

    {/* ===============================
        MAIN CONTENT
    ================================ */}
    <main className="main-content">

      {/* Header */}
      <div className="top-bar">
        <h1 className="page-title">WebGenie.ai</h1>

        {!user && (
          <button className="login-btn" onClick={() => setShowAuth(true)}>
            Login
          </button>
        )}
      </div>

      {/* Info Button */}
      <button className="info-btn" onClick={() => setShowInfo(true)}>
        How this works
      </button>

      {/* ===============================
          Templates
      ================================ */}
      <div className="templates-scroll">
        {templates.map((tpl, idx) => (
          <div
            key={idx}
            className={`template-card ${activeTemplate === idx ? 'active' : ''}`}
            onClick={() => {
              setPrompt(tpl.prompt);
              setActiveTemplate(idx);
            }}
          >
            <div className={`template-preview preview-${tpl.type}`}>
              <div className="preview-bar"></div>
              <div className="preview-box"></div>
              <div className="preview-box"></div>
            </div>

            <div className="template-title">{tpl.title}</div>
            <div className="template-desc">{tpl.description}</div>
          </div>
        ))}
      </div>

      {/* ===============================
          Prompt Box (Conversation)
      ================================ */}
      <form onSubmit={handleGenerate} className="prompt-box">
        <textarea
          rows={5}
          placeholder="Describe your website..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button type="submit">
          {isGenerating ? 'Generating...' : 'Generate'}
        </button>
      </form>

      {/* ===============================
          Editor + Preview
      ================================ */}

      {Object.keys(files).length > 0 && (
  <div className="view-toggle">
    <button
      className={viewMode === 'split' ? 'active' : ''}
      onClick={() => setViewMode('split')}
    >
      Split
    </button>
    <button
      className={viewMode === 'editor' ? 'active' : ''}
      onClick={() => setViewMode('editor')}
    >
      Editor
    </button>
    <button
      className={viewMode === 'preview' ? 'active' : ''}
      onClick={() => setViewMode('preview')}
    >
      Preview
    </button>
  </div>
)}

      {Object.keys(files).length > 0 && (
        // <div className="editor-preview">
          <div className={`editor-preview ${viewMode}`}>

          <Editor
            value={files[activeFile] || ''}
            onValueChange={(code) =>
              setFiles((p) => ({ ...p, [activeFile]: code }))
            }
            highlight={highlight}
            padding={20}
            className="code-editor"
          />

          <iframe
            srcDoc={iframeHtml}
            className="preview-frame"
            title="Preview"
          />
        </div>
      )}

      {/* ===============================
          Actions
      ================================ */}
      {Object.keys(files).length > 0 && (
        <div className="action-buttons">
          <button onClick={downloadZip}>Download ZIP</button>
          <button onClick={createPreviewLink}>Share Preview</button>
          <button onClick={exportToGitHub} disabled={exporting}>
            {exporting ? 'Exporting...' : 'Export to GitHub'}
          </button>
        </div>
      )}

    </main>

    {/* ===============================
        MODALS (UNCHANGED)
    ================================ */}
    

      {showInfo && (
  <div
    onClick={() => setShowInfo(false)}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        background: '#0f0f0f',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '520px',
        maxHeight: '80vh',
        overflowY: 'auto',
        border: '1px solid #333'
      }}
    >
      <h2 style={{ fontSize: '20px', marginBottom: '5px' }}>
        How this works
      </h2>

      <h3>Templates</h3>
      <p>Select a template to start faster. It fills the prompt automatically.</p>

      <h3>Prompt & Generate</h3>
      <p>
        Describe what you want. Every time you click Generate, the AI continues
        improving the same website — like a conversation.
      </p>

      <h3>Preview</h3>
      <p>
        Live preview of your website. Each refinement updates it instantly.
      </p>

      <h3>Editor</h3>
      <p>
        Edit HTML, CSS, or JavaScript manually if you want full control.
      </p>

      <h3>Export</h3>
      <p>
        Download as ZIP or publish directly to GitHub and Vercel.
      </p>

      <button
        onClick={() => setShowInfo(false)}
        style={{
          marginTop: '16px',
          background: '#fff',
          color: '#000',
          padding: '8px 14px',
          borderRadius: '10px',
          fontWeight: 'bold'
        }}
      >
        Close
      </button>
    </div>
  </div>
)}
{showAuth && (
  <div
    onClick={() => setShowAuth(false)}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 200
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        background: '#0f0f0f',
        padding: '24px',
        borderRadius: '16px',
        width: '360px',
        border: '1px solid #333'
      }}
    >
      <h2 style={{ marginBottom: '12px' }}>
        {authMode === 'login' ? 'Login' : 'Sign up'}
      </h2>

      <input
  placeholder="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  style={{
    width: '100%',
    padding: '10px',
    marginBottom: '10px',
    background: '#000',
    border: '1px solid #333',
    color: '#fff',
    borderRadius: '8px'
  }}
/>


      <input
  type="password"
  placeholder="Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  style={{
    width: '100%',
    padding: '10px',
    marginBottom: '16px',
    background: '#000',
    border: '1px solid #333',
    color: '#fff',
    borderRadius: '8px'
  }}
/>



<button
  onClick={() =>
    authMode === 'login'
      ? handleLogin(email, password)
      : handleSignup(email, password)
  }
  style={{
    width: '100%',
    background: '#fff',
    color: '#000',
    padding: '10px',
    borderRadius: '10px',
    fontWeight: 'bold'
  }}
>
  {authMode === 'login' ? 'Login' : 'Create account'}
</button>

      <p
        style={{ marginTop: '12px', fontSize: '13px', color: '#aaa', cursor: 'pointer' }}
        onClick={() =>
          setAuthMode(authMode === 'login' ? 'signup' : 'login')
        }
      >
        {authMode === 'login'
          ? 'No account? Sign up'
          : 'Already have an account? Login'}
      </p>
    </div>
  </div>
)}


    </div>
  );
}
