document.getElementById("studentForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("studentName").value.trim(),
        roll: document.getElementById("rollNumber").value.trim(),
        marks: Number(document.getElementById("marks").value),
        attendance: Number(document.getElementById("attendance").value)
    };

    if (!student.name || !student.roll) {
        alert("Please fill all fields");
        return;
    }

    if (student.marks < 0 || student.marks > 100 ||
        student.attendance < 0 || student.attendance > 100) {
        alert("Marks and attendance must be between 0 and 100");
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:5000/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Registration failed");
            return;
        }

        document.getElementById("message").innerText =
            "Student Registered Successfully! Welcome " + student.name;

        document.getElementById("studentForm").reset();

    } catch (error) {
        alert("Backend connection failed. Please check if Flask is running.");
    }
});