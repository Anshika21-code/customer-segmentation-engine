// ✅ Dashboard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Tooltip, Cell, Legend } from "recharts";

const Dashboard = () => {
  const [segments, setSegments] = useState([]);

  // ✅ Fetch data from Node backend (which talks to Flask)
  async function fetchSegments() {
    try {
      const res = await axios.get("http://localhost:5000/api/segments");
      setSegments(res.data);
    } catch (err) {
      console.error("❌ Error fetching segments:", err.message);
    }
  }

  useEffect(() => {
    fetchSegments();
  }, []);

  // ✅ Prepare data for Pie Chart
  const pieData = Object.values(
    segments.reduce((acc, { Segment }) => {
      acc[Segment] = acc[Segment] || { name: Segment, value: 0 };
      acc[Segment].value += 1;
      return acc;
    }, {})
  );

  // ✅ Colors for Pie chart
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF"];

  return (
    <div style={{ textAlign: "center", padding: "20px", fontFamily: "Poppins, sans-serif" }}>
      <h2>📊 Customer Segmentation Results</h2>
      <button onClick={fetchSegments}>Refresh</button>

      {segments && segments.length > 0 ? (
        <>
          <div style={{ marginTop: "20px" }}>
            <h3>🧩 Segmentation Table</h3>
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

          {/* ✅ Pie Chart Section */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
            <PieChart width={400} height={300}>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={120}
                label
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </div>
        </>
      ) : (
        <p>No segmentation results yet. Upload a CSV to get started!</p>
      )}
    </div>
  );
};

export default Dashboard;
