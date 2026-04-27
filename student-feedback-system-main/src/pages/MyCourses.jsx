import { useNavigate } from "react-router-dom";

const MyCourses = () => {
  const navigate = useNavigate();

  const courses = ["Math", "Science", "English"];

  return (
    <div>
      <h2>My Courses</h2>
      {courses.map((course) => (
        <div key={course} onClick={() => navigate(`/course/${course}`)}>
          {course}
        </div>
      ))}
    </div>
  );
};

export default MyCourses;