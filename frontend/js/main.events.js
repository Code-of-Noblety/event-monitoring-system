async function loadEvents() {
  try {
    events = await apiRequest(eventAPI.list());
  } catch (error) {
    console.error("Fetch failed:", error);
    events = [];
    alert("Could not load events: " + error.message);
  }
  renderEvents();
}

function findEvent(id) {
  return events.find(function (e) { return e.eventId == id; });
}

// ISO string -> value for <input type="datetime-local"> (local time)
function toLocalInputValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "";
  const pad = function (n) { return String(n).padStart(2, "0"); };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
         "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

// ---------- Table ----------
function renderEvents() {
  var q = $("event-search").value.toLowerCase();
  var filter = $("event-filter").value;
  var rows = "";

  for (var i = 0; i < events.length; i++) {
    var e = events[i];
    var status = getEventStatus(e);

    if (filter != "All" && status != filter) { continue; }
    if (!((e.name + (e.venue || "")).toLowerCase().includes(q))) { continue; }

    rows += '<tr><td><strong>' + esc(e.name) + '</strong></td><td>' +
      formatDateRange(e.startDate, e.endDate) + '</td><td>' +
      esc(e.venue || "No venue") + '</td>' +
      '<td>' + status + '</td><td>' +
      (e.registrationCount || 0) + '</td>' +
      '<td class="actions">' +
      '<button class="btn-small" onclick="viewEvent(' + e.eventId + ')">View</button>' +
      '<button class="btn-small" onclick="openEventForm(' + e.eventId + ')">Edit</button>' +
      '<button class="btn-small btn-red" onclick="deleteEvent(' + e.eventId + ')">Delete</button>' +
      '</td></tr>';
  }

  $("event-body").innerHTML = rows || '<tr><td colspan="6">No events found.</td></tr>';
  renderCalendar();
}

// ---------- Create / Edit ----------
// openEventForm()    -> create
// openEventForm(id)  -> edit
function openEventForm(id) {
  var e = id ? findEvent(id) : { name: "", description: "", venue: "", startDate: "", endDate: "" };
  if (!e) { alert("Event not found."); return; }

  var html = '<div class="form">' +
    '<label>Event name</label><input id="ev-name" value="' + esc(e.name || "") + '">' +
    '<label>Start</label><input id="ev-start" type="datetime-local" value="' + toLocalInputValue(e.startDate) + '">' +
    '<label>End</label><input id="ev-end" type="datetime-local" value="' + toLocalInputValue(e.endDate) + '">' +
    '<label>Venue</label><input id="ev-venue" value="' + esc(e.venue || "") + '">' +
    '<label>Description</label><textarea id="ev-desc" rows="3">' + esc(e.description || "") + '</textarea>' +
    '<button class="btn-blue" id="ev-save" onclick="saveEvent(' + (id || "null") + ')">Save event</button></div>';

  openModal(id ? "Edit event" : "Add event", html);
}

async function saveEvent(id) {
  var name = $("ev-name").value.trim();
  var start = $("ev-start").value;
  var end = $("ev-end").value;

  if (name == "" || start == "" || end == "") {
    alert("Please enter the event name, start and end."); return;
  }
  if (new Date(end) < new Date(start)) {
    alert("End must be after the start."); return;
  }

  var payload = {
    name: name,
    description: $("ev-desc").value.trim(),
    startDate: new Date(start).toISOString(),   // local -> UTC ISO
    endDate: new Date(end).toISOString(),
    venue: $("ev-venue").value.trim() || null
  };

  var btn = $("ev-save");
  btn.disabled = true;
  try {
    if (id) {
      await apiRequest(eventAPI.update(id), { method: "PATCH", body: JSON.stringify(payload) });
    } else {
      await apiRequest(eventAPI.create(), { method: "POST", body: JSON.stringify(payload) });
    }
    closeModal();
    await loadEvents();
    await initialize();
  } catch (error) {
    alert("Could not save event: " + error.message);
    btn.disabled = false;
  }
}

// ---------- Delete ----------
async function deleteEvent(id) {
  if (!confirm("Delete this event and its registrations?")) { return; }
  try {
    await apiRequest(eventAPI.remove(id), { method: "DELETE" });
    await initialize();
  } catch (error) {
    alert("Could not delete event: " + error.message);
  }
}

// ---------- View + Feedback ----------
async function viewEvent(id) {
  var e = findEvent(id);
  if (!e) { alert("Event not found."); return; }

  var feedback = [];
  try {
    feedback = await apiRequest(eventAPI.feedback(id)) || [];
  } catch (error) {
    console.error("Feedback fetch failed:", error);
  }

  var sum = 0;
  var comments = "";
  for (var i = 0; i < feedback.length; i++) {
    var f = feedback[i];
    sum += f.rating;
    comments += '<div class="comment"><strong>' + esc(f.who || "") + '</strong> <span class="stars">' +
      "★".repeat(f.rating) + "☆".repeat(5 - f.rating) + '</span><br>' + esc(f.text || "") + '</div>';
  }
  var avg = feedback.length ? (sum / feedback.length).toFixed(1) + " / 5" : "No ratings yet";

  var html = '<p><strong>Date:</strong> ' + formatDateRange(e.startDate, e.endDate) +
    '<br><strong>Venue:</strong> ' + esc(e.venue || "No venue") +
    '<br><strong>Status:</strong> ' + getEventStatus(e) +
    '<br><strong>Registered:</strong> ' + (e.registrationCount || 0) +
    '<br><strong>Average rating:</strong> ' + avg + '</p>' + '<br>' + 
    '<p>' + esc(e.description || "No description")
  openModal(e.name, html);
}

async function addFeedback(id) {
  var who = $("fb-name").value.trim();
  if (who == "") { alert("Please enter a name."); return; }
  try {
    await apiRequest(eventAPI.feedback(id), {
      method: "POST",
      body: JSON.stringify({
        who: who,
        rating: Number($("fb-rating").value),
        text: $("fb-text").value.trim()
      })
    });
    viewEvent(id);
  } catch (error) {
    alert("Could not submit feedback: " + error.message);
  }
}

// ---------- Calendar ----------
function changeMonth(step) {
  calMonth += step;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}

function renderCalendar() {
  var names = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  var html = "";
  for (var i = 0; i < 7; i++) { html += '<div class="dow">' + names[i] + '</div>'; }

  var firstDay = new Date(calYear, calMonth, 1).getDay();
  var totalDays = new Date(calYear, calMonth + 1, 0).getDate();
  for (var b = 0; b < firstDay; b++) { html += '<div class="day"></div>'; }

  for (var day = 1; day <= totalDays; day++) {
    var dayStart = new Date(calYear, calMonth, day, 0, 0, 0);
    var dayEnd = new Date(calYear, calMonth, day, 23, 59, 59, 999);
    var chips = "";

    for (var k = 0; k < events.length; k++) {
      // Show the event on every day it spans (multi-day events)
      if (new Date(events[k].startDate) <= dayEnd && new Date(events[k].endDate) >= dayStart) {
        chips += '<span class="event">' + esc(events[k].name) + '</span>';
      }
    }
    html += '<div class="day"><strong>' + day + '</strong>' + chips + '</div>';
  }
  $("cal-title").textContent = new Date(calYear, calMonth, 1)
    .toLocaleDateString("en-US", { month: "long", year: "numeric" });
  $("calendar").innerHTML = html;
}

async function refreshEvents() {
  const btn = $("event-refresh");
  btn.disabled = true;
  btn.textContent = "⟳ Loading...";

  try {
    await loadEvents();
  } finally {
    btn.disabled = false;
    btn.textContent = "⟳ Refresh";
  }
}