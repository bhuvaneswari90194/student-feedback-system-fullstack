import Sidebar from "../components/Sidebar";
import { useState, useEffect } from "react";
import RatingStars from "../components/RatingStars";

// 📊 CHART IMPORTS
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

export default function StudentDashboard() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("currentUser"))
  );

  const [activeTab, setActiveTab] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // ⭐ NEW STATE FOR GRAPH TOGGLE
  const [showGraph, setShowGraph] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedCourses =
      JSON.parse(localStorage.getItem("courses")) || [];

    const enrolledCourses = storedCourses.filter((course) =>
      user?.enrolledCourses?.includes(course.id)
    );

    setCourses(enrolledCourses);

    setSubmissions(
      JSON.parse(localStorage.getItem("submissions")) || []
    );
  };

  const allCourses =
    JSON.parse(localStorage.getItem("courses")) || [];

  // ================= ENROLL =================
  const handleEnroll = (courseId) => {
    let users =
      JSON.parse(localStorage.getItem("users")) || [];

    const updatedUsers = users.map((u) => {
      if (u.id === user.id) {
        return {
          ...u,
          enrolledCourses: [
            ...(u.enrolledCourses || []),
            courseId,
          ],
        };
      }
      return u;
    });

    localStorage.setItem("users", JSON.stringify(updatedUsers));

    const updatedUser = updatedUsers.find(
      (u) => u.id === user.id
    );

    localStorage.setItem(
      "currentUser",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);

    alert("Enrollment Successful ✅");
  };

  // ================= UPLOAD =================
  const uploadAnswer = (assignmentId, courseId, file) => {
    if (!file) return;

    const newSubmission = {
      assignmentId,
      courseId,
      studentId: user.id,
      fileName: file.name,
      marks: null,
    };

    const updatedSubmissions = [
      ...submissions,
      newSubmission,
    ];

    localStorage.setItem(
      "submissions",
      JSON.stringify(updatedSubmissions)
    );

    setSubmissions(updatedSubmissions);
    alert("Assignment Submitted!");
  };

  // ================= DELETE =================
  const deleteAnswer = (assignmentId) => {
    const updated = submissions.filter(
      (s) =>
        !(
          s.assignmentId === assignmentId &&
          s.studentId === user.id
        )
    );

    localStorage.setItem(
      "submissions",
      JSON.stringify(updated)
    );

    setSubmissions(updated);
    alert("Submission Deleted!");
  };

  // ================= FEEDBACK =================
  const submitFeedback = (courseId, rating, comment) => {
  fetch("http://localhost:5000/api/feedback/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      studentName: user.username,
      subject: courseId,
      rating: Number(rating),
      comments: comment || "",
    }),
  })
    .then(async (res) => {
      const data = await res.json();
      console.log("SERVER RESPONSE:", data);

      if (!res.ok) throw new Error(data.error || "Failed");

      alert("Feedback Submitted ✅");
    })
    .catch((err) => {
      console.error("ERROR:", err);
      alert("❌ Error submitting feedback");
    });
};
  // 📊 GRAPH DATA FUNCTION
  const getGraphData = (courseId) => {
    const mySubs = submissions.filter(
      (s) => s.courseId === courseId && s.studentId === user.id
    );

    return {
      labels: mySubs.map((_, i) => `A${i + 1}`),
      datasets: [
        {
          label: "Marks Progress",
          data: mySubs.map((s) => s.marks || 0),
          borderColor: "blue",
          tension: 0.3,
        },
      ],
    };
  };

  const tabStyle = (tab) =>
    `px-5 py-2 rounded-full transition-all duration-300 ${
      activeTab === tab
        ? "bg-indigo-600 text-white shadow-lg"
        : "bg-white text-gray-700 hover:bg-gray-200"
    }`;

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1 p-10">
        {/* HEADER */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-2xl shadow-lg mb-8">
          <h2 className="text-3xl font-bold">
            Welcome, {user?.username}
          </h2>
        </div>

        {/* TABS */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("courses")}
            className={tabStyle("courses")}
          >
            Courses
          </button>

          <button
            onClick={() => setActiveTab("assignments")}
            className={tabStyle("assignments")}
          >
            Assignments
          </button>

          <button
            onClick={() => setActiveTab("feedback")}
            className={tabStyle("feedback")}
          >
            Feedback
          </button>
        </div>

        {/* ================= COURSES ================= */}
        {activeTab === "courses" &&
          allCourses.map((course) => {
            const enrolled =
              user?.enrolledCourses?.includes(course.id);

            return (
              <div
                key={course.id}
                className="bg-white p-6 mb-6 rounded-2xl shadow-md"
              >
                <h3 className="text-xl font-semibold">
                  {course.courseName}
                </h3>

                {!enrolled && (
                  <button
                    onClick={() =>
                      handleEnroll(course.id)
                    }
                    className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg"
                  >
                    Enroll
                  </button>
                )}

                {enrolled && (
                  <span className="mt-4 inline-block text-green-600">
                    Enrolled ✅
                  </span>
                )}
              </div>
            );
          })}

        {/* ================= ASSIGNMENTS ================= */}
        {activeTab === "assignments" &&
          courses.map((course) => (
            <div
              key={course.id}
              className="bg-white p-6 mb-6 rounded-2xl shadow-md"
            >
              <h3 className="text-xl font-semibold mb-4">
                {course.courseName}
              </h3>

              {course.assignments?.map((assignment) => {
                const mySubmission = submissions.find(
                  (s) =>
                    s.assignmentId === assignment.id &&
                    s.studentId === user.id
                );

                return (
                  <div key={assignment.id} className="mt-4">
                    <p>{assignment.fileName}</p>

                    {!mySubmission && (
                      <input
                        type="file"
                        onChange={(e) =>
                          uploadAnswer(
                            assignment.id,
                            course.id,
                            e.target.files[0]
                          )
                        }
                      />
                    )}

                    {mySubmission && (
                      <div>
                        <p>
                          Submitted: {mySubmission.fileName}
                        </p>
                        <p>
                          Marks:{" "}
                          {mySubmission.marks ??
                            "Not Evaluated"}
                        </p>

                        <button
                          onClick={() =>
                            deleteAnswer(assignment.id)
                          }
                          className="bg-red-500 text-white px-3 py-1 rounded mt-2"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* 📊 GRAPH BUTTON */}
              <button
                onClick={() => setShowGraph(course.id)}
                className="bg-indigo-500 text-white px-3 py-1 rounded mt-4"
              >
                View Graph
              </button>

              {/* 📊 GRAPH */}
              {showGraph === course.id && (
                <div className="mt-4">
                  <Line data={getGraphData(course.id)} />
                </div>
              )}
            </div>
          ))}

        {/* ================= FEEDBACK ================= */}
        {activeTab === "feedback" &&
          courses.map((course) => (
            <div
              key={course.id}
              className="bg-white p-6 mb-6 rounded-2xl shadow-md"
            >
              <h3 className="text-xl font-semibold">
                {course.courseName}
              </h3>

              <RatingStars
                onSubmit={(rating, comment) =>
                  submitFeedback(
                    course.id,
                    rating,
                    comment
                  )
                }
              />
            </div>
          ))}
      </div>
    </div>
  );
}