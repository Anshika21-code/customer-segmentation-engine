import React, { useState } from "react";
import axios from "axios";

export default function UploadCSV({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please choose a CSV file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file); // ✅ This must match upload.single("file") in Node

    setLoading(true);
    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/api/cluster",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("✅ File uploaded successfully:", response.data);
      onUploaded && onUploaded(response.data);
    } catch (error) {
      console.error("❌ Upload failed:", error);
      alert("Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "20px" }}>
      <input
        type="file"
        accept=".csv"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button
        onClick={handleUpload}
        disabled={loading}
        style={{ marginLeft: "10px" }}
      >
        {loading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
}
