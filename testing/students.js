const studentTable = document.getElementById("studentTable");

async function loadStudents() {
	studentTable.replaceChildren();
    try {
        const response = await fetch("/api/students/get-all");

		
        const jsonResult = await response.json();

        if (!response.ok) throw new Error("Failed to fetch students. " + jsonResult.message);
		
		jsonResult.forEach(student => {
			const row = studentTable.insertRow();
			console.log(student)

			row.insertCell().textContent = student.studentNumber;
			row.insertCell().textContent = student.surname;
			row.insertCell().textContent = student.firstName;
			row.insertCell().textContent = student.middleName;
			row.insertCell().textContent = student.email;
		});
    } catch (err) {
        console.error(err);
		studentTable.insertRow().textContent = err;
    }
}

loadStudents();

document.getElementById("refreshBtn")
    .addEventListener("click", loadStudents);