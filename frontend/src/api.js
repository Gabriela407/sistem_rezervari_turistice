
export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Eroare server: ${response.status}`;

    try {
      const data = await response.json();

      if (data.message) {
        message = data.message;
      }
    } catch {
      // Păstrăm mesajul implicit.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  return text ? JSON.parse(text) : null;
}

export function fetchRezervari() {
  return request("/rezervari");
}

export function fetchRezervare(id) {
  return request(`/rezervari/${id}`);
}

export function createRezervare(rezervare) {
  return request("/rezervari", {
    method: "POST",
    body: JSON.stringify(rezervare),
  });
}

export function updateRezervare(id, changes) {
  return request(`/rezervari/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteRezervare(id) {
  return request(`/rezervari/${id}`, {
    method: "DELETE",
  });
}
