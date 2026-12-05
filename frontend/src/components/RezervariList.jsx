
import RezervariCard from "./RezervariCard.jsx";
import styles from "./rezervariList.module.css";

export default function RezervariList({
  rezervari,
  onTogglePlata,
  onSterge,
  actiuniInCurs = [],
}) {
  if (!rezervari || rezervari.length === 0) {
    return (
      <div className={styles.emptyBox} data-testid="empty">
        <span className={styles.emptyIcon}>🧳</span>

        <p className={styles.emptyMessage}>
          Nu există nicio rezervare pentru criteriile selectate.
        </p>

        <span className={styles.emptyHint}>
          Adaugă o rezervare nouă sau modifică filtrele.
        </span>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {rezervari.map((rezervare) => (
        <RezervariCard
          key={rezervare.id}
          rezervare={rezervare}
          onTogglePlata={onTogglePlata}
          onSterge={onSterge}
          esteInCurs={actiuniInCurs.includes(rezervare.id)}
        />
      ))}
    </ul>
  );
}
