
import { useEffect, useState } from "react";
import {
  fetchWishlist,
  createWishlistItem,
  deleteWishlistItem,
} from "../api.js";

import styles from "./WishlistPage.module.css";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [destinatie, setDestinatie] = useState("");
  const [oras, setOras] = useState("");
  const [descriere, setDescriere] = useState("");

  const [incarcare, setIncarcare] = useState(true);
  const [seSalveaza, setSeSalveaza] = useState(false);
  const [eroare, setEroare] = useState("");

  useEffect(() => {
    let ignore = false;

    fetchWishlist()
      .then((date) => {
        if (!ignore) {
          setWishlist(Array.isArray(date) ? date : []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setEroare(err.message || "Nu s-a putut încărca Wishlist-ul.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setIncarcare(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function adaugaDestinatie(e) {
    e.preventDefault();

    if (!destinatie.trim() || !oras.trim()) {
      setEroare("Completează destinația și orașul.");
      return;
    }

    try {
      setSeSalveaza(true);
      setEroare("");

      const destinatieNoua = await createWishlistItem({
        destinatie: destinatie.trim(),
        oras: oras.trim(),
        descriere: descriere.trim(),
      });

      setWishlist((prev) => [...prev, destinatieNoua]);

      setDestinatie("");
      setOras("");
      setDescriere("");
    } catch (err) {
      setEroare(err.message || "Nu s-a putut salva destinația.");
    } finally {
      setSeSalveaza(false);
    }
  }

  async function stergeDestinatie(id) {
    try {
      setEroare("");

      await deleteWishlistItem(id);

      setWishlist((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      setEroare(err.message || "Nu s-a putut șterge destinația.");
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>❤️ Wishlist-ul meu</h1>
          <p>
            Salvează locurile în care visezi să ajungi.
          </p>
        </div>

        <div className={styles.counter}>
          ❤️ {wishlist.length} destinații salvate
        </div>
      </div>

      <section className={styles.formPanel}>
        <h2>✨ Adaugă o destinație nouă</h2>

        <form onSubmit={adaugaDestinatie}>
          <div className={styles.formGroup}>
            <label htmlFor="destinatie">
              Numele destinației sau hotelului
            </label>

            <input
              id="destinatie"
              type="text"
              placeholder="Ex: Hotel de Crillon"
              value={destinatie}
              onChange={(e) => setDestinatie(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="oras">Orașul</label>

            <input
              id="oras"
              type="text"
              placeholder="Ex: Paris, Franța"
              value={oras}
              onChange={(e) => setOras(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="descriere">
              De ce vrei să vizitezi acest loc?
            </label>

            <textarea
              id="descriere"
              placeholder="Adaugă câteva detalii..."
              value={descriere}
              onChange={(e) => setDescriere(e.target.value)}
              rows="3"
            />
          </div>

          <button
            type="submit"
            disabled={seSalveaza}
            className={styles.addButton}
          >
            {seSalveaza ? "Se salvează..." : "❤️ Adaugă în Wishlist"}
          </button>
        </form>

        {eroare && (
          <p className={styles.error} role="alert">
            {eroare}
          </p>
        )}
      </section>

      <section className={styles.listSection}>
        <h2>🌍 Destinațiile mele preferate</h2>

        {incarcare ? (
          <p className={styles.message}>
            Se încarcă destinațiile...
          </p>
        ) : wishlist.length === 0 ? (
          <div className={styles.empty}>
            <span>💭</span>
            <h3>Wishlist-ul tău este gol</h3>
            <p>
              Adaugă prima destinație pe care visezi să o vizitezi!
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {wishlist.map((item) => (
              <article key={item.id} className={styles.card}>
                <div className={styles.cardIcon}>❤️</div>

                <div className={styles.cardContent}>
                  <h3>{item.destinatie}</h3>

                  <p className={styles.city}>
                    📍 {item.oras}
                  </p>

                  {item.descriere && (
                    <p className={styles.description}>
                      {item.descriere}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => stergeDestinatie(item.id)}
                  aria-label={`Șterge ${item.destinatie}`}
                >
                  🗑️ Șterge
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
