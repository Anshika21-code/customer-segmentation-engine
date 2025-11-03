from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

app = Flask(__name__)
CORS(app)

@app.route('/cluster', methods=['POST'])
def cluster():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        file = request.files['file']
        df = pd.read_csv(file)

        # ✅ Auto-select numeric columns only
        numeric_cols = df.select_dtypes(include=['int64', 'float64']).columns.tolist()
        if len(numeric_cols) < 2:
            return jsonify({'error': 'Not enough numeric columns to cluster'}), 400

        # Scale numeric data
        scaler = StandardScaler()
        X = scaler.fit_transform(df[numeric_cols])

        # Run KMeans clustering
        kmeans = KMeans(n_clusters=3, random_state=42)
        df['Cluster'] = kmeans.fit_predict(X)

        # Label segments (optional, simple names)
        df['Segment'] = df['Cluster'].map({
            0: 'Segment-0',
            1: 'Segment-1',
            2: 'Segment-2'
        })

        return jsonify(df.to_dict(orient='records'))

    except Exception as e:
        print("❌ Error in Flask:", e)
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(port=5001, debug=True)
