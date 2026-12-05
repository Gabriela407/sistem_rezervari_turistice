
const allowedReservationFields = [
  "destinatie",
  "platita",
  "tip_masa",
  "pret",
  "nopti",
  "stele",
  "data_plecare",
  "data_intoarcere",
];

const requiredFields = [
  "destinatie",
  "platita",
  "tip_masa",
  "pret",
  "nopti",
  "data_plecare",
  "data_intoarcere",
];

export function validateReservation(data, partial = false) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Request body must be a JSON object."];
  }

  const fields = Object.keys(data);

  if (fields.length === 0) {
    return ["At least one field is required."];
  }

  for (const field of fields) {
    if (!allowedReservationFields.includes(field)) {
      errors.push(`Field "${field}" is not allowed.`);
    }
  }

  if (!partial) {
    for (const field of requiredFields) {
      if (!(field in data)) {
        errors.push(`Field "${field}" is required.`);
      }
    }
  }

  if ("destinatie" in data) {
    if (
      typeof data.destinatie !== "string" ||
      data.destinatie.trim().length === 0
    ) {
      errors.push("Destination must be a non-empty string.");
    }
  }

  if ("platita" in data && typeof data.platita !== "boolean") {
    errors.push("Field platita must be a boolean.");
  }

  if ("tip_masa" in data) {
    const allowedMealTypes = [
      "mic-dejun",
      "demipensiune",
      "all-inclusive",
    ];

    if (!allowedMealTypes.includes(data.tip_masa)) {
      errors.push("Invalid meal type.");
    }
  }

  if ("pret" in data) {
    if (
      typeof data.pret !== "number" ||
      !Number.isFinite(data.pret) ||
      data.pret <= 0
    ) {
      errors.push("Price must be a positive number.");
    }
  }

  if ("nopti" in data) {
    if (!Number.isInteger(data.nopti) || data.nopti <= 0) {
      errors.push("Number of nights must be a positive integer.");
    }
  }

  if ("stele" in data && typeof data.stele !== "string") {
    errors.push("Field stele must be a string.");
  }

  if ("data_plecare" in data && !isValidDate(data.data_plecare)) {
    errors.push("Invalid departure date.");
  }

  if ("data_intoarcere" in data && !isValidDate(data.data_intoarcere)) {
    errors.push("Invalid return date.");
  }

  if (
    data.data_plecare &&
    data.data_intoarcere &&
    isValidDate(data.data_plecare) &&
    isValidDate(data.data_intoarcere) &&
    data.data_intoarcere <= data.data_plecare
  ) {
    errors.push("Return date must be after departure date.");
  }

  return errors;
}

function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
