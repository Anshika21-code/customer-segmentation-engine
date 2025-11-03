// ✅ Dashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Tooltip, Cell, Legend } from "recharts";

{segments && segments.length > 0 && (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
      <PieChart width={400} height={300}>
        <Pie
          data={Object.values(
            segments.reduce((acc, { Segment }) => {
              acc[Segment] = acc[Segment] || { name: Segment, value: 0 };
              acc[Segment].value += 1;
              return acc;
            }, {})
          )}
          dataKey="value"
          nameKey="name"
          outerRadius={120}
          label
        >
          <Cell fill="#0088FE" />
          <Cell fill="#00C49F" />
          <Cell fill="#FFBB28" />
          <Cell fill="#FF8042" />
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </div>
  )}
  

const Dashboard = () => {
  const [segments, setSegments] = useState([]);

  // ✅ Fetch data from Node backend (which talks to Flask)
  async function fetchSegments() {
    try {
      // Hit Node backend, NOT Flask directly
      const res = await axios.get("http://localhost:5000/api/segments");
      setSegments(res.data);
    } catch (err) {
      console.error("❌ Error fetching segments:", err.message);
    }
  }

  useEffect(() => {
    fetchSegments();
  }, []);

  // Sample chart data
  const pieData = [
    { name: "Segment-0", value: segments.filter(s => s.Segment === "Segment-0").length },
    { name: "Segment-1", value: segments.filter(s => s.Segment === "Segment-1").length },
    { name: "Segment-2", value: segments.filter(s => s.Segment === "Segment-2").length },
  ];

  return (
    <div>
      <h2>📊 Segmentation Results</h2>
      <button onClick={fetchSegments}>Refresh</button>
      {segments && segments.length > 0 ? (
  <div style={{ marginTop: "20px" }}>
    <h3>🧩 Segmentation Results</h3>
    <table
      style={{
        borderCollapse: "collapse",
        width: "60%",
        margin: "20px auto",
        border: "1px solid #ddd",
      }}
    >
      <thead style={{ background: "#f5f5f5" }}>
        <tr>
          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Customer ID</th>
          <th style={{ padding: "10px", border: "1px solid #ddd" }}>Segment</th>
        </tr>
      </thead>
      <tbody>
        {segments.map((row, index) => (
          <tr key={index}>
            <td style={{ textAlign: "center", padding: "8px", border: "1px solid #ddd" }}>
              {row.CustomerID}
            </td>
            <td style={{ textAlign: "center", padding: "8px", border: "1px solid #ddd" }}>
              {row.Segment}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
) : (
  <p>No segmentation results yet. Upload a CSV to get started!</p>
)}

    </div>
  );
};

export default Dashboard;
