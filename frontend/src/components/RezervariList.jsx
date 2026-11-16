import RezervariCard from "./RezervariCard.jsx";

export default function RezervariList({
  rezervari,
  onTogglePlata,
  onSterge,
  actiuniInCurs = []
}) {
  if (!rezervari || rezervari.length === 0) {
    return (
      <div className="empty-box" data-testid="empty">
        <span className="empty-icon">🧳</span>

        <p className="empty-message">
          Nu există nicio rezervare pentru criteriile selectate.
        </p>

        <span className="empty-hint">
          Adaugă o rezervare nouă sau modifică filtrele.
        </span>
      </div>
    );
  }

  return (
    <ul className="rezervari-list">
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