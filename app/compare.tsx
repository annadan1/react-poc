export function Compare({
  title,
  purpose,
  lead,
  before,
  after,
}: {
  title: string;
  purpose: string;
  lead: string;
  before: React.ReactNode;
  after: React.ReactNode;
}) {
  return (
    <>
      <h1>{title}</h1>
      <p className="purpose">{purpose}</p>
      <p className="lead">{lead}</p>
      <div className="cols">
        <section className="col col-before">
          <h2>Было</h2>
          {before}
        </section>
        <section className="col col-after">
          <h2>Стало</h2>
          {after}
        </section>
      </div>
    </>
  );
}
