import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism.css';

const LANGUAGE_ALIASES = {
  html: 'markup',
  xml: 'markup',
  css: 'css',
  js: 'javascript',
  javascript: 'javascript',
};

function CodeEditor({ code, onChange, readOnly, language = 'html' }) {
  const prismLanguage = LANGUAGE_ALIASES[language] || 'markup';

  return (
    <div className={`code-editor-container code-editor-${language}`}>
      <Editor
        value={code}
        onValueChange={onChange}
        readOnly={readOnly}
        highlight={(value) =>
          Prism.highlight(value, Prism.languages[prismLanguage] || Prism.languages.markup, prismLanguage)
        }
        padding={20}
        className="code-editor"
        textareaClassName="code-editor-textarea"
        preClassName="code-editor-pre"
        style={{
          fontFamily: '"Courier New", monospace',
          fontSize: 14,
          lineHeight: 1.7,
          minHeight: '100%',
        }}
        spellCheck={false}
      />
    </div>
  );
}

export default CodeEditor;