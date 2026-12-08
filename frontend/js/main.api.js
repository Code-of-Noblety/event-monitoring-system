const eventAPI = {
  list:        ()   => "/api/events/get-events",              // GET (exists)
  create:      ()   => "/api/events/create",                  // POST
  update:      (id) => `/api/events/update/${id}`,      // PUT
  remove:      (id) => `/api/events/delete/${id}`,      // DELETE
};

const studentAPI = {
  list: () => "/api/students/get-students",
  create: () => "/api/students/create",
  batchCreate: () => "/api/students/batch-create",
  update:     (studentNumber) => `/api/students/update/${studentNumber}`,
  remove:     (studentNumber) => `/api/students/delete/${studentNumber}`,
  batchRemove: () => "/api/students/batch-delete"
}


const registrationAPI = {
  list: (eventId) => `/api/registration/get/${eventId}`,
  scan: (eventId) => `/api/registration/mark-attendance-qr/${eventId}`,
  markAttendance: (eventId, studentNumber) => `/api/registration/mark-attendance/${eventId}/${studentNumber}`,
  unmarkAttendance: (eventId, studentNumber) => `/api/registration/unmark-attendance/${eventId}/${studentNumber}`,
  deleteRegistration: (eventId, studentNumber) => `/api/registration/delete/${eventId}/${studentNumber}` // currently unused, see notes
};

const certificateAPI = {
  sendAll: () => `/api/certificates/sendAll`,
  send: (studentNumber) => `/api/certificates/send/${studentNumber}`
}

const overviewAPI = {
  getRegistrationCounts: () => '/api/registration/get-counts',
  getRecentAttendance: (eventId) => `/api/registration/get-recent-attendance/${eventId}`
}

// setting up user API
const userAPI = {
  updateUser: (userId) => `/api/users/update/${userId}` // PATCH REQUEST
}


async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = `HTTP Error: ${res.status}`;
    try { msg = (await res.json()).message || msg; } catch (_) {}
    throw new Error(msg);
  }
  // DELETE / 204 responses may have no body
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
