// ================= REGISTRATIONS / ATTENDANCE (fetch API version) =================

const PROGRAM = "BSCS";

// ---------- load + draw ----------
async function loadRegistrations() {
  const id = $("reg-event").value;
  const token = ++loadToken;

  if (!id) {
    attendance = [];
    fillFilterOptions();
    renderRegistrations(null);
    return;
  }

  try {
    const data = await apiRequest(registrationAPI.list(id));

    if (token !== loadToken) return;   // a newer request replaced this one
    attendance = data || [];
  } catch (err) {
    if (token !== loadToken) { return; }
    attendance = [];
    alert(err.message);
  }
  fillFilterOptions();                 // <-- new
  resetFilterInputs();

  renderRegistrations(findEvent(id));
}

function renderRegistrations(ev) {
  const ended = eventEnded(ev);
  let present = 0;
  let shown = 0;                                   // <-- new
  let rows = "";

  for (const a of attendance) {
    const status = getRegistrationStatus(a, ended);
    if (status === "Present") { present++; }       // stats use ALL students

    if (!matchesFilters(a)) { continue; }          // <-- new
    shown++;                                       // <-- new

    const isPresent = status === "Present";
    rows += `<tr>
      <td>${esc(a.studentNumber)}</td>
      <td><strong>${esc(a.surname)}</strong></td>
      <td>${esc(a.firstName)}</td>
      <td>${esc(a.middleName)}</td>
      <td>${PROGRAM} ${esc(a.yearLevel)}-${esc(a.section)}</td>
      <td><span class="${statusClass(status)}">● ${status}</span></td>
      <td>${formatTime(a.attendanceDate)}</td>
      <td class="actions">
        <button class="btn-small ${isPresent ? "btn-green" : ""}" data-toggle="${esc(a.studentNumber)}">
          ${isPresent ? "✓ Present" : "Mark present"}
        </button>
        <button class="btn-small btn-red" data-remove="${esc(a.studentNumber)}">Remove</button>
      </td>
    </tr>`;
  }

  const total = attendance.length;
  $("st-reg").textContent = total;
  $("st-present").textContent = present;
  $("st-absent").textContent = ended ? total - present : 0;
  $("st-rate").textContent = (total ? Math.round(present / total * 100) : 0) + "%";

  $("reg-count").textContent = total ? `Showing ${shown} of ${total}` : "";   // <-- new
  $("reg-body").innerHTML = rows ||
    `<tr><td colspan="8">${filtersActive() ? "No students match your filters." : "No participants for this event."}</td></tr>`;   // <-- new

  const scannerEventText = $("scanner-current-event")
  if (scannerEventText) scannerEventText.textContent = ev.name
}

async function removeRegistration(btn) {
  const eventId = $("reg-event").value;
  const row = attendance.find(a => String(a.studentNumber) === btn.dataset.remove);
  if (!eventId || !row) { return; }

  if (!confirm(`Remove ${row.surname}, ${row.firstName} from this event?`)) { return; }

  btn.disabled = true;
  const studentNumber = row.studentNumber;
  try {
    await apiRequest(
      registrationAPI.deleteRegistration(eventId, studentNumber),
      { method: "DELETE", body: JSON.stringify({ eventId: eventId, studentNumber: studentNumber })}
    );
    await loadRegistrations();
  } catch (err) {
    alert(err.message);
    btn.disabled = false;
  }
}

// ---------- toggle present / registered ----------
async function togglePresent(btn) {
  const eventId = $("reg-event").value;
  const row = attendance.find(a => String(a.studentNumber) === btn.dataset.toggle);
  if (!eventId || !row) { return; }

  const studentNumber = row.studentNumber
  const url = row.attendanceDate ? 
    registrationAPI.unmarkAttendance(eventId, studentNumber) : 
    registrationAPI.markAttendance(eventId, studentNumber);
  btn.disabled = true;   // prevent double clicks while the request is running

  try {
    await apiRequest(url, { method: "PATCH" });
    await loadRegistrations();
  } catch (err) {
    alert(err.message);
    btn.disabled = false;
  }
}


$("reg-body").addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-toggle]");
  if (toggle) { togglePresent(toggle); return; }

  const remove = e.target.closest("[data-remove]");
  if (remove) { removeRegistration(remove); }
});

// ================= QR SCANNER =================

let scanning = false;      // scanner open and camera reading frames
let scanBusy = false;      // a scan request is in flight
let scanStream = null;
let lastScan = "";         // so one QR is not read many times in a row
let lastScanTime = 0;
const scanCanvas = document.createElement("canvas");   // reused for every frame
const scanCtx = scanCanvas.getContext("2d", { willReadFrequently: true });

// ---------- scanner box (HTML) ----------
const SCANNER_HTML = `
<section class="card space hidden" id="scanner-box">
  <div class="card-header scanner-head">
    <div><h3>QR code scanner</h3><p>Point the camera at the student's QR code to mark them present.</p></div>
    <button class="btn-small btn-red" onclick="closeScanner()">✕ Close scanner</button>
  </div>
  <div class="scanner-body">
    <h2>Selected event: <span id="scanner-current-event"></span></h2>
    <br>
    <div class="camera-frame">
      <video id="scan-video" playsinline muted></video>
      <div class="scan-guide"></div>
    </div>
    <p class="scan-message" id="scan-message">Camera is off.</p>
  </div>
</section>`;

// ---------- scanner styles (CSS) ----------
const SCANNER_CSS = `
.scanner-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.scanner-body { padding: 24px; display: flex; flex-direction: column; align-items: center; }
.camera-frame { position: relative; width: 100%; max-width: 480px; aspect-ratio: 4 / 3; background: #0f1f47; border-radius: 12px; overflow: hidden; }
.camera-frame video { width: 100%; height: 100%; object-fit: cover; display: block; }
.scan-guide { position: absolute; top: 50%; left: 50%; width: 55%; aspect-ratio: 1; transform: translate(-50%, -50%);
  border: 3px solid #4f8cf7; border-radius: 12px; box-shadow: 0 0 0 999px rgba(15, 31, 71, 0.35); pointer-events: none; }
.scan-message { margin-top: 14px; padding: 12px 16px; border-radius: 8px; width: 100%; max-width: 480px;
  text-align: center; font-weight: bold; background: #eef0f4; color: #6b7894; }
.scan-message.ok { background: #e3f6ec; color: #15803d; }
.scan-message.error { background: #fde8e8; color: #b91c1c; }
.scan-message.warn { background: #fff3d6; color: #a16207; }
#scanner-box.hidden { display: none; }
`;

function addScannerToPage() {
  const tab = $("tab-registrations");
  if (!tab || $("scanner-box")) { return; }

  const style = document.createElement("style");
  style.textContent = SCANNER_CSS;
  document.head.appendChild(style);

  const title = tab.querySelector(".page-title");
  if (title) {
    const btn = document.createElement("button");
    btn.className = "btn-blue big";
    btn.textContent = "Scan QR code";
    btn.onclick = openScanner;
    title.appendChild(btn);
    title.insertAdjacentHTML("afterend", SCANNER_HTML);
  } else {
    tab.insertAdjacentHTML("afterbegin", SCANNER_HTML);
  }
}

// ---------- open / close ----------
async function openScanner() {
  if (events.length === 0) { alert("Please add an event first."); return; }

  if (typeof jsQR === "undefined") {
    alert("The QR library (jsQR) is not loaded. Check the <script> tag in your HTML.");
    return;
  }

  scanning = true;
  lastScan = "";
  $("scanner-box").classList.remove("hidden");
  startCamera();
}

async function startCamera() {
  showScanResult("", "Starting camera...");

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showScanResult("error", "Camera not supported. Open the dashboard using localhost (127.0.0.1) or https.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    if (!scanning) { stopStream(stream); return; }   // closed while waiting for permission

    scanStream = stream;
    const video = $("scan-video");
    video.srcObject = stream;
    await video.play();
    showScanResult("", "Point the camera at the student's QR code.");
    requestAnimationFrame(scanFrame);
  } catch (_) {
    showScanResult("error", "Could not open the camera. Please allow camera access and try again.");
  }
}

function stopStream(stream) {
  stream.getTracks().forEach(t => t.stop());
}

function closeScanner() {
  scanning = false;
  if (scanStream) { stopStream(scanStream); scanStream = null; }
  const video = $("scan-video");
  if (video) { video.srcObject = null; }
  const box = $("scanner-box");
  if (box) { box.classList.add("hidden"); }
}

// ---------- read camera frames ----------
function scanFrame() {
  if (!scanning) { return; }

  const video = $("scan-video");
  if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
    const scale = Math.min(1, 640 / video.videoWidth);   // smaller picture = faster
    scanCanvas.width = Math.round(video.videoWidth * scale);
    scanCanvas.height = Math.round(video.videoHeight * scale);
    scanCtx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);

    const picture = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
    const code = jsQR(picture.data, picture.width, picture.height);
    if (code && code.data) { handleScan(code.data); }
  }
  requestAnimationFrame(scanFrame);
}

// ---------- send the scanned QR to the backend ----------
// The server validates the student, the registration and "already present".
async function handleScan(text) {
  const now = Date.now();
  if (scanBusy || (text === lastScan && now - lastScanTime < 3000)) { return; }
  lastScan = text;
  lastScanTime = now;
  scanBusy = true;

  const ev = findEvent($("reg-event").value);

  try {
    const result = await apiRequest(
      registrationAPI.scan(ev.eventId), 
      { method: "PATCH", body: JSON.stringify({qrCodeText: text})}
    );
    showScanResult("ok", "✔ " + ((result && result.message) || "Marked present."));
    await loadRegistrations();
  } catch (err) {
    // 409 = already marked present (if the backend uses it); anything else is an error
    showScanResult(err.status === 409 ? "warn" : "error", err.message);
  } finally {
    scanBusy = false;
  }
}

function showScanResult(type, message) {
  const box = $("scan-message");
  box.className = "scan-message" + (type ? " " + type : "");
  box.textContent = message;
}

// ---------- turn the camera off when leaving the Registrations tab ----------
const oldShowTab = showTab;
showTab = function (name) {
  if (name !== "registrations") { closeScanner(); }
  oldShowTab(name);
};

// ---------- search + filters ----------
function matchesFilters(a) {
  const year = $("reg-year").value;
  const section = $("reg-section").value;
  if (year && String(a.yearLevel) !== year) { return false; }
  if (section && String(a.section) !== section) { return false; }

  // every typed word must appear in the number or name ("juan dela cruz" or "dela cruz, juan")
  const words = $("reg-search").value.toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!words.length) { return true; }
  const text = `${a.studentNumber} ${a.surname} ${a.firstName} ${a.middleName}`.toLowerCase();
  return words.every(w => text.includes(w));
}

function filtersActive() {
  return $("reg-search").value.trim() !== "" || $("reg-year").value !== "" || $("reg-section").value !== "";
}

// rebuild year/section options from the loaded data, keeping the current choice if it still exists
function fillFilterOptions() {
  const fill = (id, label, values, format) => {
    const select = $(id);
    const current = select.value;
    const sorted = [...new Set(values)].sort((a, b) => a - b);
    select.innerHTML = `<option value="">${label}</option>` +
      sorted.map(v => `<option value="${esc(v)}">${format(v)}</option>`).join("");
    select.value = sorted.map(String).includes(current) ? current : "";
  };
  fill("reg-year", "All years", attendance.map(a => a.yearLevel), v => `${esc(v)}`);
  fill("reg-section", "All sections", attendance.map(a => a.section), v => esc(v));
}

// redraw from data already in memory (no fetch), used by the search box and dropdowns
function applyFilters() {
  renderRegistrations(findEvent($("reg-event").value));
}

function resetFilterInputs() {
  $("reg-search").value = "";
  $("reg-year").value = "";
  $("reg-section").value = "";
}

// the "Clear" button
function clearFilters() {
  resetFilterInputs();
  applyFilters();
}

// called when the event dropdown changes: clear everything, then load the new event
function onEventChange() {
  resetFilterInputs();
  loadRegistrations();
}

async function refreshRegistrations() {
  const btn = $("reg-refresh");
  btn.disabled = true;
  btn.textContent = "⟳ Loading...";

  try {
    await loadEvents();
    await loadRegistrations();
  } finally {
    btn.disabled = false;
    btn.textContent = "⟳ Refresh";
  }
}

function exportRegistrations() {
  const ev = findEvent($("reg-event").value);
  if (!ev) { alert("Select an event first."); return; }
  if (typeof XLSX === "undefined") { alert("The Excel library (SheetJS) is not loaded. Check the <script> tag in your HTML."); return; }

  const ended = eventEnded(ev);
  const list = attendance.filter(matchesFilters);   // exports what the table is showing
  if (!list.length) { alert("Nothing to export."); return; }

  const rows = list.map(a => ({
    "Student No.": a.studentNumber,
    "Surname": a.surname,
    "First Name": a.firstName,
    "Middle Name": a.middleName || "",
    "Year & Section": `${PROGRAM} ${a.yearLevel}-${a.section}`,
    "Status": getRegistrationStatus(a, ended),
    "Time In": a.attendanceDate ? new Date(a.attendanceDate).toLocaleString("en-US") : ""
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 14 }, { wch: 22 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Attendance");

  const filename = `${ev.name} - Attendance`.replace(/[\\/:*?"<>|]/g, "");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}