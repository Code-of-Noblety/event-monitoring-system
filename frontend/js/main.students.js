// ================= STUDENTS =================
async function loadStudents() {
	try {
	var data = await apiRequest(studentAPI.list());
	// backend shape -> shape the UI already uses
	students = data.map(function (r) {
		return {
		no: r.studentNumber,
		last: r.surname,
		given: r.firstName,
		middle: r.middleName || "",
		year: Number(r.yearLevel),
		section: Number(r.section) || "",
		email: r.email || ""
		};
	});
	} catch (error) {
	console.error("Fetch failed:", error);
	students = [];
	alert("Could not load students: " + error.message);
	}
  renderStudents();
}

function renderStudents() {
	// if step 2 (the #student-groups box) is missing, stop here instead of breaking the dashboard
	if (!$("student-groups")) { return; }

	var q = $("student-search").value.toLowerCase();
	var year = $("student-year").value;

	// build the section dropdown from the data
	var sections = [];
	for (var i = 0; i < students.length; i++) {
		if (sections.indexOf(students[i].section) == -1) { sections.push(students[i].section); }
	}
	sections.sort();
	var section = $("student-section").value;
	if (sections.indexOf(section) == -1) { section = "all"; }
	var opts = '<option value="all">All sections</option>';
	for (var j = 0; j < sections.length; j++) { opts += '<option>' + esc(sections[j]) + '</option>'; }
	$("student-section").innerHTML = opts;
	$("student-section").value = section;

	// filter
	var shown = [];
	for (var k = 0; k < students.length; k++) {
		var s = students[k];
		var text = (s.no + s.last + s.given + s.middle + s.section).toLowerCase();
		if (text.indexOf(q) == -1) { continue; }
		if (year != "all" && s.year != year) { continue; }
		if (section != "all" && s.section != section) { continue; }
		shown.push(s);
	}

	// sort by year, then section, then last name
	shown.sort(function (a, b) {
		if (a.year != b.year) { return a.year - b.year; }
		if (a.section != b.section) { return a.section - b.section; }
		return a.last.localeCompare(b.last);
	});

  // remember what's visible; unselect anything that was filtered out
	shownStudents = shown;
	var visible = {};
	for (var v = 0; v < shown.length; v++) { visible[shown[v].no] = true; }
	for (var no in selectedStudents) {
		if (!visible[no]) { delete selectedStudents[no]; }
	}

	// count students per year and per section
	var yearCounts = {};
	var sectionCounts = {};
	for (var c = 0; c < shown.length; c++) {
		yearCounts[shown[c].year] = (yearCounts[shown[c].year] || 0) + 1;
		var key = shown[c].year + "|" + shown[c].section;
		sectionCounts[key] = (sectionCounts[key] || 0) + 1;
	}

	// build the page: year heading -> section table
	var html = "";
	var currentYear = null;
	var currentSection = null;
  var tableHead = '<table><thead><tr><th style="width:32px"></th><th>STUDENT NO.</th><th>LAST NAME</th><th>GIVEN NAME</th><th>MIDDLE NAME</th><th>ACTIONS</th></tr></thead><tbody>';
	var tableEnd = '</tbody></table></div></div>';

	for (var m = 0; m < shown.length; m++) {
		var t = shown[m];

		// new year level
		if (t.year !== currentYear) {
		if (currentSection !== null) { html += tableEnd; }
		html += '<h3 class="year-heading">' + yearName(t.year) + ' <small>' + yearCounts[t.year] + ' student/s</small></h3>';
		currentYear = t.year;
		currentSection = null;
		}

		// new section
		if (t.section !== currentSection) {
		if (currentSection !== null) { html += tableEnd; }
		html += '<div class="group"><div class="group-title">' + 'BSCS ' + esc(t.year) + '-' + esc(t.section || "No section") + '<br>' +
			'<small>' + sectionCounts[t.year + "|" + t.section] + ' student/s</small></div><div class="card">' + tableHead;
		currentSection = t.section;
		}

		html += '<tr><td><input type="checkbox" class="student-check" value="' + esc(t.no) + '"' +
		(selectedStudents[t.no] ? ' checked' : '') + ' onchange="toggleStudent(this)"></td>' +
		'<td>' + esc(t.no) + '</td><td>' + esc(t.last) + '</td><td>' + esc(t.given) + '</td><td>' + esc(t.middle) + '</td>' +
		'<td class="actions">' +
		'<button class="btn-small" onclick="openStudentForm(\'' + t.no + '\')">Edit</button>' +
		'<button class="btn-small btn-red" onclick="deleteStudent(\'' + t.no + '\')">Delete</button></td></tr>';
	}
	if (currentSection !== null) { html += tableEnd; }

	$("student-groups").innerHTML = html || '<div class="card"><p style="padding: 24px;">No students found.</p></div>';
	$("student-count").textContent = shown.length + " of " + students.length + " student(s)";
}

function openStudentForm(no) {
  var s = no ? findStudent(no) : { no: "", last: "", given: "", middle: "", email: "", year: 1, section: 1 };
  var html = '<div class="form">' +
    '<label>Student number</label><input id="s-no" value="' + esc(s.no) + '">' +
    '<label>Last name</label><input id="s-last" value="' + esc(s.last) + '">' +
    '<label>Given name</label><input id="s-given" value="' + esc(s.given) + '">' +
    '<label>Middle name</label><input id="s-middle" value="' + esc(s.middle) + '">' +
    '<label>Email</label><input id="s-email" value="' + esc(s.email) + '">' +
    '<label>Year &amp; Section</label>' + courseInputs("s-year", "s-section", esc(s.year), esc(s.section)) +
    '<button id="s-save" class="btn-blue" onclick="saveStudent(\'' + no + '\')">Save student</button></div>';
  openModal(no ? "Edit student" : "Add student", html);
}

async function saveStudent(oldNo) {
	var no = $("s-no").value.trim();
	var last = $("s-last").value.trim();
	var given = $("s-given").value.trim();
	var email = $("s-email").value.trim()

	if (no == "" || last == "" || given == "" || email == "") {
	alert("Student number, last name, given name, and email are required."); return;
	}
	if (no != oldNo && findStudent(no)) {
	alert("That student number already exists."); return;
	}

	var payload = {
	studentNumber: no,
	firstName: given,
	middleName: $("s-middle").value.trim() || null,
	surname: last,
	email: email,
	yearLevel: Number($("s-year").value),
	section: $("s-section").value.trim() || null
	// email: add once the form has an email field
	};

	var btn = $("s-save");
	btn.disabled = true;
	try {
	if (oldNo) {
		await apiRequest(studentAPI.update(oldNo), { method: "PATCH", body: JSON.stringify(payload) });
	} else {
		await apiRequest(studentAPI.create(), { method: "POST", body: JSON.stringify(payload) });
	}
	closeModal();
	await loadStudents();
	} catch (error) {
	alert("Could not save student: " + error.message);
	btn.disabled = false;
	}
}

async function deleteStudent(no) {
	if (!confirm("Delete this student and their registrations?")) { return; }
	try {
	await apiRequest(studentAPI.remove(no), { method: "DELETE" });
	await loadStudents();
	} catch (error) { alert("Could not delete student: " + error.message); }
}

function courseInputs(yearId, sectionId, year, section) {
  return '<div class="course-row">' +
    '<span class="course-prefix">BSCS</span>' +
    '<input id="' + yearId + '" type="number" min="1" max="4" value="' + year + '" placeholder="Y">' +
    '<span class="course-dash">-</span>' +
    '<input id="' + sectionId + '" type="number" min="1" value="' + section + '" placeholder="S">' +
    '</div>';
}

// ---------- Import from Excel ----------
function openImportForm() {
  var html = '<div class="form">' +
    '<p class="import-note">Upload an Excel file (.xlsx or .xls) with these columns: ' +
    '<strong>Student Number, Last Name, Given Name, Middle Name</strong>. ' +
    'Year and Section columns are optional. If they are missing, the year and section below are used.</p>' +
    '<label>Year &amp; Section</label>' + courseInputs("imp-year", "imp-section", "", "") +
    '<label>Excel file</label><input id="imp-file" type="file" accept=".xlsx,.xls,.csv">' +
    '<button id="imp-submit" class="btn-blue" onclick="importStudents()">Import students</button>' +
    '<button class="btn-small" style="margin-top: 12px;" onclick="downloadTemplate()">Download Excel template</button></div>';
  openModal("Import masterlist from Excel", html);
}

// make the column names easy to match (ignores spaces, dots and capital letters)
function cleanHeader(text) {
  return String(text).toLowerCase().replace(/[^a-z]/g, "");
}

// get a value from a row, using any of the possible column names
function getField(row, names) {
  for (var key in row) {
    if (names.indexOf(cleanHeader(key)) != -1) { return String(row[key]).trim(); }
  }
  return "";
}

// possible column names (spaces, dots and capital letters are ignored)
var NO_NAMES = ["studentnumber", "studentno", "studentnum", "idnumber", "idno", "number", "no"];
var LAST_NAMES = ["lastname", "surname", "familyname", "last"];
var GIVEN_NAMES = ["givenname", "firstname", "given", "first", "name"];
var MIDDLE_NAMES = ["middlename", "middleinitial", "middle", "mi"];
var EMAIL_NAMES = ["email"]
var YEAR_NAMES = ["year", "yearlevel"];
var SECTION_NAMES = ["section", "yearsection"];

function hasAny(list, names) {
  for (var i = 0; i < list.length; i++) {
    if (names.indexOf(list[i]) != -1) { return true; }
  }
  return false;
}

function importStudents() {
  var fileInput = $("imp-file");
  var importBtn = $("imp-submit");
  var defaultYear = Number($("imp-year").value);
  var defaultSection = $("imp-section").value.trim();

  if (fileInput.files.length == 0) { alert("Please choose an Excel file first."); return; }
  if (typeof XLSX == "undefined") { alert("The Excel reader did not load. Please check your internet connection."); return; }
  if (!defaultYear || defaultYear < 1 || defaultYear > 4) { alert("Year level must be 1 to 4."); return; }

  var reader = new FileReader();
  reader.onload = async function (e) {
    var table;
    try {
      var book = XLSX.read(e.target.result, { type: "array" });
      var sheet = book.Sheets[book.SheetNames[0]];
      table = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
    } catch (err) {
      alert("Could not read that file. Please use a valid Excel file.");
      return;
    }

    // find the header row
    var headerRow = -1;
    for (var i = 0; i < table.length && i < 25; i++) {
      var cleaned = [];
      for (var c = 0; c < table[i].length; c++) { cleaned.push(cleanHeader(table[i][c])); }
      if (hasAny(cleaned, NO_NAMES) && hasAny(cleaned, LAST_NAMES)) { headerRow = i; break; }
    }

    if (headerRow == -1) {
      var firstRow = table.length ? table[0].join(", ") : "(empty sheet)";
      alert("Could not find the column names.\nThe file needs: Student Number, Last Name, Given Name, Middle Name.\n\nFirst row of your file: " + firstRow);
      return;
    }

    var headers = table[headerRow];
    var payloads = [];

    for (var r = headerRow + 1; r < table.length; r++) {
      var row = {};
      var empty = true;
      for (var col = 0; col < headers.length; col++) {
        row[headers[col]] = table[r][col] === undefined ? "" : table[r][col];
        if (String(row[headers[col]]).trim() != "") { empty = false; }
      }
      if (empty) { continue; }

      var no = String(getField(row, NO_NAMES)).trim();
      var last = String(getField(row, LAST_NAMES)).trim();
      var given = String(getField(row, GIVEN_NAMES)).trim();
      var middle = String(getField(row, MIDDLE_NAMES)).trim();
      var email = String(getField(row, EMAIL_NAMES)).trim();   // define EMAIL_NAMES like your other *_NAMES lists
      var year = parseInt(getField(row, YEAR_NAMES));
      var section = String(getField(row, SECTION_NAMES) || defaultSection).trim();

      if (isNaN(year) || year < 1 || year > 4) { year = defaultYear; }

      payloads.push({
        studentNumber: no,
        firstName: given,
        middleName: middle || null,
        surname: last,
        email: email || null,
        yearLevel: year,
        section: section
      });
    }

    if (importBtn) { importBtn.disabled = true; importBtn.textContent = "Importing..."; }

    try {
      var res = await fetch(studentAPI.batchCreate(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloads)
      });

      var result = await res.json().catch(function () { return {}; });

      if (!res.ok) {
        throw new Error(result.message || result.error || ("Server responded with " + res.status));
      }

      closeModal();
      await loadStudents();   // <-- your existing function that calls studentAPI.list() and fills `students`

      alert("Import finished.\nAdded: " + result.data.added + " student(s)\nSkipped: " + result.data.duplicates +
        " (" + result.data.duplicates + " already in the list)");
    } catch (err) {
      alert("Import failed: " + err.message);
      if (importBtn) { importBtn.disabled = false; importBtn.textContent = "Import students"; }
    }
  };
  reader.readAsArrayBuffer(fileInput.files[0]);
}

// download an empty Excel file the admin can fill in
function downloadTemplate() {
  if (typeof XLSX == "undefined") { alert("The Excel tool did not load. Please check your internet connection."); return; }
  var data = [
    ["Student Number", "Last Name", "Given Name", "Middle Name", "Email", "Year", "Section"],
    ["202510012", "Ramos", "Bea", "Lopez", "bea.ramos@cvsu.edu.ph", 1, 1]
  ];
  var sheet = XLSX.utils.aoa_to_sheet(data);
  var book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Masterlist");
  XLSX.writeFile(book, "masterlist-template.xlsx");
}

async function refreshStudents() {
  const btn = $("student-refresh");
  btn.disabled = true;
  btn.textContent = "⟳ Loading...";

  try {
    await loadStudents();
  } finally {
    btn.disabled = false;
    btn.textContent = "⟳ Refresh";
  }
}

// show the new grouped list right away
if (!$("student-groups")) {
  alert("Students tab: step 2 is not done yet. Replace the old student table with <div id=\"student-groups\"></div>");
} else {
  renderStudents();
}

function updateSelectionUI() {
	var n = Object.keys(selectedStudents).length;
	var all = $("student-select-all");
	all.disabled = shownStudents.length === 0;
	all.checked = shownStudents.length > 0 && n === shownStudents.length;
	all.indeterminate = n > 0 && n < shownStudents.length;

	var btn = $("student-delete-selected");
	btn.disabled = n === 0;
	btn.textContent = "Delete selected (" + n + ")";
}

function toggleStudent(box) {
	if (box.checked) { selectedStudents[box.value] = true; }
	else { delete selectedStudents[box.value]; }
	updateSelectionUI();
}

// select all only affects the rows currently shown
function toggleSelectAll(checked) {
	for (var i = 0; i < shownStudents.length; i++) {
		if (checked) { selectedStudents[shownStudents[i].no] = true; }
		else { delete selectedStudents[shownStudents[i].no]; }
	}
	var boxes = document.querySelectorAll(".student-check");
	for (var j = 0; j < boxes.length; j++) { boxes[j].checked = checked; }
	updateSelectionUI();
}

async function deleteSelectedStudents() {
	var ids = Object.keys(selectedStudents);
	if (ids.length === 0) { return; }
	if (!confirm("Delete " + ids.length + " selected student(s)? This cannot be undone.")) { return; }

	var btn = $("student-delete-selected");
	btn.disabled = true;   // prevent double clicks while the request runs
	btn.textContent = "Deleting...";

	try {
		await apiRequest(studentAPI.batchRemove(), {
			method: "DELETE",
			body: JSON.stringify({ ids: ids })
		});
		students = students.filter(function (s) { return !selectedStudents[s.no]; });
		selectedStudents = {};
		renderStudents();
	} catch (err) {
		alert("Could not delete students: " + err.message);
	} finally {
		updateSelectionUI();   // always reset the button + select-all state
	}
}

// wire up once (e.g. where you set up your other listeners)
$("student-select-all").addEventListener("change", function () { toggleSelectAll(this.checked); });
$("student-delete-selected").addEventListener("click", deleteSelectedStudents);
