import { useState, useEffect, useContext, useRef } from 'react';
import JSZip from 'jszip';
import { useParams, useNavigate } from 'react-router-dom';
import { ToastContext } from '../context/ToastContext.jsx';
import ChatMessage from '../components/ChatMessage.jsx';
import ChatInput from '../components/ChatInput.jsx';
import CodeEditor from '../components/CodeEditor.jsx';
import LivePreview from '../components/LivePreview.jsx';
import { createProject, getProject, updateProject } from '../services/projectService.js';
import { generateCode } from '../services/generationService.js';
import { promptPresets } from '../data/promptPresets.js';
import '../styles/builder.css';

const EXAMPLE_PROMPTS = [
  'A personal portfolio website with a dark theme',
  'A simple calculator app',
  'A weather dashboard with cards',
  'A landing page for a coffee shop',
  'A to-do list app',
  'A countdown timer for New Year',
];

const QUICK_ACTIONS = [
  { label: 'Dark mode', prompt: 'Add a premium dark mode with soft gradients and modern glassmorphism styling.' },
  { label: 'Responsive', prompt: 'Make this design fully responsive and mobile-first for tablet and phone screens.' },
  { label: 'Pricing', prompt: 'Add a pricing section with three plans, feature comparisons, and a strong CTA.' },
  { label: 'Form', prompt: 'Add a polished contact form with name, email, message, and a submit button.' },
  { label: 'Testimonials', prompt: 'Add customer testimonials with avatars, ratings, and social proof cards.' },
  { label: 'Animations', prompt: 'Add smooth motion effects, hover transitions, and subtle animations.' },
];

const STYLE_PRESETS = [
  {
    name: 'Aurora',
    css: '\n:root { --bg: #07111f; --panel: #0d172b; --accent: #7c3aed; --accent-strong: #22d3ee; --text: #edf2ff; --muted: #99a9c7; } body { background: radial-gradient(circle at top, #172554 0%, #07111f 55%); color: var(--text); }',
  },
  {
    name: 'Sunset',
    css: '\n:root { --bg: #fff7ed; --panel: #ffffff; --accent: #f97316; --accent-strong: #fb7185; --text: #1f2937; --muted: #6b7280; } body { background: linear-gradient(135deg, #fff7ed, #ffe4e6); color: var(--text); }',
  },
  {
    name: 'Forest',
    css: '\n:root { --bg: #ecfdf5; --panel: #ffffff; --accent: #10b981; --accent-strong: #059669; --text: #111827; --muted: #4b5563; } body { background: linear-gradient(135deg, #ecfdf5, #dcfce7); color: var(--text); }',
  },
];

const createPage = (name = 'Page', index = 1) => ({
  id: `page-${Date.now()}-${index}`,
  name,
  html: '<main><section class="hero"><h1>New page</h1><p>Start building your next section.</p></section></main>',
  css: 'body { font-family: Arial, sans-serif; margin: 0; } .hero { padding: 48px 24px; text-align: center; }',
  js: '',
});

const splitHtmlCode = (fullCode) => {
  if (!fullCode) return { html: '', css: '', js: '' };

  // Extract CSS from style tags
  let css = '';
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch;
  while ((styleMatch = styleRegex.exec(fullCode)) !== null) {
    if (styleMatch[1]) {
      css += styleMatch[1].trim() + '\n';
    }
  }
  css = css.trim();

  // Extract JS from script tags
  let js = '';
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch;
  while ((scriptMatch = scriptRegex.exec(fullCode)) !== null) {
    const scriptTagOpen = scriptMatch[0];
    if (!/src\s*=/i.test(scriptTagOpen)) {
      if (scriptMatch[1]) {
        js += scriptMatch[1].trim() + '\n';
      }
    }
  }
  js = js.trim();

  // Keep markup in the HTML editor; CSS and JavaScript have their own tabs.
  let html = fullCode
    .replace(styleRegex, '')
    .replace(scriptRegex, (match) => {
      if (/src\s*=/i.test(match)) {
        return match;
      }
      return '';
    });

  return { html, css, js };
};

const getGeneratedParts = (generatedCode) => {
  if (!generatedCode) return { full: '', html: '', css: '', js: '' };

  const suppliedFull = typeof generatedCode === 'string'
    ? generatedCode
    : generatedCode.full || '';
  const suppliedHtml = typeof generatedCode === 'string' ? '' : generatedCode.html || '';
  const suppliedCss = typeof generatedCode === 'string' ? '' : generatedCode.css || '';
  const suppliedJs = typeof generatedCode === 'string' ? '' : generatedCode.js || '';
  const full = suppliedFull || (suppliedHtml ? mergeCode(suppliedHtml, suppliedCss, suppliedJs) : '');
  const split = splitHtmlCode(full);

  return {
    full,
    html: suppliedHtml && !/\/\* CSS Styles \*\/|\/\/ JavaScript Logic/.test(suppliedHtml)
      ? suppliedHtml
      : split.html,
    css: suppliedCss || split.css,
    js: suppliedJs || split.js,
  };
};

const mergeCode = (html, css, js) => {
  let merged = html;
  
  // Replace style block placeholder
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  if (styleRegex.test(merged)) {
    let styleReplaced = false;
    merged = merged.replace(styleRegex, (match) => {
      if (!styleReplaced) {
        styleReplaced = true;
        return `<style>\n${css}\n</style>`;
      }
      return '';
    });
  } else {
    if (merged.includes('</head>')) {
      merged = merged.replace('</head>', `<style>\n${css}\n</style>\n</head>`);
    } else {
      merged = `<style>\n${css}\n</style>\n` + merged;
    }
  }

  // Replace script block placeholder
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  if (scriptRegex.test(merged)) {
    let scriptReplaced = false;
    merged = merged.replace(scriptRegex, (match) => {
      if (/src\s*=/i.test(match)) {
        return match;
      }
      if (!scriptReplaced) {
        scriptReplaced = true;
        return `<script>\n${js}\n</script>`;
      }
      return '';
    });
  } else {
    if (merged.includes('</body>')) {
      merged = merged.replace('</body>', `<script>\n${js}\n</script>\n</body>`);
    } else {
      merged = merged + `\n<script>\n${js}\n</script>`;
    }
  }

  return merged;
};

function BuilderPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);

  const [project, setProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [code, setCode] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [jsCode, setJsCode] = useState('');
  const [pages, setPages] = useState([]);
  const [activePageId, setActivePageId] = useState('');
  const [validation, setValidation] = useState('');
  const [activeTab, setActiveTab] = useState('preview');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [versionHistory, setVersionHistory] = useState([]);
  const [chatWidth, setChatWidth] = useState(510);

  const isInitialized = useRef(false);
  const resizeActive = useRef(false);

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (!resizeActive.current) return;

      const nextWidth = Math.min(Math.max(event.clientX, 340), window.innerWidth * 0.7);
      setChatWidth(nextWidth);
    };

    const handleMouseUp = () => {
      resizeActive.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleResizeStart = (event) => {
    event.preventDefault();
    resizeActive.current = true;
  };

  useEffect(() => {
    const loadProject = async () => {
      if (projectId === 'new') {
        try {
          const createdProject = await createProject({
            title: 'Untitled Project',
            description: 'New project created in the builder.',
            category: 'General',
            template: 'Custom',
          });

          navigate(`/builder/${createdProject._id}`, { replace: true });
          return;
        } catch (error) {
          showToast('Failed to create a new project.', 'error');
          navigate('/dashboard');
          return;
        }
      }

      try {
        const data = await getProject(projectId);
        setProject(data);
        setMessages(data.messages || []);
        setVersionHistory(Array.isArray(data.versions) ? data.versions : []);
        
        const fullCode = data.generatedCode || '';
        setCode(fullCode);

        const split = splitHtmlCode(fullCode);
        const firstPage = createPage('Home', 1);
        const nextPage = { ...firstPage, html: split.html || firstPage.html, css: split.css || firstPage.css, js: split.js || firstPage.js };
        setPages([nextPage]);
        setActivePageId(nextPage.id);
        setHtmlCode(split.html);
        setCssCode(split.css);
        setJsCode(split.js);

        setEditTitle(data.title || 'Untitled Project');

        setTimeout(() => {
          isInitialized.current = true;
        }, 200);
      } catch (err) {
        showToast('Project not found.', 'error');
        navigate('/dashboard');
      } finally {
        setPageLoading(false);
      }
    };
    loadProject();
  }, [projectId, navigate, showToast]);

  // Merge HTML, CSS, JS when edited by the user
  useEffect(() => {
    if (isInitialized.current && !pageLoading) {
      const merged = mergeCode(htmlCode, cssCode, jsCode);
      setCode(merged);
      if (activePageId) {
        setPages((prev) => prev.map((page) => page.id === activePageId ? { ...page, html: htmlCode, css: cssCode, js: jsCode } : page));
      }
    }
  }, [htmlCode, cssCode, jsCode, activePageId]);

  // Debounced auto-save of user code edits
  useEffect(() => {
    if (!project || pageLoading || !isInitialized.current) return;

    const delayDebounceFn = setTimeout(async () => {
      try {
        await updateProject(projectId, { generatedCode: code });
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [code]);

  const handleApplyPreset = (preset) => {
    handleSend(preset.prompt);
  };

  const handleQuickAction = (action) => {
    handleSend(action.prompt);
  };

  const handleAddPage = () => {
    const nextPage = createPage(`Page ${pages.length + 1}`, pages.length + 1);
    setPages((prev) => [...prev, nextPage]);
    setActivePageId(nextPage.id);
    setHtmlCode(nextPage.html);
    setCssCode(nextPage.css);
    setJsCode(nextPage.js);
    setCode(mergeCode(nextPage.html, nextPage.css, nextPage.js));
  };

  const handleApplyStylePreset = (preset) => {
    const combinedCss = `${cssCode.trim() ? `${cssCode.trim()}\n` : ''}${preset.css}`.trim();
    setCssCode(combinedCss);
    if (activePageId) {
      setPages((prev) => prev.map((page) => page.id === activePageId ? { ...page, css: combinedCss } : page));
    }
    showToast(`${preset.name} style applied.`, 'success');
  };

  const handleUndo = async () => {
    if (!versionHistory.length) {
      showToast('No previous versions to restore.', 'error');
      return;
    }

    const previousVersion = versionHistory[versionHistory.length - 1];
    const previousCode = previousVersion?.code || '';

    if (!previousCode) {
      showToast('Previous version is empty.', 'error');
      return;
    }

    const split = splitHtmlCode(previousCode);
    setCode(previousCode);
    setHtmlCode(split.html);
    setCssCode(split.css);
    setJsCode(split.js);
    setVersionHistory((prev) => prev.slice(0, -1));

    try {
      await updateProject(projectId, { generatedCode: previousCode });
      showToast('Previous version restored.', 'success');
    } catch (error) {
      showToast('Failed to restore previous version.', 'error');
    }
  };

  const handleSend = async (prompt) => {
    if (loading) return;

    const userMessage = { role: 'user', content: prompt, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const result = await generateCode(projectId, prompt);

      setMessages((prev) => [...prev, result.message]);
      if (result.validation) {
        setValidation(result.validation);
      }
      if (result.generatedCode) {
        isInitialized.current = false;
        
        const generatedParts = getGeneratedParts(result.generatedCode);
        const nextCode = generatedParts.full;
        const previousSnapshot = code || '';

        if (previousSnapshot && nextCode !== previousSnapshot) {
          setVersionHistory((prev) => [
            ...prev,
            { code: previousSnapshot, prompt, createdAt: new Date().toISOString() },
          ]);
        }

        setCode(nextCode);

        const newPage = createPage('Home', 1);
        const nextPageData = {
          ...newPage,
          html: generatedParts.html || nextCode,
          css: generatedParts.css,
          js: generatedParts.js,
        };
        setPages([nextPageData]);
        setActivePageId(nextPageData.id);

        setHtmlCode(generatedParts.html);
        setCssCode(generatedParts.css);
        setJsCode(generatedParts.js);

        setActiveTab('preview');

        setTimeout(() => {
          isInitialized.current = true;
        }, 200);
      }

      if (project.title === 'Untitled Project') {
        const newTitle = prompt.length > 50 ? prompt.substring(0, 50) + '...' : prompt;
        setProject((prev) => ({ ...prev, title: newTitle }));
        setEditTitle(newTitle);
      }
    } catch (err) {
      const message = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Generation failed. Please try again.';
      showToast(message, 'error');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const tabInsights = {
    preview: {
      title: 'Live Preview',
      description: 'See the actual rendered site as it appears in a browser. This is the best place to review layout, spacing, and overall user experience.',
      tips: ['Check real responsiveness', 'Review hero sections and call-to-action blocks', 'Use this view to test visual polish'],
    },
    html: {
      title: 'HTML Structure',
      description: 'Edit the page content and markup here. Use this tab when you want to change headings, sections, elements, and content structure.',
      tips: ['Update text and content blocks', 'Add new sections or containers', 'Adjust page structure before styling'],
    },
    css: {
      title: 'CSS Styles',
      description: 'Tune colors, spacing, animations, and design details. This tab controls the visual feel of your app and responsive design system.',
      tips: ['Change colors, spacing, and typography', 'Improve responsiveness and effects', 'Refine the overall visual design'],
    },
    js: {
      title: 'JavaScript Logic',
      description: 'Add interactivity, dynamic behavior, and UI logic here. This is where events, animations, and user actions are managed.',
      tips: ['Add click interactions and toggles', 'Trigger animations and dynamic states', 'Connect custom UI behavior'],
    },
    page: {
      title: 'Page Builder',
      description: 'Switch between pages in your project and manage multiple sections or screens. Use this to organize a multi-page experience.',
      tips: ['Create additional pages', 'Map out app flow', 'Keep each screen focused'],
    },
  };

  const selectedTabInfo = activeTab === 'preview' || activeTab === 'html' || activeTab === 'css' || activeTab === 'js'
    ? tabInsights[activeTab]
    : tabInsights.page;

  const handleTitleSave = async () => {
    setIsEditingTitle(false);
    if (editTitle.trim() && editTitle !== project.title) {
      try {
        await updateProject(projectId, { title: editTitle.trim() });
        setProject((prev) => ({ ...prev, title: editTitle.trim() }));
      } catch (error) {
        showToast('Failed to rename project.', 'error');
      }
    }
  };

  const handleDownload = () => {
    if (!code) return;
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project && project.title ? project.title : 'my-app'}.html`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('HTML downloaded!', 'success');
  };

  const handleExportZip = async () => {
    if (!code) return;

    const zip = new JSZip();
    const projectName = (project && project.title ? project.title : 'my-app').replace(/\s+/g, '-').toLowerCase();

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${project && project.title ? project.title : 'Generated Project'}</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    ${htmlCode || '<main></main>'}
    <script src="script.js"></script>
  </body>
</html>`;

    zip.file('index.html', htmlContent);
    zip.file('styles.css', cssCode || '');
    zip.file('script.js', jsCode || '');
    zip.file('README.md', `# ${project && project.title ? project.title : 'Generated Project'}\n\nThis project was exported from NxtBuild.\n`);

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName}.zip`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Project exported as ZIP!', 'success');
  };

  const handleExportReact = () => {
    if (!code) return;

    const projectName = (project && project.title ? project.title : 'my-app').replace(/\s+/g, '-').toLowerCase();
    const htmlMarkup = (htmlCode || '<main></main>').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
    const zip = new JSZip();

    zip.file('package.json', JSON.stringify({
      name: projectName,
      private: true,
      version: '1.0.0',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        react: '^18.3.1',
        'react-dom': '^18.3.1',
      },
      devDependencies: {
        vite: '^5.4.10',
      },
    }, null, 2));

    zip.file('index.html', `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${projectName}</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>`);
    zip.file('src/App.jsx', `import './index.css';\n\nexport default function App() {\n  return (\n    <div className="app-shell" dangerouslySetInnerHTML={{ __html: ${JSON.stringify(htmlMarkup)} }} />\n  );\n}`);
    zip.file('src/main.jsx', "import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport App from './App';\nimport './index.css';\n\nReactDOM.createRoot(document.getElementById('root')).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n);\n");
    zip.file('src/index.css', `${cssCode || ''}\nbody { margin: 0; font-family: Inter, Arial, sans-serif; }`);
    zip.file('README.md', `# ${projectName}\n\nGenerated by NxtBuild.\n`);

    zip.generateAsync({ type: 'blob' }).then((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${projectName}-react.zip`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('React project exported!', 'success');
    });
  };

  if (pageLoading) {
    return (
      <div className="loading-state" style={{ flex: 1 }}>
        <div className="spinner" />
        <p>Loading project...</p>
      </div>
    );
  }

  return (
    <div className="builder">
      <div className="builder-chat" style={{ width: `${chatWidth}px` }}>
        <div className="builder-chat-header">
          {isEditingTitle ? (
            <input
              className="builder-title-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTitleSave(); }}
              autoFocus
            />
          ) : (
            <h2
              className="builder-chat-title"
              onClick={() => setIsEditingTitle(true)}
              title="Click to rename"
            >
              {project && project.title ? project.title : 'Untitled Project'}
            </h2>
          )}
        </div>

        <div className="builder-messages">
          {messages.length === 0 ? (
            <div className="builder-empty-chat">
              <p className="builder-empty-icon">&#9830;</p>
              <p className="builder-empty-title">What would you like to build?</p>
              <p className="builder-empty-subtitle">Describe your idea and AI will generate the code.</p>
              <div className="builder-preset-grid">
                {promptPresets.map((preset) => (
                  <button
                    key={preset.id}
                    className="builder-preset-btn"
                    onClick={() => handleApplyPreset(preset)}
                  >
                    <span>{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
              <div className="builder-examples">
                {EXAMPLE_PROMPTS.map((prompt, index) => (
                  <button
                    key={index}
                    className="builder-example-chip"
                    onClick={() => handleSend(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="builder-messages-list">
              {messages.map((msg, index) => (
                <ChatMessage key={index} message={msg} />
              ))}
              {loading && (
                <div className="builder-typing">
                  <span className="builder-typing-dot">.</span>
                  <span className="builder-typing-dot">.</span>
                  <span className="builder-typing-dot">.</span>
                  <span className="builder-typing-text">AI is generating your code</span>
                </div>
              )}
            </div>
          )}
        </div>

        <ChatInput onSend={handleSend} loading={loading} disabled={false} />
      </div>

      <div className="builder-splitter" onMouseDown={handleResizeStart} aria-label="Resize builder panel" />

      <div className="builder-preview">
 {validation && (
  <div
    style={{
      padding: '10px',
      margin: '10px',
      borderRadius: '8px',
      backgroundColor:
        validation === 'Valid structured code'
          ? '#d4edda'
          : '#f8d7da',
      color:
        validation === 'Valid structured code'
          ? '#155724'
          : '#721c24',
      fontWeight: 'bold',
      textAlign: 'center',
    }}
  >
    {validation === 'Valid structured code'
      ? '✅ Valid Structured Code'
      : '⚠️ Code Structure May Have Issues'}
  </div>
)}

        <div className="builder-quick-actions">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              type="button"
              className="builder-quick-action"
              onClick={() => handleQuickAction(action)}
            >
              {action.label}
            </button>
          ))}
        </div>

        <div className="builder-style-palette">
          {STYLE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className="builder-style-preset"
              onClick={() => handleApplyStylePreset(preset)}
            >
              {preset.name}
            </button>
          ))}
        </div>

        <div className="builder-tabs">
          <div className="builder-tabs-left">
            {pages.map((page) => (
              <button
                key={page.id}
                className={`builder-tab ${activePageId === page.id ? 'active' : ''}`}
                onClick={() => {
                  setActivePageId(page.id);
                  setHtmlCode(page.html || htmlCode);
                  setCssCode(page.css || cssCode);
                  setJsCode(page.js || jsCode);
                }}
              >
                {page.name}
              </button>
            ))}
            <button className="builder-action-btn" onClick={handleAddPage}>+ Page</button>
            <button
              className={`builder-tab ${activeTab === 'preview' ? 'active' : ''}`}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </button>
            <button
              className={`builder-tab ${activeTab === 'html' ? 'active' : ''}`}
              onClick={() => setActiveTab('html')}
            >
              HTML
            </button>

            <button
              className={`builder-tab ${activeTab === 'css' ? 'active' : ''}`}
              onClick={() => setActiveTab('css')}
            >
              CSS
            </button>

            <button
              className={`builder-tab ${activeTab === 'js' ? 'active' : ''}`}
              onClick={() => setActiveTab('js')}
            >
              JavaScript
            </button>
          </div>
          <div className="builder-tabs-right">
            <div className="builder-preview-switcher" aria-label="Choose preview size">
              {['desktop', 'tablet', 'mobile'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`builder-preview-mode ${previewMode === mode ? 'active' : ''}`}
                  onClick={() => setPreviewMode(mode)}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
            <button className="builder-action-btn" onClick={handleUndo} disabled={!versionHistory.length}>
              Undo
            </button>
            {code && (
              <button className="builder-action-btn" onClick={handleDownload}>HTML</button>
            )}
            {code && (
              <button className="builder-action-btn" onClick={handleExportZip}>Export ZIP</button>
            )}
            {code && (
              <button className="builder-action-btn" onClick={handleExportReact}>React Export</button>
            )}
          </div>
        </div>

        <div className="builder-tab-info-panel">
          <div>
            <span className="builder-tab-info-label">Selected view</span>
            <h3>{selectedTabInfo.title}</h3>
          </div>
          <p>{selectedTabInfo.description}</p>
          <div className="builder-tab-info-tips">
            {selectedTabInfo.tips.map((tip) => (
              <span key={tip}>{tip}</span>
            ))}
          </div>
        </div>

        <div className="builder-content">
  {activeTab === 'preview' && (
    <LivePreview code={code} previewMode={previewMode} />
  )}

  {activeTab === 'html' && (
    <CodeEditor
      code={htmlCode}
      onChange={setHtmlCode}
      readOnly={false}
      language="html"
    />
  )}

  {activeTab === 'css' && (
    <CodeEditor
      code={cssCode}
      onChange={setCssCode}
      readOnly={false}
      language="css"
    />
  )}

  {activeTab === 'js' && (
    <CodeEditor
      code={jsCode}
      onChange={setJsCode}
      readOnly={false}
      language="javascript"
    />
  )}
</div>
      </div>
    </div>
  );
}

export default BuilderPage;