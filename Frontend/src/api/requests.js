const API_URL = "http://127.0.0.1:5000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function loginUser(login, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ login, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось войти");
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  return data;
}

export async function getAllTickets() {
  const response = await fetch(`${API_URL}/tickets`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось загрузить заявки");
  }

  return data;
}
export async function respondToTicket(ticketId) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}/respond`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось принять заявку");
  }

  return data;
}

export async function deleteTicket(ticketId) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось удалить заявку");
  }

  return data;
}

export async function getMyTickets() {
  const response = await fetch(`${API_URL}/tickets/my`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось загрузить мои заявки");
  }

  return data;
}

export async function getAllMasters() {
  const response = await fetch(`${API_URL}/masters`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось загрузить мастеров");
  }

  return data;
}

export async function createTicket(ticketData) {
  const response = await fetch(`${API_URL}/tickets`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(ticketData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось создать заявку");
  }

  return data;
}

export async function assignMaster(ticketId, masterId) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}/assign`, {
    method: "PATCH",
    headers: getAuthHeaders(),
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
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось изменить статус");
  }

  return data;
}

export async function verifyTemporaryCredentials(login, tempPassword, role) {
  localStorage.removeItem("activation_token");

  const response = await fetch(`${API_URL}/auth/verify-temporary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      login,
      temp_password: tempPassword,
      role,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось активировать аккаунт");
  }

  if (!data.activation_token) {
    throw new Error("Сервер не вернул токен активации");
  }

  localStorage.setItem("activation_token", data.activation_token);

  return data;
}

export async function setPermanentPassword(password, passwordConfirm) {
  const activationToken = localStorage.getItem("activation_token");

  const response = await fetch(`${API_URL}/auth/set-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      activation_token: activationToken,
      password,
      password_confirm: passwordConfirm,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Не удалось установить пароль");
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  localStorage.removeItem("activation_token");
  localStorage.removeItem("selectedRole");

  return data;
}
