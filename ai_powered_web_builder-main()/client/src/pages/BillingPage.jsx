import { useState } from 'react';
import '../styles/billing.css';
import BillingCard from '../components/BillingCard.jsx';

const plans = [
  {
    title: 'Starter',
    price: '$0/mo',
    features: ['3 projects', 'Basic AI prompts', 'Limited exports'],
    cta: 'Current plan',
  },
  {
    title: 'Pro',
    price: '$19/mo',
    features: ['Unlimited projects', 'Advanced AI generation', 'Priority exports', 'Version history'],
    cta: 'Upgrade Pro',
    featured: true,
  },
  {
    title: 'Business',
    price: '$49/mo',
    features: ['Team workspaces', 'Shared templates', 'Custom branding', 'Support SLA'],
    cta: 'Talk to sales',
  },
];

function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState('Pro');

  return (
    <div className="billing-page">
      <div className="billing-header">
        <p className="billing-kicker">Plans & billing</p>
        <h1>Choose the plan that fits your workflow</h1>
      </div>

      <div className="billing-summary">
        <div className="billing-summary-card">
          <span>Selected plan</span>
          <strong>{selectedPlan}</strong>
        </div>
        <div className="billing-summary-card">
          <span>Team seats</span>
          <strong>5 included</strong>
        </div>
        <div className="billing-summary-card">
          <span>Usage</span>
          <strong>1.8k AI credits</strong>
        </div>
      </div>

      <div className="billing-grid">
        {plans.map((plan) => (
          <BillingCard
            key={plan.title}
            title={plan.title}
            price={plan.price}
            features={plan.features}
            featured={plan.featured}
            cta={plan.cta}
            selected={selectedPlan === plan.title}
            onSelect={() => setSelectedPlan(plan.title)}
          />
        ))}
      </div>
    </div>
  );
}

export default BillingPage;
