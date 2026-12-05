
import { Router } from "express";

const router = Router();

let wishlist = [];

function getId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateWishlistItem(data, partial = false) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Datele trebuie să fie un obiect JSON."];
  }

  const allowedFields = ["destinatie", "oras", "descriere"];

  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      errors.push(`Câmpul "${field}" nu este permis.`);
    }
  }

  if (Object.keys(data).length === 0) {
    errors.push("Trebuie să trimiți cel puțin un câmp.");
  }

  if (!partial) {
    for (const field of ["destinatie", "oras"]) {
      if (!(field in data)) {
        errors.push(`Câmpul "${field}" este obligatoriu.`);
      }
    }
  }

  for (const field of ["destinatie", "oras"]) {
    if (
      field in data &&
      (typeof data[field] !== "string" || !data[field].trim())
    ) {
      errors.push(`Câmpul "${field}" trebuie să fie un text nenul.`);
    }
  }

  if ("descriere" in data && typeof data.descriere !== "string") {
    errors.push("Descrierea trebuie să fie text.");
  }

  return errors;
}

// GET /wishlist - toate destinațiile
router.get("/", (req, res) => {
  res.status(200).json(wishlist);
});

// GET /wishlist/:id - o destinație
router.get("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "ID-ul trebuie să fie un număr pozitiv.",
    });
  }

  const item = wishlist.find((entry) => entry.id === id);

  if (!item) {
    return res.status(404).json({
      error: "Destinația nu a fost găsită.",
    });
  }

  res.status(200).json(item);
});

// POST /wishlist - adăugare destinație
router.post("/", (req, res) => {
  const errors = validateWishlistItem(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Datele destinației nu sunt valide.",
      details: errors,
    });
  }

  const newId =
    wishlist.length > 0
      ? Math.max(...wishlist.map((item) => item.id)) + 1
      : 1;

  const itemNou = {
    id: newId,
    destinatie: req.body.destinatie.trim(),
    oras: req.body.oras.trim(),
    descriere: (req.body.descriere ?? "").trim(),
  };

  wishlist.push(itemNou);

  res.status(201).json(itemNou);
});

// PATCH /wishlist/:id - modificare destinație
router.patch("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "ID-ul trebuie să fie un număr pozitiv.",
    });
  }

  const index = wishlist.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: "Destinația nu a fost găsită.",
    });
  }

  const errors = validateWishlistItem(req.body, true);

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Datele trimise nu sunt valide.",
      details: errors,
    });
  }

  const updatedItem = {
    ...wishlist[index],
    ...req.body,
  };

  const fullErrors = validateWishlistItem({
    destinatie: updatedItem.destinatie,
    oras: updatedItem.oras,
    descriere: updatedItem.descriere,
  });

  if (fullErrors.length > 0) {
    return res.status(400).json({
      error: "Destinația rezultată nu este validă.",
      details: fullErrors,
    });
  }

  wishlist[index] = updatedItem;

  res.status(200).json(updatedItem);
});

// DELETE /wishlist/:id - ștergere destinație
router.delete("/:id", (req, res) => {
  const id = getId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "ID-ul trebuie să fie un număr pozitiv.",
    });
  }

  const index = wishlist.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: "Destinația nu a fost găsită.",
    });
  }

  wishlist.splice(index, 1);

  res.status(204).send();
});

export default router;
