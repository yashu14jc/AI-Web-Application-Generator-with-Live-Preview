import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContext } from '../context/ToastContext.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import TemplateGalleryModal from '../components/TemplateGalleryModal.jsx';
import { getProjects, createProject, deleteProject } from '../services/projectService.js';
import '../styles/dashboard.css';

const TEMPLATE_OPTIONS = [
  { name: 'Portfolio', category: 'Personal', description: 'A modern portfolio for creators and freelancers.' },
  { name: 'SaaS', category: 'Business', description: 'A polished landing page for a startup product.' },
  { name: 'Ecommerce', category: 'Store', description: 'A product-focused storefront with a premium look.' },
  { name: 'Restaurant', category: 'Hospitality', description: 'A food brand site with menu and reservation sections.' },
  { name: 'Business', category: 'Agency', description: 'A professional brand landing page for a company.' },
  { name: 'Dashboard', category: 'Productivity', description: 'A modern analytics dashboard for internal tools.' },
];

const FILTERS = ['All', 'Personal', 'Business', 'Store', 'Hospitality', 'Agency', 'Productivity'];

const VISUAL_STARTERS = [
  {
    name: 'Portfolio',
    category: 'Personal',
    description: 'A modern portfolio for creators and freelancers.',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
    alt: 'Sunlit creative studio with a shared work table',
  },
  {
    name: 'SaaS',
    category: 'Business',
    description: 'A polished landing page for a startup product.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85',
    alt: 'Laptop showing colorful analytics charts',
  },
  {
    name: 'Restaurant',
    category: 'Hospitality',
    description: 'A food brand site with menu and reservation sections.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85',
    alt: 'Warmly lit restaurant dining room',
  },
];

function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useContext(ToastContext);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (err) {
        showToast('Failed to load projects.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchesFilter = activeFilter === 'All' || project.category === activeFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query ||
      (project.title && project.title.toLowerCase().includes(query)) ||
      (project.description && project.description.toLowerCase().includes(query)) ||
      (project.category && project.category.toLowerCase().includes(query));

    return matchesFilter && matchesSearch;
  });

  const projectStats = {
    total: projects.length,
    categories: new Set(projects.map((project) => project.category || 'General')).size,
    recent: projects[0] ? projects[0].title : 'No projects yet',
    conversion: projects.length ? '68%' : '0%',
    completion: projects.length ? '4.8/5' : '0/5',
  };

  const activityFeed = [
    'Portfolio template launched today',
    'SaaS landing page refined with pricing block',
    'New dashboard concept generated for analytics',
    'Project export package created from Builder',
  ];

  const quickActions = [
    { label: 'Start from prompt', detail: 'Generate a UI from a concept' },
    { label: 'Use template', detail: 'Pick a faster launch layout' },
    { label: 'Open builder', detail: 'Continue refining the app' },
    { label: 'Export project', detail: 'Download HTML or ZIP' },
  ];

  const spotlightCards = [
    { title: 'Design sprint', value: '5 tasks', accent: 'violet' },
    { title: 'AI suggestions', value: '12 ideas', accent: 'cyan' },
    { title: 'Ready to ship', value: '3 pages', accent: 'amber' },
  ];

  const trendBars = [42, 68, 54, 82, 87, 76, 92];

  const handleNewProject = async (template = null) => {
    try {
      const templateConfig = template || TEMPLATE_OPTIONS[0];
      const payload = {
        title: `${templateConfig.name} Project`,
        description: templateConfig.description,
        category: templateConfig.category,
        template: templateConfig.name,
      };

      const project = await createProject(payload);
      navigate(`/builder/${project._id}`);
    } catch (err) {
      showToast('Failed to create project.', 'error');
    }
  };

  const handleTemplateSelect = async (template) => {
    setIsTemplateModalOpen(false);
    await handleNewProject(template);
  };

  const handleOpen = (id) => {
    navigate(`/builder/${id}`);
  };

  const handleDelete = async (id) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      showToast('Project deleted.', 'success');
    } catch (err) {
      showToast('Failed to delete project.', 'error');
    }
  };

  const handleShareProject = async (project) => {
    const shareUrl = `${window.location.origin}/builder/${project._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`Share link copied for ${project.title}.`, 'success');
    } catch (err) {
      showToast('Share link ready for copying in the browser address bar.', 'success');
    }
  };

  if (loading) {
    return (
      <div className="loading-state" style={{ flex: 1 }}>
        <div className="spinner" />
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Your Projects</h1>
          <p className="dashboard-subtitle">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="dashboard-new-btn" onClick={() => setIsTemplateModalOpen(true)}>
          + New Project
        </button>
      </div>

      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-pill">Workspace live</span>
          <h2>Craft bold ideas into polished digital products.</h2>
          <p>
            Your AI workspace is ready. Build pages, test experiences, and ship beautiful frontends with less friction.
          </p>
          <div className="dashboard-hero-actions">
            <button className="dashboard-new-btn" onClick={() => setIsTemplateModalOpen(true)}>Create app</button>
            <button className="dashboard-secondary-btn" onClick={() => navigate('/builder/new')}>Open builder</button>
          </div>
        </div>

        <div className="dashboard-hero-panel">
          <div className="dashboard-hero-panel-top">
            <span>Productivity</span>
            <strong>84%</strong>
          </div>
          <div className="dashboard-mini-graph" aria-label="Productivity chart">
            {trendBars.map((value, index) => (
              <span key={index} style={{ height: `${value}%` }} />
            ))}
          </div>
          <div className="dashboard-hero-panel-bottom">
            <div>
              <small>Launches</small>
              <strong>{projects.length || 0}</strong>
            </div>
            <div>
              <small>Saved</small>
              <strong>Live</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-visual-starters" aria-labelledby="visual-starters-title">
        <div className="dashboard-section-heading">
          <div>
            <span>Start with a direction</span>
            <h2 id="visual-starters-title">Visual starters</h2>
          </div>
          <button className="dashboard-text-action" onClick={() => setIsTemplateModalOpen(true)}>
            Browse all templates <span aria-hidden="true">&#8594;</span>
          </button>
        </div>
        <div className="dashboard-visual-grid">
          {VISUAL_STARTERS.map((starter) => (
            <button
              key={starter.name}
              className="dashboard-visual-card"
              onClick={() => handleNewProject(starter)}
              aria-label={`Create a ${starter.name} project`}
            >
              <img src={starter.image} alt={starter.alt} loading="lazy" />
              <span className="dashboard-visual-shade" />
              <span className="dashboard-visual-copy">
                <span>{starter.category}</span>
                <strong>{starter.name}</strong>
                <small>{starter.description}</small>
              </span>
              <span className="dashboard-visual-arrow" aria-hidden="true">&#8599;</span>
            </button>
          ))}
        </div>
      </section>

      <div className="dashboard-spotlight-grid">
        {spotlightCards.map((card) => (
          <div key={card.title} className={`dashboard-spotlight-card ${card.accent}`}>
            <span>{card.title}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      <div className="dashboard-quick-actions">
        {quickActions.map((action) => (
          <button key={action.label} className="dashboard-quick-action" onClick={() => setIsTemplateModalOpen(true)}>
            <span>{action.label}</span>
            <small>{action.detail}</small>
          </button>
        ))}
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <span className="dashboard-stat-label">Total</span>
          <strong>{projectStats.total}</strong>
        </div>
        <div className="dashboard-stat-card">
          <span className="dashboard-stat-label">Categories</span>
          <strong>{projectStats.categories}</strong>
        </div>
        <div className="dashboard-stat-card">
          <span className="dashboard-stat-label">Latest</span>
          <strong>{projectStats.recent}</strong>
        </div>
        <div className="dashboard-stat-card">
          <span className="dashboard-stat-label">Conversion</span>
          <strong>{projectStats.conversion}</strong>
        </div>
        <div className="dashboard-stat-card">
          <span className="dashboard-stat-label">Rating</span>
          <strong>{projectStats.completion}</strong>
        </div>
      </div>

      <div className="dashboard-insight-panel">
        <div className="dashboard-insight-block">
          <span>AI workflow</span>
          <strong>4 smart actions enabled</strong>
        </div>
        <div className="dashboard-insight-block">
          <span>Export ready</span>
          <strong>ZIP + HTML packages</strong>
        </div>
        <div className="dashboard-insight-block">
          <span>Templates</span>
          <strong>6 curated starter layouts</strong>
        </div>
      </div>

      <div className="dashboard-template-bar">
        {TEMPLATE_OPTIONS.map((template) => (
          <button
            key={template.name}
            className="dashboard-template-btn"
            onClick={() => handleNewProject(template)}
          >
            {template.name}
          </button>
        ))}
      </div>

      <div className="dashboard-toolbar">
        <input
          className="dashboard-search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
        />

        <div className="dashboard-filter-group">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              className={`dashboard-filter ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-lower-grid">
        <div className="dashboard-activity-box">
          <h3>Recent activity</h3>
          <ul>
            {activityFeed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="dashboard-activity-box">
          <h3>Launch checklist</h3>
          <ul>
            <li>Design system applied</li>
            <li>Responsive layout unlocked</li>
            <li>Export package ready</li>
            <li>Billing and analytics views live</li>
          </ul>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="dashboard-empty">
          <p className="dashboard-empty-icon">&#9830;</p>
          <h2 className="dashboard-empty-title">No matching projects</h2>
          <p className="dashboard-empty-subtitle">Try another filter or create a new AI-generated project.</p>
          <button className="dashboard-new-btn" onClick={() => setIsTemplateModalOpen(true)}>
            + Create Project
          </button>
        </div>
      ) : (
        <div className="dashboard-grid">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onOpen={handleOpen}
              onDelete={handleDelete}
              onShare={handleShareProject}
            />
          ))}
        </div>
      )}

      {isTemplateModalOpen && (
        <TemplateGalleryModal
          templates={TEMPLATE_OPTIONS}
          onSelect={handleTemplateSelect}
          onClose={() => setIsTemplateModalOpen(false)}
        />
      )}
    </div>
  );
}

export default DashboardPage;