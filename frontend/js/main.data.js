let events = [];
let students = [];

let attendance = [];      // EventAttendance[] for the event currently selected
let loadToken = 0;        // ignores stale responses if the event changes mid-request

var selectedStudents = {};   // student no. -> true
var shownStudents = [];      // rows currently visible (set by renderStudents)

let overviewData = {
	ev: undefined,
	total: 0,
	present: 0,
	absent: 0,
	registered: 0,
	regCounts: [],
	recentAttendance: []
}

let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();      // 0 = January, so 8 = September
function r(no, status, time) {
	return { no: no, status: status, time: time || "", sent: "" };
}