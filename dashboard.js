
let students = [];
let marksChartInstance = null;

async function loadDashboard() {
    try {
        const response = await fetch("http://127.0.0.1:5000/students");
        if (!response.ok) throw new Error("Backend error");

        students = await response.json();

        const total = students.length;
        const avgMarks = total
            ? students.reduce((sum, s) => sum + Number(s.marks), 0) / total : 0;
        const avgAttendance = total
            ? students.reduce((sum, s) => sum + Number(s.attendance), 0) / total : 0;

        document.getElementById("totalStudents").innerText = total;
        document.getElementById("averageMarks").innerText = avgMarks.toFixed(2);
        document.getElementById("averageAttendance").innerText =
            avgAttendance.toFixed(2) + "%";

        if (marksChartInstance) marksChartInstance.destroy();

        marksChartInstance = new Chart(document.getElementById("marksChart"), {
            type: "bar",
            data: {
                labels: students.map(s => s.name),
                datasets: [{
                    label: "Student Marks",
                    data: students.map(s => Number(s.marks))
                }]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true, max: 100 } }
            }
        });

        showInsights();
        showAchievements();
        loadStudentOptions();

    } catch (error) {
        document.getElementById("performanceMessage").innerText =
            "Backend connection failed. Please start Flask.";
        console.error(error);
    }
}

// SMART STUDENT INSIGHTS
function showInsights() {
    const box = document.getElementById("performanceMessage");

    if (!students.length) {
        box.innerText = "No student records available.";
        return;
    }

    box.innerHTML = students.map(s => {
        const marks = Number(s.marks);
        const attendance = Number(s.attendance);

        let message = [];

        if (marks >= 85) message.push("Excellent academic performance 🌟");
        else if (marks >= 60) message.push("Good performance. Keep improving 👍");
        else if (marks >= 40) message.push("Passed. More practice can help 📚");
        else message.push("Academic support recommended 📖");

        if (attendance < 75)
            message.push("Attendance needs improvement ⚠️");

        return `<p><strong>${s.name}:</strong> ${message.join(" | ")}</p>`;
    }).join("");
}

// PROGRESS TRACKER
function loadStudentOptions() {
    const select = document.getElementById("progressStudent");

    select.innerHTML = '<option value="">Select a student</option>';

    students.forEach(s => {
        select.innerHTML +=
            `<option value="${s.id}">${s.name} (${s.roll})</option>`;
    });
}

document.getElementById("compareBtn").addEventListener("click", function() {
    const id = document.getElementById("progressStudent").value;
    const previous = document.getElementById("previousMarks").value;
    const result = document.getElementById("progressResult");

    if (!id || previous === "") {
        result.innerText = "Please select a student and enter previous marks.";
        return;
    }

    const oldMarks = Number(previous);

    if (!Number.isFinite(oldMarks) || oldMarks < 0 || oldMarks > 100) {
        result.innerText = "Previous marks must be between 0 and 100.";
        return;
    }

    const student = students.find(s => String(s.id) === id);
    const difference = Number(student.marks) - oldMarks;

    if (difference > 0)
        result.innerText = `${student.name} improved by ${difference} marks! 🎉`;
    else if (difference < 0)
        result.innerText = `${student.name}'s marks decreased by ${Math.abs(difference)}. More practice may help.`;
    else
        result.innerText = `${student.name}'s marks remained the same.`;
});

// ACHIEVEMENT BADGES
function showAchievements() {
    const box = document.getElementById("achievementList");

    if (!students.length) {
        box.innerText = "No achievements available yet.";
        return;
    }

    box.innerHTML = students.map(s => {
        const marks = Number(s.marks);
        const attendance = Number(s.attendance);
        let badges = [];

        if (marks >= 85) badges.push("🌟 Star Performer");
        if (attendance >= 90) badges.push("🏅 Attendance Champion");
        if (marks >= 60 && attendance >= 75)
            badges.push("📘 Consistent Learner");

        return `<p><strong>${s.name}:</strong> ${
            badges.length ? badges.join(" | ") : "Keep learning! 🌱"
        }</p>`;
    }).join("");
}

loadDashboard();
