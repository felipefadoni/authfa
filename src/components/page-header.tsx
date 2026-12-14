import Link from "next/link";

export function PageHeader({
  title,
  description,
  accessory,
  action,
}: {
  title: string;
  description?: string;
  accessory?: React.ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="page-head">
      <div>
        <h1>
          {title}
          {accessory}
        </h1>
        {description ? <p className="page-description">{description}</p> : null}
      </div>
      {action ? (
        <div className="head-actions">
          <Link className="btn btn-primary" href={action.href}>
            {action.label}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
