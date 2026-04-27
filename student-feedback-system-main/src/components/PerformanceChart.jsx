import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

const PerformanceChart = ({ subjectData }) => {
  const data = {
    labels: subjectData.labels, // exams/assignments
    datasets: [
      {
        label: "Marks",
        data: subjectData.marks,
        borderColor: "blue",
        fill: false,
      },
    ],
  };

  return <Line data={data} />;
};

export default PerformanceChart;