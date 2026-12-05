
import { useEffect, useState } from "react";
import {
  fetchRezervari,
  createRezervare,
  updateRezervare,
  deleteRezervare,
} from "../api.js";
import { FILTRE_STATUS } from "../constants.js";
import RezervareForm from "../components/RezervareForm.jsx";
import RezervariList from "../components/rezervariList.jsx";
import styles from "./RezervariPage.module.css";

export default function RezervariPage() {
  const [rezervari, setRezervari] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [actiuniInCurs, setActiuniInCurs] = useState([]);

  const [textCautare, setTextCautare] = useState("");
  const [filtru, setFiltru] = useState("toate");

  useEffect(() => {
    let ignore = false;

    fetchRezervari()
      .then((data) => {
        if (!ignore) {
          setRezervari(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || "Nu s-au putut încărca rezervările.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function adaugaRezervare(rezervareNoua) {
    try {
      setSaving(true);
      setError("");
      const data = await createRezervare(rezervareNoua);
      setRezervari((prev) => [...prev, data]);
      return true;
    } catch (err) {
      setError(err.message || "Eroare la adăugarea rezervării.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function schimbaPlata(id) {
    const rezervare = rezervari.find((item) => item.id === id);
    if (!rezervare) return;

    try {
      setActiuniInCurs((prev) => [...prev, id]);
      setError("");

      const modificata = await updateRezervare(id, {
        platita: !rezervare.platita,
      });

      setRezervari((prev) =>
        prev.map((item) => (item.id === id ? modificata : item))
      );
    } catch (err) {
      setError(err.message || "Eroare la actualizarea plății.");
    } finally {
      setActiuniInCurs((prev) => prev.filter((item) => item !== id));
    }
  }

  async function stergeRezervare(id) {
    if (!window.confirm("Sigur dorești să ștergi rezervarea?")) {
      return;
    }

    try {
      setActiuniInCurs((prev) => [...prev, id]);
      setError("");

      await deleteRezervare(id);
      setRezervari((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Eroare la ștergerea rezervării.");
    } finally {
      setActiuniInCurs((prev) => prev.filter((item) => item !== id));
    }
  }

  const rezervariFiltrate = rezervari.filter((r) => {
    const cautare = r.destinatie
      .toLowerCase()
      .includes(textCautare.toLowerCase());

    const status =
      filtru === "toate" ||
      (filtru === "platite" && r.platita) ||
      (filtru === "neplatite" && !r.platita);

    return cautare && status;
  });

  const numarPlatite = rezervari.filter((r) => r.platita).length;

  const totalIncasari = rezervari
    .filter((r) => r.platita)
    .reduce((total, r) => total + Number(r.pret), 0);

  return (
    <div className={styles.pageContainer}>
      <div className={`header-stats ${styles.statsRow}`}>
        <span className="counter-pill">
          Rezervări: {rezervari.length}
        </span>

        <span className="counter-pill">
          Plătite: {numarPlatite}
        </span>

        <span className="counter-pill pill-money">
          Încasări: {totalIncasari} €
        </span>
      </div>

      <div className={styles.contentLayout}>
        <section className="card-panel panel-list">
          <div className="list-top-bar">
            <h2 className="panel-title">🏨 Rezervările mele</h2>

            <div className="filter-tabs">
              {FILTRE_STATUS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`tab-btn ${filtru === f.id ? "active" : ""}`}
                  onClick={() => setFiltru(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Caută o destinație..."
              value={textCautare}
              onChange={(e) => setTextCautare(e.target.value)}
            />
          </div>

          <hr className="divider" />

          {loading ? (
            <p data-testid="loading" className="info">
              Se încarcă rezervările...
            </p>
          ) : error ? (
            <p data-testid="error" className="error">
              {error}
            </p>
          ) : (
            <RezervariList
              rezervari={rezervariFiltrate}
              onTogglePlata={schimbaPlata}
              onSterge={stergeRezervare}
              actiuniInCurs={actiuniInCurs}
            />
          )}
        </section>

        <RezervareForm
          onAdauga={adaugaRezervare}
          saving={saving}
        />
      </div>
    </div>
  );
}
