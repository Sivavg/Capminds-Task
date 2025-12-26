// backend/appointmentStore.js
const AppointmentStore = (() => {
  const STORAGE_KEY = "capminds_appointments";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function persist(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  let appointments = load();

  function getAll() {
    return [...appointments];
  }

  function create(data) {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    const appt = { id, ...data };
    appointments.push(appt);
    persist(appointments);
    return appt;
  }

  function update(id, updates) {
    appointments = appointments.map(a => (a.id === id ? { ...a, ...updates } : a));
    persist(appointments);
  }

  function remove(id) {
    appointments = appointments.filter(a => a.id !== id);
    persist(appointments);
  }

  function filter({ patient, doctor, fromDate, toDate }) {
    return appointments.filter(a => {
      const matchPatient = patient
        ? a.patient.toLowerCase().includes(patient.toLowerCase())
        : true;
      const matchDoctor = doctor
        ? a.doctor.toLowerCase().includes(doctor.toLowerCase())
        : true;
      const afterFrom = fromDate ? a.date >= fromDate : true;
      const beforeTo = toDate ? a.date <= toDate : true;
      return matchPatient && matchDoctor && afterFrom && beforeTo;
    });
  }

  return { getAll, create, update, remove, filter };
})();
