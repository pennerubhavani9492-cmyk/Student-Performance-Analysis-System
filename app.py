
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DATABASE = "students.db"


# Database connection
def get_connection():
    return sqlite3.connect(DATABASE)


# Create database table
def create_table():
    conn = get_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            roll TEXT UNIQUE NOT NULL,
            marks REAL NOT NULL,
            attendance REAL NOT NULL
        )
    """)

    conn.commit()
    conn.close()


# Home page
@app.route("/")
def home():
    return "Student Performance Backend is Running!"


# Get all students
@app.route("/students", methods=["GET"])
def get_students():
    conn = get_connection()

    rows = conn.execute(
        "SELECT id, name, roll, marks, attendance FROM students"
    ).fetchall()

    conn.close()

    students = []

    for row in rows:
        students.append({
            "id": row[0],
            "name": row[1],
            "roll": row[2],
            "marks": row[3],
            "attendance": row[4]
        })

    return jsonify(students)


# Register a student
@app.route("/students", methods=["POST"])
def add_student():
    data = request.get_json()

    try:
        conn = get_connection()

        conn.execute(
            """
            INSERT INTO students (name, roll, marks, attendance)
            VALUES (?, ?, ?, ?)
            """,
            (
                data["name"],
                data["roll"],
                data["marks"],
                data["attendance"]
            )
        )

        conn.commit()
        conn.close()

        return jsonify({
            "message": "Student registered successfully!"
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "error": "Roll number already exists!"
        }), 409


# Update student details
@app.route("/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json()

    try:
        conn = get_connection()

        cursor = conn.execute(
            """
            UPDATE students
            SET name=?, roll=?, marks=?, attendance=?
            WHERE id=?
            """,
            (
                data["name"],
                data["roll"],
                data["marks"],
                data["attendance"],
                student_id
            )
        )

        conn.commit()
        updated = cursor.rowcount
        conn.close()

        if updated == 0:
            return jsonify({"error": "Student not found"}), 404

        return jsonify({
            "message": "Student updated successfully!"
        })

    except sqlite3.IntegrityError:
        return jsonify({
            "error": "Roll number already exists!"
        }), 409


# Delete student
@app.route("/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_connection()

    cursor = conn.execute(
        "DELETE FROM students WHERE id=?",
        (student_id,)
    )

    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    if deleted == 0:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "message": "Student deleted successfully!"
    })


# Run Flask application
if __name__ == "__main__":
    create_table()
    app.run(debug=True, port=5000)
