import express from "express";
import cors from "cors";
import multer from "multer";
import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import path from "path";

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// ✅ Create uploads folder if not exists
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// ✅ Multer setup (store in uploads/)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// ✅ Test route
app.get("/api/segments", (req, res) => {
  // you can later replace this with a database or Flask result fetch
  res.json([
    { CustomerID: 1, Segment: "Segment-0" },
    { CustomerID: 2, Segment: "Segment-1" },
    { CustomerID: 3, Segment: "Segment-2" },
  ]);
});

// ✅ Route to forward CSV to Flask
app.post("/api/cluster", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      console.log("❌ No file received in Node backend");
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("📁 File received:", req.file.path);

    const flaskURL = "http://127.0.0.1:5001/cluster";

    // ✅ Prepare form-data with file stream
    const formData = new FormData();
    formData.append("file", fs.createReadStream(req.file.path));

    const flaskResponse = await axios.post(flaskURL, formData, {
      headers: formData.getHeaders(),
    });

    console.log("✅ File sent to Flask and response received");

    // ✅ Clean up uploaded file after sending
    fs.unlink(req.file.path, (err) => {
      if (err) console.error("⚠️ Failed to delete temp file:", err.message);
    });

    res.json(flaskResponse.data);
  } catch (err) {
    console.error("❌ Error sending file to Flask:", err.message);
    res.status(500).json({
      error: "Flask API call failed",
      detail: err.message,
    });
  }
});

// ✅ Start server
app.listen(port, () => {
  console.log(`✅ Node.js backend running on http://localhost:${port}`);
});
