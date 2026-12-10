import '../styles/analytics.css';

const metrics = [
  { label: 'Active projects', value: '24' },
  { label: 'AI generations', value: '148' },
  { label: 'Avg. export rate', value: '89%' },
  { label: 'Team members', value: '06' },
];

const usageData = [
  { name: 'Portfolio', value: 85 },
  { name: 'SaaS', value: 65 },
  { name: 'Store', value: 72 },
  { name: 'Business', value: 58 },
  { name: 'Dashboard', value: 90 },
];

function AnalyticsPage() {
  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <p className="analytics-kicker">Analytics</p>
        <h1>Usage overview</h1>
      </div>

      <div className="metrics-grid">
        {metrics.map((metric) => (
          <div key={metric.label} className="metric-card">
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <div className="chart-panel">
        <h3>Template usage</h3>
        <div className="chart-bars">
          {usageData.map((item) => (
            <div key={item.name} className="chart-bar-group">
              <span>{item.name}</span>
              <div className="chart-bar-track">
                <div className="chart-bar-fill" style={{ width: `${item.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
