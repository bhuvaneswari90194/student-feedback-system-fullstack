import { useParams } from "react-router-dom";

const CourseDetails = () => {
  const { courseName } = useParams();

  return (
    <div>
      <h2>{courseName}</h2>

      <button>Submit Assignment</button>
      <button>Give Feedback</button>
      <button>Check Marks</button>
      <button>View Graph</button>
    </div>
  );
};

export default CourseDetails;