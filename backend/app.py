from flask import Flask, request, jsonify, Response
from flask_cors import CORS
import pandas as pd
import pickle
import io

app = Flask(__name__)
CORS(app)

model = pickle.load(open("model.pkl", "rb"))

@app.route("/predict-dataset", methods=["POST"])
def predict_dataset():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file uploaded"})

    df = pd.read_csv(file)

    if "Amount" not in df.columns:
        return jsonify({"error": "CSV must contain Amount column"})

    preds = model.predict(df[["Amount"]])
    df["Prediction"] = preds
    df["Prediction"] = df["Prediction"].map({0: "Genuine", 1: "Fraud"})

    fraud = int((df["Prediction"] == "Fraud").sum())
    genuine = int((df["Prediction"] == "Genuine").sum())
    total = int(len(df))
    percentage = float(round((fraud / total) * 100, 2))

    data = df.astype(str).to_dict(orient="records")

    return jsonify({
        "data": data,
        "fraud": fraud,
        "genuine": genuine,
        "percentage": percentage
    })

@app.route("/download", methods=["POST"])
def download():
    data = request.get_json()
    df = pd.DataFrame(data)

    output = io.StringIO()
    df.to_csv(output, index=False)

    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=fraud_result.csv"}
    )

if __name__ == "__main__":
    app.run(debug=True)
