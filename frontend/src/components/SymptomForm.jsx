// frontend/src/components/SymptomForm.jsx (Modified)

import { useState } from "react";
// Import the centralized API function (assuming it's in '../api')
import { predictDisease } from "../api";
import ResultCard from "./ResultCard"; // Assuming you have a ResultCard component

function SymptomForm() {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState(""); // <-- NEW: State for age
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [duration, setDuration] = useState(""); // <-- NEW: state for duration

  

  const handleSubmit = async (e) => {
  e.preventDefault();
  setResult(null); // Clear previous results
  setError(null); // Clear previous errors

    // --- FORM VALIDATION ---
    if (!age || isNaN(parseInt(age)) || parseInt(age) < 0 || parseInt(age) > 120) {
        setError("Please enter a valid age (0-120) to get personalized advice.");
        return;
    }
    
  
    // --- END VALIDATION ---


   setLoading(true);

 try {
 // ✅ Updated API call to include AGE
 const data = await predictDisease(symptoms, age, duration); 
 setResult(data);
 } catch (err) {
 console.error("Prediction error:", err.message);
 setError(err.message || "Error while predicting. Please ensure the backend is running.");
 } finally {
 setLoading(false);
 }
 };

 return (
 <div
 style={{
 display: "flex",
 flexDirection: "column",
 alignItems: "center",
 marginTop: "10px",
 fontFamily: 'Inter, sans-serif'
 }}>
 <form
 onSubmit={handleSubmit}
 style={{
 display: "flex",
 flexDirection: "column",
 alignItems: "center",
 gap: "15px",
 marginTop: "20px",
 padding: '20px',
 border: '1px solid #e0e0e0',
 borderRadius: '12px',
 boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
 backgroundColor: '#fff',
 }}
 >
        {/* NEW: Age Input Field */}
        <input
 type="number"
 placeholder="Enter Your Age"
 value={age}
 onChange={(e) => setAge(e.target.value)}
 min="0"
 required 
 style={{
   width: "300px",
 padding: "12px",
 border: "1px solid #ccc",
 borderRadius: "8px",
 fontSize: '1rem'
 }}
 />
<input
  type="number"
  placeholder="How many days have you had these symptoms?"
  value={duration}
  onChange={(e) => setDuration(e.target.value)}
  min="0"
  required
  style={{
    width: "300px",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    fontSize: '1rem'
  }}
/>


 {/* Text Input for Symptoms */}
 <input
 type="text"
 placeholder="Enter Current Symptoms"
 value={symptoms}
 onChange={(e) => setSymptoms(e.target.value)}
 style={{
 width: "300px",
 padding: "12px",
 border: "1px solid #ccc",
 borderRadius: "8px",
 fontSize: '1rem'
 }}
 />


 <button
 type="submit"
 disabled={loading}
 style={{
 background: loading ? "#999" : "#007bff",
 color: "white",
 border: "none",
 padding: "12px 30px",
 borderRadius: "8px",
 cursor: loading ? "not-allowed" : "pointer",
 fontSize: '1.1rem',
 fontWeight: 'bold',
 transition: 'background-color 0.3s'
 }}
 >
 {loading ? "Analyzing..." : "Get Health Assessment"}
 </button>
 </form>

 {/* Error Display */}
 {error && (
 <div style={{
 marginTop: "20px",
 padding: "10px 20px",
 backgroundColor: "#f8d7da",
 color: "#721c24",
 border: "1px solid #f5c6cb",
 borderRadius: "8px",
 textAlign: "center",
 width: "350px",
 }}>
 {error}
 </div>
 )}

 {/* Display Result (Use the separate ResultCard component) */}
 {result && (
 <ResultCard result={result} />
 )}
   </div>
  );
}

export default SymptomForm;
