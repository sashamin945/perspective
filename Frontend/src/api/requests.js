
const API_URL = "http://127.0.0.1:5000/api";

export async function getAllTickets() {
  const response = await fetch(`${API_URL}/tickets`);

  if (!response.ok) {
    throw new Error("Не удалось загрузить заявки");
  }

  return response.json();
}

export async function getAllMasters() {
  const response = await fetch(`${API_URL}/masters`);

  if (!response.ok) {
    throw new Error("Не удалось загрузить мастеров");
  }

  return response.json();
}

export async function assignMaster(ticketId, masterId) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}/assign`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ master_id: masterId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось назначить мастера");
  }

  return data;
}

export async function updateTicketStatus(ticketId, status) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось изменить статус");
  }

  return data;
}