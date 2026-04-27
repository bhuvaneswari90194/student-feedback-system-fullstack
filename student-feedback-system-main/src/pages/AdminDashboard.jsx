import Sidebar from "../components/Sidebar";
import { useState, useEffect } from "react";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("courses");
  const [courseName, setCourseName] = useState("");
  const [instructor, setInstructor] = useState("");
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  useEffect(() => {
    loadData();

    // auto refresh feedback
    const interval = setInterval(() => {
      fetch("http://localhost:5000/api/feedback")
        .then((res) => res.json())
        .then((data) => setFeedbackList(data))
        .catch((err) => console.error(err));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // ================= LOAD DATA =================
  const loadData = () => {
    setCourses(JSON.parse(localStorage.getItem("courses")) || []);
    setSubmissions(JSON.parse(localStorage.getItem("submissions")) || []);

    fetch("http://localhost:5000/api/feedback")
      .then((res) => res.json())
      .then((data) => setFeedbackList(data))
      .catch((err) => console.error(err));
  };

  // ================= ADD COURSE =================
  const addCourse = () => {
    if (!courseName || !instructor) {
      alert("Enter all fields");
      return;
    }

    const newCourse = {
      id: Date.now(),
      courseName,
      instructor,
      assignments: [],
    };

    const existing =
      JSON.parse(localStorage.getItem("courses")) || [];

    const updated = [...existing, newCourse];

    localStorage.setItem("courses", JSON.stringify(updated));
    setCourses(updated);

    alert("Course Added ✅");

    setCourseName("");
    setInstructor("");
  };

  // ================= DELETE COURSE =================
  const deleteCourse = (courseId) => {
    const updated = courses.filter((c) => c.id !== courseId);
    localStorage.setItem("courses", JSON.stringify(updated));
    setCourses(updated);
  };

  // ================= UPLOAD ASSIGNMENT =================
  const uploadAssignment = () => {
    if (!selectedCourse || !assignmentFile) {
      alert("Select course and file");
      return;
    }

    const updated = courses.map((course) => {
      if (course.id === Number(selectedCourse)) {
        return {
          ...course,
          assignments: [
            ...(course.assignments || []),
            {
              id: Date.now(),
              fileName: assignmentFile.name,
            },
          ],
        };
      }
      return course;
    });

    localStorage.setItem("courses", JSON.stringify(updated));
    setCourses(updated);
    setAssignmentFile(null);

    alert("Assignment Uploaded ✅");
  };

  // ================= DELETE ASSIGNMENT =================
  const deleteAssignment = (courseId, assignmentId) => {
    const updatedCourses = courses.map((course) => {
      if (course.id === courseId) {
        return {
          ...course,
          assignments: course.assignments.filter(
            (a) => a.id !== assignmentId
          ),
        };
      }
      return course;
    });

    localStorage.setItem("courses", JSON.stringify(updatedCourses));
    setCourses(updatedCourses);
  };

  // ================= ASSIGN MARKS =================
  const assignMarks = (index, marks) => {
    const updated = [...submissions];
    updated[index].marks = Number(marks);

    localStorage.setItem("submissions", JSON.stringify(updated));
    setSubmissions(updated);
  };

  // ================= GET COURSE NAME =================
  const getCourseName = (courseId) => {
    const course = courses.find((c) => c.id === courseId);
    return course ? course.courseName : "Unknown";
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1 p-10">
        <h2 className="text-2xl font-bold mb-6">
          Admin Dashboard
        </h2>

        {/* TABS */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("courses")}
            className="bg-indigo-600 text-white px-4 py-2 rounded"
          >
            Courses
          </button>

          <button
            onClick={() => setActiveTab("assignments")}
            className="bg-purple-600 text-white px-4 py-2 rounded"
          >
            Assignments
          </button>

          <button
            onClick={() => setActiveTab("submissions")}
            className="bg-pink-600 text-white px-4 py-2 rounded"
          >
            Submissions
          </button>

          <button
            onClick={() => setActiveTab("feedback")}
            className="bg-cyan-600 text-white px-4 py-2 rounded"
          >
            Feedback
          </button>
        </div>

        {/* ================= COURSES ================= */}
        {activeTab === "courses" && (
          <div>
            <input
              placeholder="Course Name"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="border p-2 mr-2"
            />
            <input
              placeholder="Instructor"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              className="border p-2 mr-2"
            />
            <button
              onClick={addCourse}
              className="bg-green-600 text-white px-3 py-2 rounded"
            >
              Add Course
            </button>

            {courses.map((course) => (
              <div key={course.id} className="bg-white p-4 mt-4 rounded shadow">
                <h3>{course.courseName}</h3>
                <p>{course.instructor}</p>

                <button
                  onClick={() => deleteCourse(course.id)}
                  className="bg-red-500 text-white px-2 py-1 mt-2 rounded"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================= ASSIGNMENTS ================= */}
        {activeTab === "assignments" && (
          <div>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="border p-2 mr-2"
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName}
                </option>
              ))}
            </select>

            <input
              type="file"
              onChange={(e) => setAssignmentFile(e.target.files[0])}
            />

            <button
              onClick={uploadAssignment}
              className="bg-green-600 text-white px-3 py-2 ml-2 rounded"
            >
              Upload
            </button>

            {courses.map((course) => (
              <div key={course.id} className="mt-4">
                <h3 className="font-bold">{course.courseName}</h3>

                {course.assignments?.map((a) => (
                  <div key={a.id}>
                    📄 {a.fileName}
                    <button
                      onClick={() =>
                        deleteAssignment(course.id, a.id)
                      }
                      className="ml-2 text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* ================= SUBMISSIONS ================= */}
        {activeTab === "submissions" && (
          <div>
            {submissions.map((s, index) => (
              <div key={index} className="bg-white p-4 mb-3 rounded shadow">
                <p>Student: {s.studentId}</p>
                <p>Course: {getCourseName(s.courseId)}</p>

                <input
                  type="number"
                  placeholder="Marks"
                  onChange={(e) =>
                    assignMarks(index, e.target.value)
                  }
                  className="border p-1 mt-2"
                />
              </div>
            ))}
          </div>
        )}

        {/* ================= FEEDBACK ================= */}
        {activeTab === "feedback" &&
          courses.map((course) => (
            <div key={course.id} className="bg-white p-6 mb-4 rounded shadow">
              <h3 className="font-bold">{course.courseName}</h3>

              {feedbackList
                .filter(
                  (f) => String(f.subject) === String(course.id)
                )
                .map((f, index) => (
                  <div key={index} className="mt-2 border-b pb-2">
                    <p>⭐ Rating: {f.rating}</p>
                    <p>💬 Comment: {f.comments}</p>
                  </div>
                ))}

              {feedbackList.filter(
                (f) => String(f.subject) === String(course.id)
              ).length === 0 && (
                <p className="text-gray-500 mt-2">
                  No feedback yet
                </p>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}