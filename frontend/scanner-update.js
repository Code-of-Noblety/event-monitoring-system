// =====================================================
// QR CODE SCANNER FOR THE REGISTRATIONS TAB
// This file adds everything by itself:
//   - the "Scan QR code" button on the Registrations tab
//   - the scanner box (event dropdown, camera, close button)
//   - the styles for the scanner
// It must be loaded AFTER the main script and AFTER jsQR.
// =====================================================

var scannerOpen = false;   // is the scanner box open?
var scanning = false;      // is the camera reading pictures?
var scanStream = null;     // the camera stream
var lastScan = "";         // so one QR is not read many times in a row
var lastScanTime = 0;

// ---------- the scanner box (HTML) ----------
var SCANNER_HTML =
  '<section class="card space hidden" id="scanner-box">' +
    '<div class="card-header scanner-head">' +
      '<div><h3>QR code scanner</h3><p>Point the camera at the student\'s QR code to mark them present.</p></div>' +
      '<button class="btn-small btn-red" onclick="closeScanner()">✕ Close scanner</button>' +
    '</div>' +
    '<div class="toolbar"><label>Event:</label><select id="scan-event"></select></div>' +
    '<div class="scanner-body">' +
      '<div class="camera-frame">' +
        '<video id="scan-video" playsinline muted></video>' +
        '<div class="scan-guide"></div>' +
      '</div>' +
      '<p class="scan-message" id="scan-message">Camera is off.</p>' +
      '<canvas id="scan-canvas" class="hidden"></canvas>' +
    '</div>' +
  '</section>';

// ---------- the scanner styles (CSS) ----------
var SCANNER_CSS = `
.scanner-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.scanner-body { padding: 0 24px 24px; display: flex; flex-direction: column; align-items: center; }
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

// ---------- put the button, box and styles on the page ----------
function addScannerToPage() {
  var tab = $("tab-registrations");
  if (!tab) { return; }

  if (!$("scanner-style")) {
    var style = document.createElement("style");
    style.id = "scanner-style";
    style.textContent = SCANNER_CSS;
    document.head.appendChild(style);
  }

  if ($("scanner-box")) { return; }   // already on the page

  var title = tab.querySelector(".page-title");
  if (title) {
    var btn = document.createElement("button");
    btn.className = "btn-blue big";
    btn.id = "open-scanner-btn";
    btn.textContent = "Scan QR code";
    btn.onclick = openScanner;
    title.appendChild(btn);
    title.insertAdjacentHTML("afterend", SCANNER_HTML);
  } else {
    tab.insertAdjacentHTML("afterbegin", SCANNER_HTML);
  }
}

// ---------- load the QR reading library (jsQR) by itself ----------
// It tries each address in order. The last one is a file you can save in the frontend folder.
var JSQR_URLS = [
  "html5-qrcode.min.js",
  "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js",
  "https://unpkg.com/jsqr@1.4.0/dist/jsQR.js"
];

function loadJsQR(index, done) {
  if (typeof jsQR != "undefined") { done(true); return; }
  if (index >= JSQR_URLS.length) { done(false); return; }

  var script = document.createElement("script");
  script.src = JSQR_URLS[index];
  script.onload = function () {
    if (typeof jsQR != "undefined") { done(true); } else { loadJsQR(index + 1, done); }
  };
  script.onerror = function () { loadJsQR(index + 1, done); };
  document.head.appendChild(script);
}

// ---------- open the scanner ----------
function openScanner() {
  if (typeof jsQR == "undefined") {
    showScanResult("", "Loading the scanner...");
    loadJsQR(0, function (ok) {
      if (ok) {
        openScanner();
      } else {
        alert("The QR scanner library could not be loaded.\n\nOpen https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js in a new tab, save it as jsQR.min.js inside your frontend folder, then refresh this page.");
      }
    });
    return;
  }
  if (events.length == 0) { alert("Please add an event first."); return; }

  // fill the event dropdown
  var html = "";
  for (var i = 0; i < events.length; i++) {
    html += '<option value="' + events[i].id + '">' + esc(events[i].name) + ' (' + formatDate(events[i].date) + ')</option>';
  }
  $("scan-event").innerHTML = html;

  // start with the event selected in the registrations list
  var ev = findEvent($("reg-event").value) || currentEvent();
  if (ev) { $("scan-event").value = ev.id; }

  scannerOpen = true;
  lastScan = "";
  $("scanner-box").classList.remove("hidden");
  startCamera();
}

// ---------- camera ----------
function startCamera() {
  showScanResult("", "Starting camera...");

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showScanResult("error", "Camera not supported. Open the dashboard using localhost (127.0.0.1) or https.");
    return;
  }

  navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
    .then(function (stream) {
      // the scanner was closed while waiting for permission
      if (!scannerOpen) {
        stopStream(stream);
        return;
      }
      scanStream = stream;
      var video = $("scan-video");
      video.srcObject = stream;
      video.play();
      scanning = true;
      showScanResult("", "Point the camera at the student's QR code.");
      requestAnimationFrame(scanFrame);
    })
    .catch(function () {
      showScanResult("error", "Could not open the camera. Please allow camera access and try again.");
    });
}

function stopStream(stream) {
  var tracks = stream.getTracks();
  for (var i = 0; i < tracks.length; i++) { tracks[i].stop(); }
}

// ---------- close the scanner ----------
function closeScanner() {
  scannerOpen = false;
  scanning = false;
  if (scanStream) {
    stopStream(scanStream);
    scanStream = null;
  }
  var video = $("scan-video");
  if (video) { video.srcObject = null; }
  var box = $("scanner-box");
  if (box) { box.classList.add("hidden"); }
}

// ---------- read the camera pictures ----------
function scanFrame() {
  if (!scanning) { return; }

  var video = $("scan-video");
  if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
    var canvas = $("scan-canvas");
    var scale = Math.min(1, 640 / video.videoWidth);   // smaller picture = faster
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);

    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    var picture = ctx.getImageData(0, 0, canvas.width, canvas.height);

    var code = jsQR(picture.data, picture.width, picture.height);
    if (code && code.data) { handleScan(code.data); }
  }
  requestAnimationFrame(scanFrame);
}

// ---------- what to do with the scanned QR ----------
// The student's QR looks like:  202312345 | name@cvsu.edu.ph | Event name
function handleScan(text) {
  var now = Date.now();
  if (text == lastScan && now - lastScanTime < 3000) { return; }   // same QR just scanned
  lastScan = text;
  lastScanTime = now;

  var id = $("scan-event").value;
  var ev = findEvent(id);
  var no = text.split("|")[0].trim();       // the student number is the first part
  var student = findStudent(no);

  if (!student) {
    showScanResult("error", "Student number " + no + " is not in the Students list.");
    return;
  }

  var item = findReg(id, no);
  if (!item) {
    showScanResult("error", fullName(student) + " is not registered for " + ev.name + ".");
    return;
  }

  if (item.status == "Present") {
    showScanResult("warn", fullName(student) + " is already marked present (" + item.time + ").");
    return;
  }

  // everything is ok: mark present
  item.status = "Present";
  item.time = nowTime();
  save();
  renderAll();
  showScanResult("ok", "✔ " + fullName(student) + " is now marked present.");
}

// ---------- message under the camera ----------
function showScanResult(type, message) {
  var box = $("scan-message");
  box.className = "scan-message" + (type ? " " + type : "");
  box.textContent = message;
}

// ---------- turn the camera off when leaving the Registrations tab ----------
var oldShowTab = showTab;
showTab = function (name) {
  if (name != "registrations") { closeScanner(); }
  oldShowTab(name);
};

// ===== START =====
addScannerToPage();
loadJsQR(0, function () {});   // load the QR library in the background

// draw the whole dashboard again (the main script ran before the update files loaded)
try { renderAll(); } catch (err) { console.error(err); }