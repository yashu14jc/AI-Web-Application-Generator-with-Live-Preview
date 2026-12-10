function TemplateGalleryModal({ templates, onSelect, onClose }) {
  return (
    <div className="template-modal-backdrop" onClick={onClose}>
      <div className="template-modal" onClick={(event) => event.stopPropagation()}>
        <div className="template-modal-header">
          <div>
            <p className="template-modal-eyebrow">Choose a starting point</p>
            <h3>Project templates</h3>
          </div>
          <button className="template-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="template-grid">
          {templates.map((template) => (
            <button
              key={template.name}
              className="template-card"
              onClick={() => onSelect(template)}
            >
              <div
                className="template-card-visual"
                style={{
                  background: template.accent || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                }}
              >
                <span>{template.icon || '⚡'}</span>
              </div>
              <div className="template-card-content">
                <div className="template-card-meta">{template.category}</div>
                <h4>{template.name}</h4>
                <p>{template.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TemplateGalleryModal;
