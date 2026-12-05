
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import { fetchRezervari } from "../api.js";
import styles from "./HartaPage.module.css";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Coordonate aproximative pentru hotelurile existente.
const LOCATII_HOTELURI = [
  {
    cautare: "hotel de crillon",
    pozitie: [48.8675, 2.3212],
  },
  {
    cautare: "plaza athénée",
    pozitie: [48.8661, 2.3047],
  },
  {
    cautare: "plaza athenee",
    pozitie: [48.8661, 2.3047],
  },
  {
    cautare: "hilton rome",
    pozitie: [41.9028, 12.4964],
  },
  {
    cautare: "ritz london",
    pozitie: [51.5073, -0.1457],
  },
];

function obtinePozitie(destinatie) {
  const nume = destinatie.toLowerCase();

  const locatie = LOCATII_HOTELURI.find((item) =>
    nume.includes(item.cautare)
  );

  return locatie ? locatie.pozitie : null;
}

function formateazaData(data) {
  if (!data) return "Nespecificată";

  const [an, luna, zi] = data.split("-");
  return `${zi}.${luna}.${an}`;
}

function ActualizareHarta({ pozitie, rezervariMapabile }) {
  const harta = useMap();

  useEffect(() => {
    if (pozitie) {
      harta.flyTo(pozitie, 12, { duration: 1.5 });
      return;
    }

    if (rezervariMapabile.length > 0) {
      const coordonate = rezervariMapabile.map(
        (rezervare) => rezervare.pozitie
      );

      if (coordonate.length === 1) {
        harta.flyTo(coordonate[0], 12, { duration: 1.5 });
      } else {
        harta.fitBounds(coordonate, {
          padding: [50, 50],
          maxZoom: 12,
        });
      }
    }
  }, [harta, pozitie, rezervariMapabile]);

  return null;
}

export default function HartaPage() {
  const [rezervari, setRezervari] = useState([]);
  const [incarcareRezervari, setIncarcareRezervari] = useState(true);
  const [eroareRezervari, setEroareRezervari] = useState("");

  const [cautare, setCautare] = useState("");
  const [pozitie, setPozitie] = useState(null);
  const [numeLocatie, setNumeLocatie] = useState("");
  const [loading, setLoading] = useState(false);
  const [eroare, setEroare] = useState("");

  useEffect(() => {
    async function incarcaRezervari() {
      try {
        setIncarcareRezervari(true);
        const date = await fetchRezervari();
        setRezervari(Array.isArray(date) ? date : []);
      } catch (err) {
        setEroareRezervari(
          err.message || "Nu s-au putut încărca rezervările."
        );
      } finally {
        setIncarcareRezervari(false);
      }
    }

    incarcaRezervari();
  }, []);

  const rezervariMapabile = useMemo(() => {
    return rezervari
      .map((rezervare) => ({
        ...rezervare,
        pozitie: obtinePozitie(rezervare.destinatie || ""),
      }))
      .filter((rezervare) => rezervare.pozitie);
  }, [rezervari]);

  async function cautaLocatie(e) {
    e.preventDefault();

    if (!cautare.trim()) {
      setEroare("Introdu numele unei destinații.");
      return;
    }

    try {
      setLoading(true);
      setEroare("");

      const url =
        "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" +
        encodeURIComponent(cautare.trim());

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Serviciul de căutare nu este disponibil.");
      }

      const rezultate = await response.json();

      if (rezultate.length === 0) {
        setEroare("Nu am găsit această locație.");
        return;
      }

      const locatie = rezultate[0];

      setPozitie([
        Number(locatie.lat),
        Number(locatie.lon),
      ]);

      setNumeLocatie(locatie.display_name);
    } catch (err) {
      setEroare(
        err.message || "A apărut o eroare la căutarea locației."
      );
    } finally {
      setLoading(false);
    }
  }

  function reseteazaHarta() {
    setPozitie(null);
    setNumeLocatie("");
    setCautare("");
    setEroare("");
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>🗺️ Harta destinațiilor</h1>
          <p>
            Explorează hotelurile rezervate și descoperă destinații noi.
          </p>
        </div>
      </div>

      <section className={styles.searchPanel}>
        <form onSubmit={cautaLocatie} className={styles.searchForm}>
          <input
            type="text"
            value={cautare}
            onChange={(e) => setCautare(e.target.value)}
            placeholder="Ex: Paris, Roma, Turnul Eiffel..."
            aria-label="Caută o destinație"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Se caută..." : "🔍 Caută"}
          </button>
        </form>

        {eroare && (
          <p className={styles.error}>{eroare}</p>
        )}

        {numeLocatie && !eroare && (
          <p className={styles.locationInfo}>
            📍 Locație găsită: {numeLocatie}
          </p>
        )}

        {pozitie && (
          <button
            type="button"
            onClick={reseteazaHarta}
            className={styles.resetButton}
          >
            ↩️ Afișează din nou toate rezervările
          </button>
        )}
      </section>

      <section className={styles.mapPanel}>
        <MapContainer
          center={[48, 10]}
          zoom={4}
          scrollWheelZoom={true}
          className={styles.map}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ActualizareHarta
            pozitie={pozitie}
            rezervariMapabile={rezervariMapabile}
          />

          {rezervariMapabile.map((rezervare) => (
            <Marker
              key={rezervare.id}
              position={rezervare.pozitie}
            >
              <Popup>
                <div>
                  <strong>{rezervare.destinatie}</strong>

                  <p>
                    🌙 {rezervare.nopti} nopți
                  </p>

                  <p>
                    💰 {Number(rezervare.pret).toLocaleString("ro-RO")} EUR
                  </p>

                  <p>
                    ✈️ Plecare: {formateazaData(rezervare.data_plecare)}
                  </p>

                  <p>
                    🏠 Întoarcere: {formateazaData(rezervare.data_intoarcere)}
                  </p>

                  <p>
                    {rezervare.platita ? "✅ Plătită" : "⏳ Neplătită"}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

          {pozitie && (
            <Marker position={pozitie}>
              <Popup>{numeLocatie}</Popup>
            </Marker>
          )}
        </MapContainer>
      </section>

      <section className={styles.searchPanel}>
        <h2>🏨 Rezervările de pe hartă</h2>

        {incarcareRezervari ? (
          <p>Se încarcă rezervările...</p>
        ) : eroareRezervari ? (
          <p className={styles.error}>{eroareRezervari}</p>
        ) : (
          <>
            <p className={styles.locationInfo}>
              {rezervariMapabile.length} din {rezervari.length} rezervări au locații afișate pe hartă.
            </p>

            {rezervariMapabile.map((rezervare) => (
              <div key={rezervare.id} className={styles.locationInfo}>
                📍 <strong>{rezervare.destinatie}</strong>
                {" — "}
                {formateazaData(rezervare.data_plecare)}
                {" – "}
                {formateazaData(rezervare.data_intoarcere)}
              </div>
            ))}
          </>
        )}
      </section>

      <p className={styles.hint}>
        💡 Apasă pe un marker pentru a vedea detaliile rezervării.
      </p>
    </div>
  );
}
