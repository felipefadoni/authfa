export default function Loading() {
  return (
    <div className="content-loading" role="status" aria-live="polite">
      <span className="content-loading-mark" aria-hidden="true" />
      <span>Carregando</span>
    </div>
  );
}
