// Dev-only page where a new component is drafted. Until the component exists,
// each section shows what will appear there.
const emptySections = [
  {
    id: 'preview',
    title: 'Preview',
    message: 'The preview appears once the component exists.',
  },
  {
    id: 'playground',
    title: 'Playground',
    message: 'Playground controls appear once the component exists.',
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    message: 'Accessibility claims appear once the component exists.',
  },
];

export function NewComponentPage() {
  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          Components <span aria-hidden="true">/</span> New Component
        </div>
      </div>
      <section className="page-heading">
        <h1>New Component</h1>
        <p className="page-description">
          Describe a component to draft its contract.
        </p>
      </section>
      <div className="page-content">
        {emptySections.map(({ id, title, message }) => (
          <section
            aria-labelledby={`new-component-${id}`}
            className="page-section"
            key={id}>
            <h2 className="section-kicker" id={`new-component-${id}`}>
              {title}
            </h2>
            <p className="missing-example">{message}</p>
          </section>
        ))}
      </div>
    </>
  );
}
