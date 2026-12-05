
import { Link } from "react-router-dom";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  return (
    <div
      className={`card-panel ${styles.panel}`}
      data-testid="not-found"
    >
      <span className={styles.icon}>🧭</span>

      <h2 className="panel-title">
        404 - Pagina nu a fost găsită
      </h2>

      <hr className="divider" />

      <p className={styles.description}>
        Ruta accesată nu există în aplicație.
      </p>

      <Link to="/rezervari" className={`btn-submit ${styles.link}`}>
        Mergi la Rezervări
      </Link>
    </div>
  );
}
