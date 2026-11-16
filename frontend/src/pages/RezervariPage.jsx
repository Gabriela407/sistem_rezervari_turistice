
import { useState, useEffect } from "react";
import RezervariList from "../components/rezervariList.jsx";

import {
  fetchRezervari,
  createRezervare,
  updateRezervare,
  deleteRezervare
} from "../api.js";

import "../App.css";

export default function RezervariPage() {
  // Rezervările încărcate de la API
  const [rezervari, setRezervari] = useState([]);

  // Stări pentru încărcare și erori
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState("");

  // Stări pentru operațiile în curs
  const [saving, setSaving] = useState(false);
  const [actiuniInCurs, setActiuniInCurs] = useState([]);

  // Stări pentru filtrare și temă
  const [filtruText, setFiltruText] = useState("");
  const [filtruStare, setFiltruStare] = useState("toate");
  const [temaIntunecata, setTemaIntunecata] = useState(false);

  // Stările formularului
  const [destinatie, setDestinatie] = useState("");
  const [tipMasa, setTipMasa] = useState("mic-dejun");
  const [pret, setPret] = useState("");
  const [nopti, setNopti] = useState("3");
  const [estePlatitaLaAdaugare, setEstePlatitaLaAdaugare] =
    useState(false);

  // Încărcarea rezervărilor de la API
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await fetchRezervari();

        if (!ignore) {
          setRezervari(data);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  // Schimbarea temei aplicației
  useEffect(() => {
    document.documentElement.dataset.theme = temaIntunecata
      ? "dark"
      : "light";
  }, [temaIntunecata]);

  // Calcularea rezervărilor plătite
  const platite = rezervari.filter(
    (rezervare) => rezervare.platita
  ).length;

  // Calcularea încasărilor totale
  const venitTotal = rezervari
    .filter((rezervare) => rezervare.platita)
    .reduce(
      (total, rezervare) =>
        total + (Number(rezervare.pret) || 0),
      0
    );

  // Adăugarea unei rezervări prin API
  async function handleAdaugaRezervare(e) {
    e.preventDefault();
    setFormError("");

    const nume = destinatie.trim();
    const pretNumeric = Number(pret);
    const noptiNumerice = Number(nopti);

    // Validarea destinației
    if (!nume) {
      setFormError("Destinația este obligatorie.");
      return;
    }

    if (nume.length > 100) {
      setFormError(
        "Destinația poate avea maximum 100 de caractere."
      );
      return;
    }

    // Validarea prețului
    if (
      pret === "" ||
      !Number.isFinite(pretNumeric) ||
      pretNumeric <= 0
    ) {
      setFormError("Introdu un preț valid, mai mare decât 0.");
      return;
    }

    // Validarea numărului de nopți
    if (
      !Number.isInteger(noptiNumerice) ||
      noptiNumerice < 1
    ) {
      setFormError(
        "Numărul de nopți trebuie să fie un număr întreg pozitiv."
      );
      return;
    }

    // Validarea tipului de masă
    const tipuriMasaValide = [
      "mic-dejun",
      "demipensiune",
      "all-inclusive"
    ];

    if (!tipuriMasaValide.includes(tipMasa)) {
      setFormError("Selectează un tip de masă valid.");
      return;
    }

    const nouaRezervare = {
      destinatie: nume,
      platita: estePlatitaLaAdaugare,
      tip_masa: tipMasa,
      pret: pretNumeric,
      nopti: noptiNumerice,
      stele: "⭐⭐⭐⭐"
    };

    try {
      setSaving(true);

      // Salvăm rezervarea în baza de date
      const rezervareSalvata =
        await createRezervare(nouaRezervare);

      // Adăugăm rezervarea returnată de server
      setRezervari((prev) => [
        ...prev,
        rezervareSalvata
      ]);

      // Golim formularul după salvarea cu succes
      setDestinatie("");
      setTipMasa("mic-dejun");
      setPret("");
      setNopti("3");
      setEstePlatitaLaAdaugare(false);
      setFormError("");
      setError(null);
    } catch (err) {
      setFormError(
        `Rezervarea nu a putut fi salvată: ${err.message}`
      );
    } finally {
      setSaving(false);
    }
  }

  // Schimbarea statusului plății prin API
  async function handleTogglePlata(id) {
    const rezervare = rezervari.find(
      (item) => item.id === id
    );

    if (!rezervare) return;

    setActiuniInCurs((prev) => [...prev, id]);

    try {
      const rezervareActualizata = await updateRezervare(
        id,
        { platita: !rezervare.platita }
      );

      setRezervari((prev) =>
        prev.map((item) =>
          item.id === id ? rezervareActualizata : item
        )
      );

      setError(null);
    } catch (err) {
      setError(
        `Statusul plății nu a putut fi modificat: ${err.message}`
      );
    } finally {
      setActiuniInCurs((prev) =>
        prev.filter((itemId) => itemId !== id)
      );
    }
  }

  // Ștergerea unei rezervări prin API
  async function handleSterge(id) {
    setActiuniInCurs((prev) => [...prev, id]);

    try {
      await deleteRezervare(id);

      setRezervari((prev) =>
        prev.filter((rezervare) => rezervare.id !== id)
      );

      setError(null);
    } catch (err) {
      setError(
        `Rezervarea nu a putut fi ștearsă: ${err.message}`
      );
    } finally {
      setActiuniInCurs((prev) =>
        prev.filter((itemId) => itemId !== id)
      );
    }
  }

  // Căutarea și filtrarea rezervărilor
  const rezervariFiltrate = rezervari.filter((rezervare) => {
    const potrivire = rezervare.destinatie
      .toLowerCase()
      .includes(filtruText.trim().toLowerCase());

    if (filtruStare === "platite") {
      return potrivire && rezervare.platita;
    }

    if (filtruStare === "neplatite") {
      return potrivire && !rezervare.platita;
    }

    return potrivire;
  });

  return (
    <div
      className={`app-wrapper ${
        temaIntunecata ? "dark-theme" : ""
      }`}
    >
      {/* Buton pentru schimbarea temei */}
      <div className="top-bar">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={() =>
            setTemaIntunecata((prev) => !prev)
          }
          aria-pressed={temaIntunecata}
        >
          {temaIntunecata
            ? "☀️ Mod luminos"
            : "🌙 Mod întunecat"}
        </button>
      </div>

      {/* Antetul aplicației */}
      <header className="app-header">
        <h1 className="main-title">
          ✈️ Rezervări Turistice
        </h1>

        <p className="subtitle">
          🌍 Gestionează pachetele turistice ale clienților.
        </p>

        <div className="header-stats">
          <span className="counter-pill">
            🛎️ {rezervari.length} rezervări ({platite} plătite)
          </span>

          <span className="counter-pill pill-money">
            💵 Încasări: {venitTotal.toLocaleString("ro-RO")} EUR
          </span>
        </div>
      </header>

      <main className="main-layout">
        {/* Formular pentru o rezervare nouă */}
        <section className="card-panel panel-form">
          <h2 className="panel-title">
            📍 Rezervare nouă
          </h2>

          <hr className="divider" />

          <form
            className="booking-form"
            onSubmit={handleAdaugaRezervare}
            noValidate
            data-testid="form"
          >
            <div className="form-group">
              <label htmlFor="destinatie">
                Destinație / Hotel
              </label>

              <input
                id="destinatie"
                data-testid="form-title"
                type="text"
                placeholder="Ex: Ritz Paris"
                value={destinatie}
                onChange={(e) =>
                  setDestinatie(e.target.value)
                }
                maxLength={100}
                required
              />

              <small className="field-hint">
                {destinatie.length}/100 caractere
              </small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="pret">Preț (EUR)</label>

                <input
                  id="pret"
                  data-testid="form-pret"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="500"
                  value={pret}
                  onChange={(e) => setPret(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="nopti">Nopți</label>

                <input
                  id="nopti"
                  data-testid="form-nopti"
                  type="number"
                  min="1"
                  step="1"
                  value={nopti}
                  onChange={(e) => setNopti(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tip_masa">Pachet masă</label>

              <select
                id="tip_masa"
                data-testid="form-tip_masa"
                value={tipMasa}
                onChange={(e) => setTipMasa(e.target.value)}
              >
                <option value="mic-dejun">☕ Mic dejun</option>
                <option value="demipensiune">🍽️ Demipensiune</option>
                <option value="all-inclusive">🍹 All Inclusive</option>
              </select>
            </div>

            <div className="form-group plata-checkbox">
              <input
                id="estePlatita"
                data-testid="form-platita"
                type="checkbox"
                checked={estePlatitaLaAdaugare}
                onChange={(e) =>
                  setEstePlatitaLaAdaugare(e.target.checked)
                }
              />

              <label htmlFor="estePlatita">
                Marchează ca deja plătită
              </label>
            </div>

            {/* Mesaj de validare sau eroare API */}
            {formError && (
              <p className="error" data-testid="form-error">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="btn-submit"
              data-testid="form-submit"
              disabled={saving}
            >
              {saving
                ? "⏳ Se salvează..."
                : "➕ Înregistrează pachetul"}
            </button>
          </form>
        </section>

        {/* Lista rezervărilor */}
        <section className="card-panel panel-list">
          <div className="list-top-bar">
            <h2 className="panel-title">
              🧳 Pachete curente
            </h2>

            <div className="filter-tabs">
              <button
                type="button"
                className={
                  filtruStare === "toate"
                    ? "tab-btn active"
                    : "tab-btn"
                }
                onClick={() => setFiltruStare("toate")}
              >
                Toate
              </button>

              <button
                type="button"
                className={
                  filtruStare === "platite"
                    ? "tab-btn active"
                    : "tab-btn"
                }
                onClick={() => setFiltruStare("platite")}
              >
                Plătite
              </button>

              <button
                type="button"
                className={
                  filtruStare === "neplatite"
                    ? "tab-btn active"
                    : "tab-btn"
                }
                onClick={() => setFiltruStare("neplatite")}
              >
                Neplătite
              </button>
            </div>
          </div>

          <div className="search-box">
            <input
              type="search"
              placeholder="🔍 Caută după destinație..."
              aria-label="Caută după destinație"
              value={filtruText}
              onChange={(e) => setFiltruText(e.target.value)}
            />
          </div>

          <hr className="divider" />

          {loading && (
            <p className="info" data-testid="loading">
              Se încarcă rezervările...
            </p>
          )}

          {error && (
            <p
              className="error"
              role="alert"
              data-testid="error"
            >
              {error}
              {loading === false && rezervari.length === 0
                ? " Verifică dacă serverul API este pornit."
                : ""}
            </p>
          )}

          {!loading && !error && (
            <RezervariList
              rezervari={rezervariFiltrate}
              onTogglePlata={handleTogglePlata}
              onSterge={handleSterge}
              actiuniInCurs={actiuniInCurs}
            />
          )}

          {!loading && error && rezervari.length > 0 && (
            <RezervariList
              rezervari={rezervariFiltrate}
              onTogglePlata={handleTogglePlata}
              onSterge={handleSterge}
              actiuniInCurs={actiuniInCurs}
            />
          )}
        </section>
      </main>

      {/* Subsolul aplicației */}
      <footer className="app-footer">
        Sistem rezervări turistice - 2026
      </footer>
    </div>
  );
}
