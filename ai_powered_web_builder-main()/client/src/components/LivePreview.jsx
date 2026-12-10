function LivePreview({ code, previewMode = 'desktop' }) {
  if (!code) {
    return (
      <div className="preview-empty">
        <p className="preview-empty-icon">&#9672;</p>
        <p className="preview-empty-title">Your app will appear here</p>
        <p className="preview-empty-subtitle">Describe what you want to build in the chat</p>
      </div>
    );
  }

  return (
    <div className="preview-shell">
      <div className={`preview-device-frame preview-device-${previewMode}`}>
        <div className="preview-window-bar">
          <span className="preview-window-dot dot-red" />
          <span className="preview-window-dot dot-yellow" />
          <span className="preview-window-dot dot-green" />
          <span className="preview-window-url">live.nxtbuild.app</span>
        </div>
        <iframe
          srcDoc={code}
          sandbox="allow-scripts"
          title="Live Preview"
          className="preview-iframe"
        />
      </div>
    </div>
  );
}

export default LivePreview;