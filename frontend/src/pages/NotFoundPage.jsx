import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div
      className="card-panel"
      style={{ maxWidth: "500px", width: "100%", textAlign: "center" }}
    >
      <span style={{ fontSize: "3rem", display: "block", marginBottom: "8px" }}>
        🧭
      </span>
      <h2 className="panel-title" style={{ justifyContent: "center" }}>
        404 - Pagina nu a fost găsită
      </h2>
      <hr className="divider" />
      <p style={{ marginBottom: "20px", color: "var(--text-secondary)" }}>
        Ruta accesată nu există în aplicație.
      </p>
      <Link
        to="/rezervari"
        className="btn-submit"
        style={{ display: "inline-block", textDecoration: "none", padding: "10px 22px" }}
      >
        Mergi la Rezervări
      </Link>
    </div>
  );
}