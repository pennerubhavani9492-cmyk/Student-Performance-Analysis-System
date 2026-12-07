let students = [];
let sortHighToLow = true;

async function loadStudents() {
    try {
        const response = await fetch("http://127.0.0.1:5000/students");

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        students = await response.json();
        displayStudents(students);

    } catch (error) {
        alert("Backend connection failed. Check whether Flask is running.");
    }
}

function displayStudents(data) {
    const table = document.getElementById("studentTable");
    table.innerHTML = "";

    data.forEach(function(student) {
        const result = Number(student.marks) >= 40 ? "Pass" : "Fail";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.roll}</td>
            <td>${student.marks}</td>
            <td>${student.attendance}%</td>
            <td>${result}</td>
            <td>
                <button onclick="editStudent(${student.id})">Edit</button>
                <button onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);
    });
}

async function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const name = prompt("Enter student name:", student.name);
    if (name === null) return;

    const roll = prompt("Enter roll number:", student.roll);
    if (roll === null) return;

    const marks = Number(prompt("Enter marks:", student.marks));
    const attendance = Number(prompt("Enter attendance:", student.attendance));

    if (!name.trim() || !roll.trim() ||
        !Number.isFinite(marks) || marks < 0 || marks > 100 ||
        !Number.isFinite(attendance) || attendance < 0 || attendance > 100) {
        alert("Please enter valid details. Marks and attendance must be 0–100.");
        return;
    }

    try {
        const response = await fetch(`http://127.0.0.1:5000/students/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name.trim(), roll: roll.trim(), marks, attendance })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Update failed");
            return;
        }

        alert("Student updated successfully!");
        loadStudents();

    } catch (error) {
        alert("Backend connection failed.");
    }
}

async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
        const response = await fetch(`http://127.0.0.1:5000/students/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Delete failed");
            return;
        }

        alert("Student deleted successfully!");
        loadStudents();

    } catch (error) {
        alert("Backend connection failed.");
    }
}

document.getElementById("searchInput").addEventListener("input", function() {
    const query = this.value.toLowerCase();

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(query) ||
        student.roll.toLowerCase().includes(query)
    );

    displayStudents(filtered);
});

document.getElementById("sortBtn").addEventListener("click", function() {
    const sorted = [...students].sort((a, b) =>
        sortHighToLow
            ? Number(b.marks) - Number(a.marks)
            : Number(a.marks) - Number(b.marks)
    );

    sortHighToLow = !sortHighToLow;
    displayStudents(sorted);
});

document.getElementById("downloadBtn").addEventListener("click", function() {
    let csv = "Name,Roll Number,Marks,Attendance,Result\n";

    students.forEach(student => {
        const result = Number(student.marks) >= 40 ? "Pass" : "Fail";
        const name = `"${String(student.name).replace(/"/g, '""')}"`;

        csv += `${name},${student.roll},${student.marks},${student.attendance},${result}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student_records.csv";
    link.click();

    URL.revokeObjectURL(url);
});

loadStudents();