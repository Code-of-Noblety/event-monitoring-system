    function $(id) { return document.getElementById(id); }

    function esc(text) {
      return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function yearName(y) {
      var names = ["", "1st Year", "2nd Year", "3rd Year", "4th Year"];
      return names[y];
    }

    function formatDate(d) {
      return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    function formatTime(value) {
      return value ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
    }

    function fmtDate(d) {
      return d.toLocaleDateString("en-US", {
        timeZone: "Asia/Manila", year: "numeric", month: "short", day: "numeric"
      });
    }

    function fmtTime(d) {
      return d.toLocaleTimeString("en-US", {
        timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit"
      });
    }

    function isSameDay(a, b) {
      return fmtDate(a) === fmtDate(b);
    }

    function formatDateRange(startStr, endStr) {
      const start = new Date(startStr);
      const end = new Date(endStr);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) return;
      if (isSameDay(start, end)) {
        return fmtDate(start) + ", " + fmtTime(start) + " - " + fmtTime(end);
      }
      return fmtDate(start) + ", " + fmtTime(start) + " - " + fmtDate(end) + ", " + fmtTime(end);
    }

    function formatDateTime(dateString) {
        const date = new Date(dateString);

        if (isNaN(date.getTime())) return "Invalid Date";

        return date.toLocaleString("en-US", {
            month: "2-digit",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).replace(",", " -");
    }

    function findStudent(no) {
      for (var i = 0; i < students.length; i++) {
        if (students[i].no == no) { return students[i]; }
      }
      return null;
    }

    function findEvent(id) {
      for (var i = 0; i < events.length; i++) {
        if (events[i].eventId == id) { return events[i]; }
      }
      return null;
    }

    function getEventStatus(event) {
      const now = new Date();
      const start = new Date(event.startDate);
      const end = new Date(event.endDate);

      if (now < start) return "Upcoming";
      if (now > end) return "Completed";
      return "Ongoing";
    }

    function currentEvent() {
      let earliest = null;
      const now = new Date() 
      for (var i = 0; i < events.length; i++) {
        const evStartDate = new Date(events[i].startDate);
        const evEndDate = new Date(events[i].endDate);
        const earliestStartDate = earliest != null ? new Date(earliest.startDate) : null

        if (now <= evEndDate && (earliestStartDate === null || evStartDate < earliestStartDate)) earliest = events[i];
      }

      return earliest;
    }

    function statusClass(status) {
      if (status == "Present") { return "status checked"; }
      if (status == "Absent") { return "status absent"; }
      return "status waiting";
    }

    function nowTime() {
      return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    }

    // ================= TABS / SEARCH =================
    function showTab(name) {
      var tabs = document.getElementsByClassName("tab");
      for (var i = 0; i < tabs.length; i++) { tabs[i].classList.remove("active"); }
      var links = document.querySelectorAll(".menu a");
      for (var j = 0; j < links.length; j++) {
        links[j].classList.remove("active");
        if (links[j].getAttribute("data-tab") == name) { links[j].classList.add("active"); }
      }
      $("tab-" + name).classList.add("active");
      var titles = { overview: "Overview", events: "Events", students: "Students", registrations: "Registrations", certificates: "Certificates" };
      $("page-name").textContent = titles[name];
    }

    // Typing in the top search bar jumps to Students tab and filters
    function globalSearch() {
      $("student-search").value = $("global-search").value;
      showTab("students");
      renderStudents();
    }

    function openAttendance() {
      var ev = currentEvent();
      if (ev) { $("reg-event").value = ev.eventId; }
      showTab("registrations");
    }

    // ================= MODAL =================
    function openModal(title, html) {
      $("modal-title").textContent = title;
      $("modal-body").innerHTML = html;
      $("modal").classList.remove("hidden");
    }

    function closeModal() {
      $("modal").classList.add("hidden");
    }

    // ============== MORE SPECIFIC HELPERS ============
     // ---------- status ----------
  // Registered: no attendanceDate and event is not over
  // Present:      attendanceDate is filled
  // Absent:       no attendanceDate and event is already over
  function eventEnded(ev) {
    if (!ev) { return false; }
    const end = new Date(ev.endDate || ev.date);
    // date-only value (no time part) -> treat the event as ending at the end of that day
    if (!ev.endDate && /^\d{4}-\d{2}-\d{2}$/.test(String(ev.date))) { end.setHours(23, 59, 59, 999); }
    return end < new Date();
  }

  function getRegistrationStatus(row, ended) {
    if (row.attendanceDate) { return "Present"; }
    return ended ? "Absent" : "Registered";
  }

  function eventLabel(ev) {
      const text = formatDateRange(ev.startDate, ev.endDate)
      return esc(ev.name) + (text ? " (" + text + ")" : "");
    }

  function fillEventSelects() {
      var ids = ["reg-event"];
      for (var k = 0; k < ids.length; k++) {
        var sel = $(ids[k]);
        var old = sel.value;
        var html = "";

        for (var i = 0; i < events.length; i++) {
          html += '<option value="' + events[i].eventId + '">' + eventLabel(events[i]) + '</option>';
        }
        sel.innerHTML = html;
        if (old && findEvent(old)) {
          sel.value = old;
        } else if (currentEvent()) {
          sel.value = currentEvent().eventId;
        }
      }
    }

