
async function loadReports() {
    try {
        const response = await fetch("http://127.0.0.1:5000/students");

        if (!response.ok) {
            throw new Error("Backend error");
        }

        const students = await response.json();

        let pass = 0;
        let fail = 0;

        students.forEach(student => {
            if (Number(student.marks) >= 40) {
                pass++;
            } else {
                fail++;
            }
        });

        document.getElementById("reportSummary").innerHTML =
            `Total Students: ${students.length}<br>
             Passed: ${pass}<br>
             Failed: ${fail}`;

        document.getElementById("reportList").innerHTML =
            students.map(student => `
                <div class="card">
                    <h3>${student.name}</h3>
                    <p>Roll Number: ${student.roll}</p>
                    <p>Marks: ${student.marks}/100</p>
                    <p>Attendance: ${student.attendance}%</p>
                    <strong>${Number(student.marks) >= 40 ? "PASS" : "FAIL"}</strong>
                </div>
            `).join("");

    } catch (error) {
        document.getElementById("reportSummary").innerText =
            "Backend connection failed. Please start Flask.";
    }
}

loadReports();
