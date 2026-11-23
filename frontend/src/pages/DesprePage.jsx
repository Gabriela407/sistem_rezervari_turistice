import { Link } from "react-router-dom";

export default function DesprePage() {
  return (
    <div className="card-panel" style={{ maxWidth: "650px", width: "100%" }}>
      <h2 className="panel-title">ℹ️ Despre Planner Vacanțe</h2>
      <hr className="divider" />

      <div style={{ display: "flex", flexDirection: "column", gap: "12px", lineHeight: "1.6" }}>
        <p>
          <strong>Planner Vacanțe</strong> este o aplicație web realizată în React
          pentru organizarea rezervărilor de călătorie, a costurilor și a
          statusului plăților.
        </p>

        <ul style={{ paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "6px" }}>
          <li>Adăugarea rapidă de rezervări cu categorie hotelieră și regim de masă.</li>
          <li>Filtrare după status (Toate, Neplătite, Plătite) și căutare instantanee.</li>
          <li>Calcul automat al bugetului total și al sumelor achitate.</li>
          <li>Vizualizarea detaliilor fiecărei rezervări în pagină separată.</li>
        </ul>

        <div style={{ marginTop: "10px" }}>
          <Link
            to="/rezervari"
            className="btn-submit"
            style={{ display: "inline-block", textDecoration: "none", padding: "10px 20px" }}
          >
            Înapoi la Rezervări
          </Link>
        </div>
      </div>
    </div>
  );
}