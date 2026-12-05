
import { useEffect, useMemo, useState } from "react";
import { fetchRezervari } from "../api.js";
import styles from "./CalendarPage.module.css";

const zileSaptamana = ["L", "Ma", "Mi", "J", "V", "S", "D"];

function formatData(data) {
  if (!data) return "Nespecificată";

  const [an, luna, zi] = data.split("-");
  return `${zi}.${luna}.${an}`;
}

function obtineCheieData(data) {
  const an = data.getFullYear();
  const luna = String(data.getMonth() + 1).padStart(2, "0");
  const zi = String(data.getDate()).padStart(2, "0");

  return `${an}-${luna}-${zi}`;
}

export default function CalendarPage() {
  const [rezervari, setRezervari] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lunaCurenta, setLunaCurenta] = useState(() => {
    const acum = new Date();
    return new Date(acum.getFullYear(), acum.getMonth(), 1);
  });
  const [dataSelectata, setDataSelectata] = useState(
    () => obtineCheieData(new Date())
  );

  useEffect(() => {
    async function incarca() {
      try {
        setLoading(true);
        setError("");
        const date = await fetchRezervari();
        setRezervari(Array.isArray(date) ? date : []);
      } catch (err) {
        setError(err.message || "Nu s-au putut încărca rezervările.");
      } finally {
        setLoading(false);
      }
    }

    incarca();
  }, []);

  const rezervariCuDate = useMemo(
    () =>
      rezervari.filter(
        (r) => r.data_plecare && r.data_intoarcere
      ),
    [rezervari]
  );

  const zileCalendar = useMemo(() => {
    const an = lunaCurenta.getFullYear();
    const luna = lunaCurenta.getMonth();

    const primaZi = new Date(an, luna, 1);
    const numarZile = new Date(an, luna + 1, 0).getDate();

    // Calendarul începe cu luni.
    const decalaj = (primaZi.getDay() + 6) % 7;
    const totalCelule = Math.ceil((decalaj + numarZile) / 7) * 7;

    return Array.from({ length: totalCelule }, (_, index) => {
      const zi = index - decalaj + 1;
      const data = new Date(an, luna, zi);

      return {
        data,
        cheie: obtineCheieData(data),
        inLuna: data.getMonth() === luna,
      };
    });
  }, [lunaCurenta]);

  const rezervariSelectate = rezervariCuDate.filter(
    (r) =>
      r.data_plecare <= dataSelectata &&
      r.data_intoarcere >= dataSelectata
  );

  function schimbaLuna(directie) {
    setLunaCurenta(
      (prev) =>
        new Date(
          prev.getFullYear(),
          prev.getMonth() + directie,
          1
        )
    );
  }

  const titluLuna = lunaCurenta.toLocaleDateString("ro-RO", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>📅 Calendarul vacanțelor</h1>
          <p>Organizează și urmărește perioadele călătoriilor tale.</p>
        </div>

        <span className={styles.counter}>
          {rezervariCuDate.length} vacanțe planificate
        </span>
      </div>

      {loading ? (
        <p className={styles.message}>Se încarcă calendarul...</p>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : (
        <div className={styles.layout}>
          <section className={styles.calendar}>
            <div className={styles.calendarHeader}>
              <button
                type="button"
                onClick={() => schimbaLuna(-1)}
                aria-label="Luna precedentă"
              >
                ‹
              </button>

              <h2>{titluLuna}</h2>

              <button
                type="button"
                onClick={() => schimbaLuna(1)}
                aria-label="Luna următoare"
              >
                ›
              </button>
            </div>

            <div className={styles.grid}>
              {zileSaptamana.map((zi) => (
                <div key={zi} className={styles.weekday}>
                  {zi}
                </div>
              ))}

              {zileCalendar.map((zi) => {
                const rezervariInZi = rezervariCuDate.filter(
                  (r) =>
                    r.data_plecare <= zi.cheie &&
                    r.data_intoarcere >= zi.cheie
                );

                const esteSelectata = dataSelectata === zi.cheie;
                const esteAzi =
                  obtineCheieData(new Date()) === zi.cheie;

                return (
                  <button
                    key={zi.cheie}
                    type="button"
                    className={[
                      styles.day,
                      !zi.inLuna ? styles.otherMonth : "",
                      esteSelectata ? styles.selected : "",
                      esteAzi ? styles.today : "",
                      rezervariInZi.length ? styles.hasTrip : "",
                    ].join(" ")}
                    onClick={() => setDataSelectata(zi.cheie)}
                  >
                    <span className={styles.dayNumber}>
                      {zi.data.getDate()}
                    </span>

                    {rezervariInZi.slice(0, 2).map((r) => (
                      <span
                        key={r.id}
                        className={styles.tripLabel}
                        title={r.destinatie}
                      >
                        {r.data_plecare === zi.cheie ? "✈️ " : "• "}
                        {r.destinatie}
                      </span>
                    ))}

                    {rezervariInZi.length > 2 && (
                      <span className={styles.more}>
                        +{rezervariInZi.length - 2} altele
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className={styles.legend}>
              <span>●</span> Zile în care ai o vacanță planificată
            </p>
          </section>

          <aside className={styles.details}>
            <h2>🧳 Detalii pentru ziua selectată</h2>
            <p className={styles.selectedDate}>
              {formatData(dataSelectata)}
            </p>

            {rezervariSelectate.length === 0 ? (
              <div className={styles.empty}>
                <span>🌴</span>
                <p>Nu ai nicio vacanță în această zi.</p>
              </div>
            ) : (
              rezervariSelectate.map((r) => (
                <article key={r.id} className={styles.tripCard}>
                  <h3>{r.destinatie}</h3>
                  <p>
                    ✈️ Plecare: {formatData(r.data_plecare)}
                  </p>
                  <p>
                    🏠 Întoarcere: {formatData(r.data_intoarcere)}
                  </p>
                  <p>🌙 {r.nopti} nopți</p>
                  <p>
                    💰 {Number(r.pret).toLocaleString("ro-RO")} EUR
                  </p>
                </article>
              ))
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
