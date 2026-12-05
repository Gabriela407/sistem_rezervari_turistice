
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  fetchRezervare,
  updateRezervare,
  deleteRezervare,
} from "../api.js";
import { ETICHETE_MASA } from "../constants.js";
import styles from "./RezervareDetaliuPage.module.css";

export default function RezervareDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [rezervare, setRezervare] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function incarcaDetaliu() {
      try {
        const data = await fetchRezervare(id);

        if (!ignore) {
          if (data) {
            setRezervare(data);
            setError("");
          } else {
            setRezervare(null);
            setError("Rezervarea nu există.");
          }
        }
      } catch (err) {
        if (!ignore) {
          setRezervare(null);
          setError(err.message || "Rezervarea nu a fost găsită.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    incarcaDetaliu();

    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleTogglePlata() {
    if (!rezervare) return;

    try {
      const modificata = await updateRezervare(rezervare.id, {
        platita: !rezervare.platita,
      });

      setRezervare(modificata);
      setError("");
    } catch (err) {
      setError(err.message || "Nu s-a putut modifica plata.");
    }
  }

  async function handleSterge() {
    if (!rezervare) return;

    if (!window.confirm("Sigur dorești să ștergi rezervarea?")) {
      return;
    }

    try {
      await deleteRezervare(rezervare.id);
      navigate("/rezervari");
    } catch (err) {
      setError(err.message || "Nu s-a putut șterge rezervarea.");
    }
  }

  if (loading) {
    return (
      <div className={`card-panel ${styles.panel}`}>
        <p className="info" data-testid="loading">
          Se încarcă detaliile rezervării...
        </p>
      </div>
    );
  }

  if (error || !rezervare) {
    return (
      <div className={`card-panel ${styles.panel}`}>
        <Link to="/rezervari" className={styles.backLink}>
          ← Înapoi la rezervări
        </Link>

        <p className="error" data-testid="error" role="alert">
          {error || "Rezervarea nu există."}
        </p>
      </div>
    );
  }

  const estePlatita = Boolean(rezervare.platita);

  return (
    <div
      className={`card-panel ${styles.panel}`}
      data-testid="detail"
    >
      <Link to="/rezervari" className={styles.backLink}>
        ← Înapoi la rezervări
      </Link>

      <div className="destinatie-header">
        <h2 className="panel-title" data-testid="detail-title">
          {rezervare.destinatie}
        </h2>

        <span className="hotel-stele">
          {rezervare.stele || "⭐⭐⭐⭐"}
        </span>
      </div>

      <hr className="divider" />

      <div className={styles.grid}>
        <div className={styles.box}>
          <span className={styles.label}>Tip masă</span>
          <span className={styles.value}>
            {ETICHETE_MASA[rezervare.tip_masa] || rezervare.tip_masa}
          </span>
        </div>

        <div className={styles.box}>
          <span className={styles.label}>Preț</span>
          <span className={styles.value}>
            💰 {Number(rezervare.pret).toLocaleString("ro-RO")} EUR
          </span>
        </div>

        <div className={styles.box}>
          <span className={styles.label}>Durată</span>
          <span className={styles.value}>
            🌙 {rezervare.nopti} nopți
          </span>
        </div>

        <div className={styles.box}>
          <span className={styles.label}>Stare plată</span>
          <span className={styles.value}>
            {estePlatita ? "✅ Plătită" : "⏳ Neplătită"}
          </span>
        </div>
      </div>

      <div className={styles.actiuni}>
        <button
          type="button"
          className={`status-btn ${
            estePlatita ? "btn-platit" : "btn-asteptare"
          }`}
          onClick={handleTogglePlata}
        >
          {estePlatita ? "✅ Plătită" : "⏳ Neplătită"}
        </button>

        <button
          type="button"
          className="btn-delete"
          onClick={handleSterge}
          title="Șterge rezervarea"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
