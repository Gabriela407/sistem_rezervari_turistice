
import { useState } from "react";
import { OPTIUNI_MASA, OPTIUNI_STELE } from "../constants.js";
import styles from "./RezervareForm.module.css";

function calculeazaDataIntoarcerii(dataPlecare, numarNopti) {
  if (!dataPlecare || !numarNopti || Number(numarNopti) < 1) {
    return "";
  }

  const [an, luna, zi] = dataPlecare.split("-").map(Number);
  const data = new Date(an, luna - 1, zi);
  data.setDate(data.getDate() + Number(numarNopti));

  const anFinal = data.getFullYear();
  const lunaFinala = String(data.getMonth() + 1).padStart(2, "0");
  const ziFinala = String(data.getDate()).padStart(2, "0");

  return `${anFinal}-${lunaFinala}-${ziFinala}`;
}

export default function RezervareForm({ onAdauga, saving }) {
  const [destinatie, setDestinatie] = useState("");
  const [stele, setStele] = useState("⭐⭐⭐⭐");
  const [tipMasa, setTipMasa] = useState("mic-dejun");
  const [pret, setPret] = useState("");
  const [nopti, setNopti] = useState(5);
  const [dataPlecare, setDataPlecare] = useState("");
  const [platita, setPlatita] = useState(false);
  const [observatii, setObservatii] = useState("");
  const [eroare, setEroare] = useState("");

  const dataIntoarcere = calculeazaDataIntoarcerii(
    dataPlecare,
    nopti
  );

  async function handleSubmit(e) {
    e.preventDefault();

    if (!destinatie.trim()) {
      setEroare("Introdu destinația sau numele hotelului.");
      return;
    }

    if (!pret || Number(pret) <= 0) {
      setEroare("Introdu un preț valid mai mare decât 0.");
      return;
    }

    if (!nopti || Number(nopti) < 1 || Number(nopti) > 60) {
      setEroare("Numărul de nopți trebuie să fie între 1 și 60.");
      return;
    }

    if (!dataPlecare) {
      setEroare("Selectează data plecării.");
      return;
    }

    setEroare("");

    const succes = await onAdauga({
      destinatie: destinatie.trim(),
      stele,
      tip_masa: tipMasa,
      pret: Number(pret),
      nopti: Number(nopti),
      data_plecare: dataPlecare,
      data_intoarcere: dataIntoarcere,
      platita,
      observatii: observatii.trim(),
    });

    if (succes) {
      setDestinatie("");
      setStele("⭐⭐⭐⭐");
      setTipMasa("mic-dejun");
      setPret("");
      setNopti(5);
      setDataPlecare("");
      setPlatita(false);
      setObservatii("");
    }
  }

  return (
    <section className="card-panel panel-form">
      <h2 className="panel-title">➕ Rezervare Nouă</h2>
      <hr className="divider" />

      <form className="booking-form" onSubmit={handleSubmit} data-testid="form">
        <div className="form-group">
          <label htmlFor="destinatie">Destinație / Hotel</label>
          <input
            id="destinatie"
            type="text"
            placeholder="Ex: Hotel Belvedere, Sinaia"
            value={destinatie}
            onChange={(e) => setDestinatie(e.target.value)}
            data-testid="input-destinatie"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="stele">Categorie</label>
            <select
              id="stele"
              value={stele}
              onChange={(e) => setStele(e.target.value)}
              data-testid="select-stele"
            >
              {OPTIUNI_STELE.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tip_masa">Tip masă</label>
            <select
              id="tip_masa"
              value={tipMasa}
              onChange={(e) => setTipMasa(e.target.value)}
              data-testid="select-masa"
            >
              {OPTIUNI_MASA.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="pret">Preț (EUR)</label>
            <input
              id="pret"
              type="number"
              min="1"
              placeholder="Ex: 550"
              value={pret}
              onChange={(e) => setPret(e.target.value)}
              data-testid="input-pret"
            />
          </div>

          <div className="form-group">
            <label htmlFor="nopti">Nopți</label>
            <input
              id="nopti"
              type="number"
              min="1"
              max="60"
              value={nopti}
              onChange={(e) => setNopti(e.target.value)}
              data-testid="input-nopti"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="dataPlecare">📅 Data plecării</label>
          <input
            id="dataPlecare"
            type="date"
            value={dataPlecare}
            onChange={(e) => setDataPlecare(e.target.value)}
            required
          />
        </div>

        {dataIntoarcere && (
          <div className="form-group">
            <label>🏠 Data întoarcerii (calculată automat)</label>
            <input
              type="date"
              value={dataIntoarcere}
              readOnly
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="observatii">Observații (opțional)</label>
          <textarea
            id="observatii"
            className={styles.textarea}
            placeholder="Detalii zbor, transfer, cameră..."
            value={observatii}
            onChange={(e) => setObservatii(e.target.value)}
          />
        </div>

        <div className="form-group plata-checkbox">
          <input
            id="platita"
            type="checkbox"
            checked={platita}
            onChange={(e) => setPlatita(e.target.checked)}
            data-testid="checkbox-platita"
          />
          <label htmlFor="platita">Rezervare deja plătită</label>
        </div>

        {eroare && (
          <p className={styles.eroareValidare}>{eroare}</p>
        )}

        <button
          type="submit"
          className="btn-submit"
          disabled={saving}
          data-testid="submit-btn"
        >
          {saving ? "Se adaugă..." : "Adaugă Rezervarea"}
        </button>
      </form>
    </section>
  );
}
