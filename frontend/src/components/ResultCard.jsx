function ResultCard({ result }) {
    return (
        <div className="result-card">
            <p><strong>Disease:</strong> {result.disease}</p>
           <p><strong>Severity:</strong> {result.severity}</p>
           <p><strong>Medicines:</strong> {result.medicine_recommendations}</p>
            <p><strong>Advice:</strong> {result.medical_advice}</p>
            <p><strong>Doctor Suggestion:</strong> {result.doctor_suggestion}</p>
            <p><strong>Confidence:</strong> {result.prediction_accuracy}</p>

        </div>
    );
}


export default ResultCard;