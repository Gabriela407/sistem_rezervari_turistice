
import { Router } from "express";
import { validateReservation } from "../validation.js";

const router = Router();

let rezervari = [
  {
    id: 2,
    destinatie: "Hotel de Crillon",
    platita: false,
    tip_masa: "demipensiune",
    pret: 1800,
    nopti: 5,
    stele: "⭐⭐⭐⭐⭐",
    data_plecare: "2027-02-03",
    data_intoarcere: "2027-02-08",
  },
  {
    id: 3,
    destinatie: "Hilton Rome",
    platita: true,
    tip_masa: "all-inclusive",
    pret: 950,
    nopti: 3,
    stele: "⭐⭐⭐⭐",
    data_plecare: "2026-12-13",
    data_intoarcere: "2026-12-16",
  },
  {
    id: 4,
    destinatie: "The Ritz London",
    platita: false,
    tip_masa: "mic-dejun",
    pret: 2200,
    nopti: 6,
    stele: "⭐⭐⭐⭐⭐",
    data_plecare: "2027-02-21",
    data_intoarcere: "2027-02-27",
  },
  {
    id: 5,
    destinatie: "Hotel Plaza Athénée",
    platita: true,
    tip_masa: "demipensiune",
    pret: 1500,
    nopti: 4,
    stele: "⭐⭐⭐⭐⭐",
    data_plecare: "2027-01-18",
    data_intoarcere: "2027-01-22",
  },
];

function getId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET all reservations
router.get("/", (req, res) => {
  res.status(200).json(rezervari);
});

// GET reservation by ID
router.get("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "Invalid reservation ID.",
    });
  }

  const rezervare = rezervari.find((item) => item.id === id);

  if (!rezervare) {
    return res.status(404).json({
      error: "Reservation not found.",
    });
  }

  res.status(200).json(rezervare);
});

// POST create reservation
router.post("/", (req, res) => {
  const errors = validateReservation(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Invalid reservation data.",
      details: errors,
    });
  }

  const newId =
    rezervari.length > 0
      ? Math.max(...rezervari.map((item) => item.id)) + 1
      : 1;

  const rezervareNoua = {
    id: newId,
    ...req.body,
  };

  rezervari.push(rezervareNoua);

  res.status(201).json(rezervareNoua);
});

// PATCH update reservation
router.patch("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "Invalid reservation ID.",
    });
  }

  const index = rezervari.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: "Reservation not found.",
    });
  }

  const errors = validateReservation(req.body, true);

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Invalid update data.",
      details: errors,
    });
  }

  const updatedData = {
    ...rezervari[index],
    ...req.body,
    id,
  };

  const fullErrors = validateReservation(
    Object.fromEntries(
      Object.entries(updatedData).filter(([key]) => key !== "id")
    )
  );

  if (fullErrors.length > 0) {
    return res.status(400).json({
      error: "Updated reservation is invalid.",
      details: fullErrors,
    });
  }

  rezervari[index] = updatedData;

  res.status(200).json(updatedData);
});

// DELETE reservation
router.delete("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "Invalid reservation ID.",
    });
  }

  const index = rezervari.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: "Reservation not found.",
    });
  }

  rezervari.splice(index, 1);

  res.status(204).send();
});

export default router;
