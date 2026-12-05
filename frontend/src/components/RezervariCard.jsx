
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ETICHETE_MASA } from "../constants.js";
import {
  fetchWishlist,
  createWishlistItem,
} from "../api.js";
import styles from "./RezervariCard.module.css";

function obtineImagine(destinatie) {
  const nume = destinatie.toLowerCase();

  if (
    nume.includes("paris") ||
    nume.includes("franța") ||
    nume.includes("franta") ||
    nume.includes("crillon") ||
    nume.includes("plaza athénée") ||
    nume.includes("plaza athenee")
  ) {
    return "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&auto=format&fit=crop";
  }

  if (
    nume.includes("rome") ||
    nume.includes("roma") ||
    nume.includes("hilton")
  ) {
    return "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=900&auto=format&fit=crop";
  }

  if (
    nume.includes("london") ||
    nume.includes("londra") ||
    nume.includes("ritz")
  ) {
    return "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900&auto=format&fit=crop";
  }

  if (nume.includes("maldives") || nume.includes("maldiv")) {
    return "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900&auto=format&fit=crop";
  }

  if (
    nume.includes("zermatt") ||
    nume.includes("elveția") ||
    nume.includes("elvetia")
  ) {
    return "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop";
  }

  if (nume.includes("santorini") || nume.includes("grecia")) {
    return "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop";
  }

  return "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900&auto=format&fit=crop";
}

function obtineOras(destinatie) {
  const nume = destinatie.toLowerCase();

  if (
    nume.includes("crillon") ||
    nume.includes("plaza athénée") ||
    nume.includes("plaza athenee")
  ) {
    return "Paris, Franța";
  }

  if (
    nume.includes("hilton") ||
    nume.includes("rome") ||
    nume.includes("roma")
  ) {
    return "Roma, Italia";
  }

  if (
    nume.includes("ritz") ||
    nume.includes("london") ||
    nume.includes("londra")
  ) {
    return "Londra, Regatul Unit";
  }

  return "De completat";
}

export default function RezervariCard({
  rezervare,
  onTogglePlata,
  onSterge,
  esteInCurs,
}) {
  const estePlatita = Boolean(rezervare.platita);

  const [esteInWishlist, setEsteInWishlist] = useState(false);
  const [seAdauga, setSeAdauga] = useState(false);
  const [eroareWishlist, setEroareWishlist] = useState("");

  useEffect(() => {
    let activ = true;

    async function verificaWishlist() {
      try {
        const lista = await fetchWishlist();

        const exista = lista.some(
          (item) =>
            item.destinatie?.toLowerCase() ===
            rezervare.destinatie?.toLowerCase()
        );

        if (activ) {
          setEsteInWishlist(exista);
        }
      } catch {
        if (activ) {
          setEroareWishlist("Nu s-a putut verifica Wishlist-ul.");
        }
      }
    }

    verificaWishlist();

    return () => {
      activ = false;
    };
  }, [rezervare.destinatie]);

  async function adaugaInWishlist() {
    try {
      setSeAdauga(true);
      setEroareWishlist("");

      const lista = await fetchWishlist();

      const exista = lista.some(
        (item) =>
          item.destinatie?.toLowerCase() ===
          rezervare.destinatie?.toLowerCase()
      );

      if (exista) {
        setEsteInWishlist(true);
        return;
      }

      await createWishlistItem({
        destinatie: rezervare.destinatie,
        oras: obtineOras(rezervare.destinatie),
        descriere: "Adăugată din rezervările mele.",
      });

      setEsteInWishlist(true);
    } catch (err) {
      setEroareWishlist(
        err.message || "Nu s-a putut adăuga destinația."
      );
    } finally {
      setSeAdauga(false);
    }
  }

  return (
    <li
      className={`rezervare-item ${styles.card} ${
        estePlatita ? "platita" : "neplatita"
      }`}
      data-testid="item"
      data-id={rezervare.id}
    >
      <img
        src={obtineImagine(rezervare.destinatie)}
        alt={`Fotografie pentru ${rezervare.destinatie}`}
        className={styles.destinationImage}
        loading="lazy"
      />

      <div className={`rezervare-detalii ${styles.cardContent}`}>
        <div className="destinatie-header">
          <Link
            to={`/rezervari/${rezervare.id}`}
            className={styles.titleLink}
            data-testid="item-link"
          >
            <h3 className="destinatie-titlu">
              {rezervare.destinatie}
            </h3>
          </Link>

          <span className="hotel-stele">
            {rezervare.stele || "⭐⭐⭐⭐"}
          </span>
        </div>

        <div className="meta-info">
          <span className={`badge badge-${rezervare.tip_masa}`}>
            {ETICHETE_MASA[rezervare.tip_masa] || rezervare.tip_masa}
          </span>

          <span className="badge-pret">
            💰 {Number(rezervare.pret).toLocaleString("ro-RO")} EUR
          </span>

          <span className="badge-nopti">
            🌙 {rezervare.nopti} nopți
          </span>
        </div>

        <button
          type="button"
          className={styles.wishlistButton}
          onClick={adaugaInWishlist}
          disabled={esteInWishlist || seAdauga}
        >
          {seAdauga
            ? "Se adaugă..."
            : esteInWishlist
              ? "❤️ Adăugat în Wishlist"
              : "🤍 Adaugă în Wishlist"}
        </button>

        {eroareWishlist && (
          <p className={styles.wishlistError}>
            {eroareWishlist}
          </p>
        )}
      </div>

      <div className={`rezervare-actiuni ${styles.cardActions}`}>
        <button
          type="button"
          className={`status-btn ${
            estePlatita ? "btn-platit" : "btn-asteptare"
          }`}
          onClick={() => onTogglePlata(rezervare.id)}
          title="Schimbă starea plății"
          data-testid="item-toggle"
          disabled={esteInCurs}
        >
          {estePlatita ? "✅ Plătită" : "⏳ Neplătită"}
        </button>

        <button
          type="button"
          className="btn-delete"
          onClick={() => onSterge(rezervare.id)}
          title="Șterge rezervarea"
          aria-label={`Șterge rezervarea ${rezervare.destinatie}`}
          data-testid="item-delete"
          disabled={esteInCurs}
        >
          🗑️
        </button>
      </div>
    </li>
  );
}
