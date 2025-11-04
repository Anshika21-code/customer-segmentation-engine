from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import os

app = Flask(__name__)
CORS(app)

DATA_FILE = "segmented_customers.csv"

# ✅ Route 1: Fetch clustered data (Power BI will use this)
@app.route("/data", methods=["GET"])
def get_data():
    if not os.path.exists(DATA_FILE):
        return jsonify({"error": "No clustered data available yet"}), 404
    df = pd.read_csv(DATA_FILE)
    return df.to_dict(orient="records")

# ✅ Route 2: Receive CSV from Node.js and run clustering
@app.route("/cluster", methods=["POST"])
def cluster():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        file = request.files["file"]
        df = pd.read_csv(file)

        # Select only numeric columns
        numeric_cols = df.select_dtypes(include=["int64", "float64"]).columns.tolist()
        if len(numeric_cols) < 2:
            return jsonify({"error": "Not enough numeric columns to cluster"}), 400

        # Scale data
        scaler = StandardScaler()
        X = scaler.fit_transform(df[numeric_cols])

        # KMeans clustering
        kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
        df["Cluster"] = kmeans.fit_predict(X)
        df["Segment"] = df["Cluster"].map({
            0: "Segment-0",
            1: "Segment-1",
            2: "Segment-2"
        })

        # Save for Power BI
        df.to_csv(DATA_FILE, index=False)
        print("✅ Segmentation complete! Saved to segmented_customers.csv")

        return jsonify({"message": "Clustering done", "rows": len(df)})

    except Exception as e:
        print("❌ Error:", e)
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(port=5001, debug=True)
