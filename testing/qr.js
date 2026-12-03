const eventSelect = document.getElementById('event-select')
const html5QrcodeScanner = new Html5QrcodeScanner(
	"reader", {fps: 10, qrbox: 500}
);

async function getEvents(e) {
	const response = await fetch("/api/events/get-upcoming-event-names");
	const result = await response.json();
	if (!result.events) {
		alert("getting event names unsuccessful")
	}

	for (const e of result.events) {
		const option = new Option(e, e);
		eventSelect.add(option);
	}
}

async function onScanSuccess(decodedText, decodedResult) {
	const response = await fetch("/api/qr/scan", {
		method: "POST",
		headers: {"Content-Type": "application/json"},
		body: JSON.stringify({eventName: eventSelect.value, qrCodeText: decodedText})
	});

	const result = await response.json();
	if (!response.ok) {
		if (result.message) alert(result.message);
		else alert("server error");
	} else {
		alert("success")
	}
}

html5QrcodeScanner.render(onScanSuccess)
getEvents();