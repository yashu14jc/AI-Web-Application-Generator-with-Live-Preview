import '../styles/workspace.css';

const workspaceFiles = [
  { name: 'src/App.jsx', type: 'jsx' },
  { name: 'src/components/Hero.jsx', type: 'jsx' },
  { name: 'src/styles/theme.css', type: 'css' },
  { name: 'src/data/content.js', type: 'js' },
];

const onboardingSteps = [
  'Create a workspace name and invite collaborators',
  'Connect your preferred AI style preset',
  'Generate a landing page and export to React',
  'Share the workspace with the team for review',
];

function WorkspacePage() {
  return (
    <div className="workspace-page">
      <div className="workspace-header">
        <div>
          <p className="workspace-kicker">Workspace</p>
          <h1>Builder workspace</h1>
        </div>
        <button className="workspace-primary-btn">+ New workspace</button>
      </div>

      <div className="workspace-grid">
        <div className="workspace-panel">
          <h3>Project structure</h3>
          <ul className="workspace-file-list">
            {workspaceFiles.map((file) => (
              <li key={file.name}>
                <span className="workspace-file-type">{file.type}</span>
                {file.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="workspace-panel">
          <h3>Onboarding checklist</h3>
          <ul className="workspace-checklist">
            {onboardingSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="workspace-panel workspace-collab-panel">
        <h3>Team collaboration</h3>
        <div className="workspace-team-row">
          <div className="workspace-member">
            <span className="workspace-avatar">A</span>
            <div>
              <strong>Alicia</strong>
              <small>Product</small>
            </div>
          </div>
          <div className="workspace-member">
            <span className="workspace-avatar">J</span>
            <div>
              <strong>Jordan</strong>
              <small>Design</small>
            </div>
          </div>
          <div className="workspace-member">
            <span className="workspace-avatar">M</span>
            <div>
              <strong>Mateo</strong>
              <small>Engineering</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkspacePage;
