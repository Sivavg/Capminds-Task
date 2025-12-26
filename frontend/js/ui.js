// frontend/js/ui.js
const UI = (() => {
  const modal = document.getElementById("appointmentModal");
  const form = document.getElementById("appointmentForm");

  const state = {
    filters: { patient: "", doctor: "", fromDate: "", toDate: "" },
  };

  function init() {
    // sidebar navigation
    document.querySelectorAll(".menu-item").forEach(btn => {
      btn.addEventListener("click", () => switchPanel(btn));
    });

    const sidebar = document.getElementById("sidebar");
    const toggleBtn = document.getElementById("toggleSidebar");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("expanded");
        const isExpanded = sidebar.classList.contains("expanded");

        // Swap Icon
        if (isExpanded) {
          // Double Chevron Left (<<)
          toggleBtn.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="11 17 6 12 11 7"></polyline>
              <polyline points="18 17 13 12 18 7"></polyline>
            </svg>
          `;
        } else {
          // Double Chevron Right (>>)
          toggleBtn.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="13 17 18 12 13 7"></polyline>
              <polyline points="6 17 11 12 6 7"></polyline>
            </svg>
          `;
        }
      });
    }

    // top buttons
    document.getElementById("btnOpenModal").addEventListener("click", () => openCreateModal());
    document.getElementById("closeModal").addEventListener("click", closeModal);
    document.getElementById("cancelBtn").addEventListener("click", closeModal);

    // calendar controls
    document.getElementById("prevMonth").addEventListener("click", () => {
      Calendar.shiftMonth(-1);
      refresh();
    });
    document.getElementById("nextMonth").addEventListener("click", () => {
      Calendar.shiftMonth(1);
      refresh();
    });
    document.getElementById("todayBtn").addEventListener("click", () => {
      Calendar.goToToday();
      refresh();
    });

    // filters
    document.getElementById("patientSearch").addEventListener("input", e => {
      state.filters.patient = e.target.value;
      refresh();
    });
    document.getElementById("doctorSearch").addEventListener("input", e => {
      state.filters.doctor = e.target.value;
      refresh();
    });
    document.getElementById("updateFilters").addEventListener("click", () => {
      state.filters.fromDate = document.getElementById("fromDate").value;
      state.filters.toDate = document.getElementById("toDate").value;
      refresh();
    });

    // form submit
    form.addEventListener("submit", handleSubmit);

    refresh();
  }

  function switchPanel(btn) {
    document.querySelectorAll(".menu-item").forEach(b => b.classList.remove("menu-item--active"));
    btn.classList.add("menu-item--active");

    const view = btn.dataset.view;
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("panel--active"));
    const active = view === "calendar" ? "calendarSection" : "dashboardSection";
    document.getElementById(active).classList.add("panel--active");
  }

  function refresh() {
    const list = AppointmentStore.filter(state.filters);
    Calendar.render(list);
    renderTable(list);
  }

  function renderTable(list) {
    const tbody = document.getElementById("appointmentsTableBody");
    tbody.innerHTML = "";
    list.forEach(a => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td class="text-blue">${a.patient}</td>
        <td class="text-blue">${a.doctor}</td>
        <td>${a.hospital}</td>
        <td>${a.specialty}</td>
        <td>${formatDisplayDate(a.date)}</td>
        <td class="text-blue">${a.time}</td>
        <td class="table-actions">
          <button class="icon-btn edit-action" data-action="edit" title="Edit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="icon-btn delete-action" data-action="delete" title="Delete">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </td>
      `;

      tr.querySelector('[data-action="edit"]').addEventListener("click", () => openEditModal(a.id));
      tr.querySelector('[data-action="delete"]').addEventListener("click", () => {
        if (confirm("Delete this appointment?")) {
          AppointmentStore.remove(a.id);
          refresh();
        }
      });

      tbody.appendChild(tr);
    });
  }

  function formatDisplayDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function openCreateModal(dateStr) {
    form.reset();
    document.getElementById("editingId").value = "";
    if (dateStr) {
      document.getElementById("appointmentDate").value = dateStr;
    }
    showModal();
  }

  function openEditModal(id) {
    const all = AppointmentStore.getAll();
    const a = all.find(x => x.id === id);
    if (!a) return;

    document.getElementById("editingId").value = a.id;
    document.getElementById("patientName").value = a.patient;
    document.getElementById("doctorName").value = a.doctor;
    document.getElementById("hospitalName").value = a.hospital;
    document.getElementById("specialty").value = a.specialty;
    document.getElementById("appointmentDate").value = a.date;
    document.getElementById("appointmentTime").value = a.time;
    document.getElementById("reason").value = a.reason || "";

    showModal();
  }

  function showModal() {
    modal.classList.add("modal--visible");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeModal() {
    modal.classList.remove("modal--visible");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    clearErrors();
  }

  function handleSubmit(e) {
    e.preventDefault();
    clearErrors();

    const data = {
      patient: document.getElementById("patientName").value.trim(),
      doctor: document.getElementById("doctorName").value.trim(),
      hospital: document.getElementById("hospitalName").value.trim(),
      specialty: document.getElementById("specialty").value.trim(),
      date: document.getElementById("appointmentDate").value,
      time: document.getElementById("appointmentTime").value,
      reason: document.getElementById("reason").value.trim(),
    };

    const errors = validate(data);
    if (Object.keys(errors).length) {
      showErrors(errors);
      return;
    }

    const id = document.getElementById("editingId").value;
    if (id) {
      AppointmentStore.update(id, data);
    } else {
      AppointmentStore.create(data);
    }

    closeModal();
    refresh();
  }

  function validate(data) {
    const errors = {};
    ["patient", "doctor", "hospital", "specialty", "date", "time"].forEach(field => {
      if (!data[field]) errors[field] = "This field is required";
    });
    return errors;
  }

  function showErrors(errors) {
    Object.entries(errors).forEach(([key, msg]) => {
      const idMap = {
        patient: "patientName",
        doctor: "doctorName",
        hospital: "hospitalName",
        specialty: "specialty",
        date: "appointmentDate",
        time: "appointmentTime",
      };
      const span = document.querySelector(`[data-error-for="${idMap[key]}"]`);
      if (span) span.textContent = msg;
    });
  }

  function clearErrors() {
    document.querySelectorAll(".error").forEach(e => (e.textContent = ""));
  }

  // expose methods used by calendar.js
  return { init, openCreateModal, openEditModal };
})();

document.addEventListener("DOMContentLoaded", UI.init);
