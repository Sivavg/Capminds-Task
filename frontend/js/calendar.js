// frontend/js/calendar.js
const Calendar = (() => {
  let current = new Date();

  function getMonthInfo(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekDay = firstDay.getDay(); // 0-6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { year, month, startWeekDay, daysInMonth };
  }

  function render(appointments) {
    const body = document.getElementById("calendarBody");
    const label = document.getElementById("currentMonthLabel");
    body.innerHTML = "";

    const { year, month, startWeekDay, daysInMonth } = getMonthInfo(current);
    const monthName = current.toLocaleString("default", { month: "long" });
    label.textContent = `${monthName} ${year}`;

    const totalCells = startWeekDay + daysInMonth;
    const rows = Math.ceil(totalCells / 7);

    let dayCounter = 1;

    for (let r = 0; r < rows; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "calendar-row";

      for (let c = 0; c < 7; c++) {
        const cell = document.createElement("div");
        cell.className = "calendar-cell";

        const cellIndex = r * 7 + c;
        if (cellIndex >= startWeekDay && dayCounter <= daysInMonth) {
          const day = dayCounter;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
            day
          ).padStart(2, "0")}`;

          const numberEl = document.createElement("div");
          numberEl.className = "calendar-cell-day";
          numberEl.textContent = day;
          cell.appendChild(numberEl);

          const dayAppointments = appointments.filter(a => a.date === dateStr);
          const list = document.createElement("div");
          list.className = "calendar-cell-appointments";

          dayAppointments.forEach(a => {
            const tag = document.createElement("div");
            tag.className = "appointment-pill";
            tag.dataset.id = a.id;

            // Walking Icon + Text
            const contentDiv = document.createElement("div");
            contentDiv.className = "pill-content";
            contentDiv.innerHTML = `
              <span class="pill-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"/>
                </svg>
              </span>
              <span class="pill-text">${a.patient} (Arrived) ${a.time}</span>
            `;

            // Action Icons
            const actionsDiv = document.createElement("div");
            actionsDiv.className = "pill-actions";
            actionsDiv.innerHTML = `
              <button class="action-btn edit-btn" title="Edit">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M3 17.25V21h3.75L17.81 9.93l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
              </button>
              <button class="action-btn delete-btn" title="Delete">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
              <button class="action-btn note-btn" title="Note">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z"/>
                </svg>
              </button>
            `;

            tag.appendChild(contentDiv);
            tag.appendChild(actionsDiv);

            // Click listener for the whole pill to edit (or specific buttons)
            // For now, keep original behavior but maybe prevent propagation on buttons if needed
            tag.addEventListener("click", (e) => {
              // If clicked on action buttons, handle separately if needed
              // For now, just open edit modal
              UI.openEditModal(a.id);
            });
            list.appendChild(tag);
          });

          cell.appendChild(list);
          cell.addEventListener("click", e => {
            // avoid double trigger when clicking pill
            if (e.target === cell || e.target === numberEl) {
              UI.openCreateModal(dateStr);
            }
          });

          dayCounter++;
        }

        rowEl.appendChild(cell);
      }

      body.appendChild(rowEl);
    }
  }

  function goToToday() {
    current = new Date();
  }

  function shiftMonth(delta) {
    current.setMonth(current.getMonth() + delta);
  }

  function getCurrentDate() {
    return new Date(current);
  }

  return { render, goToToday, shiftMonth, getCurrentDate };
})();
