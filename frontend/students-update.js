// =====================================================
// STUDENTS TAB UPDATE
// 1. Students are grouped by year level, then by section
//    (each section has its own table)
// 2. Import a section's masterlist from an Excel file
// This file must be loaded AFTER the main script in the dashboard.
// =====================================================

// ---------- Show students: one table for each section ----------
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
    if (a.section != b.section) { return a.section.localeCompare(b.section); }
    return a.last.localeCompare(b.last);
  });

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
  var tableHead = '<table><thead><tr><th>STUDENT NO.</th><th>LAST NAME</th><th>GIVEN NAME</th><th>MIDDLE NAME</th><th>ACTIONS</th></tr></thead><tbody>';
  var tableEnd = '</tbody></table></div></div>';

  for (var m = 0; m < shown.length; m++) {
    var t = shown[m];

    // new year level
    if (t.year !== currentYear) {
      if (currentSection !== null) { html += tableEnd; }
      html += '<h3 class="year-heading">' + yearName(t.year) + ' <small>' + yearCounts[t.year] + ' students</small></h3>';
      currentYear = t.year;
      currentSection = null;
    }

    // new section
    if (t.section !== currentSection) {
      if (currentSection !== null) { html += tableEnd; }
      html += '<div class="group"><div class="group-title">' + esc(t.section || "No section") +
        '<small>' + sectionCounts[t.year + "|" + t.section] + ' students</small></div><div class="card">' + tableHead;
      currentSection = t.section;
    }

    html += '<tr><td>' + esc(t.no) + '</td><td><strong>' + esc(t.last) + '</strong></td><td>' + esc(t.given) + '</td><td>' + esc(t.middle) + '</td>' +
      '<td class="actions">' +
      '<button class="btn-small" onclick="openStudentForm(\'' + t.no + '\')">Edit</button>' +
      '<button class="btn-small btn-red" onclick="deleteStudent(\'' + t.no + '\')">Delete</button></td></tr>';
  }
  if (currentSection !== null) { html += tableEnd; }

  $("student-groups").innerHTML = html || '<div class="card"><p style="padding: 24px;">No students found.</p></div>';
  $("student-count").textContent = shown.length + " of " + students.length + " students";
}

// ---------- Import from Excel ----------
function openImportForm() {
  var years = "";
  for (var y = 1; y <= 4; y++) {
    years += '<option value="' + y + '">' + yearName(y) + '</option>';
  }
  var html = '<div class="form">' +
    '<p class="import-note">Upload an Excel file (.xlsx or .xls) with these columns: ' +
    '<strong>Student Number, Last Name, Given Name, Middle Name</strong>. ' +
    'Year and Section columns are optional. If they are missing, the year and section below are used.</p>' +
    '<label>Year level</label><select id="imp-year">' + years + '</select>' +
    '<label>Section</label><input id="imp-section" placeholder="e.g. BSCS 1-1">' +
    '<label>Excel file</label><input id="imp-file" type="file" accept=".xlsx,.xls,.csv">' +
    '<button class="btn-blue" onclick="importStudents()">Import students</button>' +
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
  var defaultYear = Number($("imp-year").value);
  var defaultSection = $("imp-section").value.trim();

  if (fileInput.files.length == 0) { alert("Please choose an Excel file first."); return; }
  if (typeof XLSX == "undefined") { alert("The Excel reader did not load. Please check your internet connection."); return; }

  var reader = new FileReader();
  reader.onload = function (e) {
    var table;
    try {
      var book = XLSX.read(e.target.result, { type: "array" });
      var sheet = book.Sheets[book.SheetNames[0]];
      table = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });   // list of rows
    } catch (err) {
      alert("Could not read that file. Please use a valid Excel file.");
      return;
    }

    // find the row that has the column names (it may not be the first row)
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
    var added = 0;
    var missing = 0;
    var duplicates = 0;

    for (var r = headerRow + 1; r < table.length; r++) {
      // turn the row into {columnName: value}
      var row = {};
      var empty = true;
      for (var col = 0; col < headers.length; col++) {
        row[headers[col]] = table[r][col] === undefined ? "" : table[r][col];
        if (String(row[headers[col]]).trim() != "") { empty = false; }
      }
      if (empty) { continue; }   // ignore blank rows

      var no = getField(row, NO_NAMES);
      var last = getField(row, LAST_NAMES);
      var given = getField(row, GIVEN_NAMES);
      var middle = getField(row, MIDDLE_NAMES);
      var year = parseInt(getField(row, YEAR_NAMES));
      var section = getField(row, SECTION_NAMES) || defaultSection;

      if (isNaN(year) || year < 1 || year > 4) { year = defaultYear; }

      if (no == "" || last == "" || given == "" || section == "") { missing++; continue; }
      if (findStudent(no)) { duplicates++; continue; }

      students.push({ no: no, last: last, given: given, middle: middle, year: year, section: section });
      added++;
    }

    save();
    closeModal();
    renderAll();
    alert("Import finished.\nAdded: " + added + " student(s)\nSkipped: " + (missing + duplicates) +
      " (" + missing + " missing info, " + duplicates + " already in the list)");
  };
  reader.readAsArrayBuffer(fileInput.files[0]);
}

// download an empty Excel file the admin can fill in
function downloadTemplate() {
  if (typeof XLSX == "undefined") { alert("The Excel tool did not load. Please check your internet connection."); return; }
  var data = [
    ["Student Number", "Last Name", "Given Name", "Middle Name", "Year", "Section"],
    ["202510012", "Ramos", "Bea", "Lopez", 1, "BSCS 1-1"]
  ];
  var sheet = XLSX.utils.aoa_to_sheet(data);
  var book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Masterlist");
  XLSX.writeFile(book, "masterlist-template.xlsx");
}

// show the new grouped list right away
if (!$("student-groups")) {
  alert("Students tab: step 2 is not done yet. Replace the old student table with <div id=\"student-groups\"></div>");
} else {
  renderStudents();
}
