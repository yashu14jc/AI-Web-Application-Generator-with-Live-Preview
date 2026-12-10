function BillingCard({ title, price, features, featured = false, cta, selected = false, onSelect }) {
  return (
    <div className={`billing-card ${featured ? 'featured' : ''} ${selected ? 'selected' : ''}`}>
      <div className="billing-card-header">
        <span className="billing-plan-tag">{title}</span>
        <h3>{price}</h3>
      </div>

      <ul className="billing-features">
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>

      <button className="billing-cta" onClick={onSelect}>{selected ? 'Selected' : cta}</button>
    </div>
  );
}

export default BillingCard;
