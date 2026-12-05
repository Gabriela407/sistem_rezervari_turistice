
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout.jsx";
import RezervariPage from "./pages/RezervariPage.jsx";
import RezervareDetaliuPage from "./pages/RezervareDetaliuPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import CalendarPage from "./pages/CalendarPage.jsx";
import HartaPage from "./pages/HartaPage.jsx";
import WishlistPage from "./pages/WishlistPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          path="/"
          element={<Navigate to="/rezervari" replace />}
        />

        <Route
          path="/rezervari"
          element={<RezervariPage />}
        />

        <Route
          path="/calendar"
          element={<CalendarPage />}
        />

        <Route
          path="/harta"
          element={<HartaPage />}
        />

        <Route
          path="/wishlist"
          element={<WishlistPage />}
        />

        <Route
          path="/rezervari/:id"
          element={<RezervareDetaliuPage />}
        />

        <Route
          path="/despre"
          element={<DesprePage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Route>
    </Routes>
  );
}
