// src/api.js
export const API_BASE_URL = "http://127.0.0.1:5000"; // Flask backend URL

// UPDATED: Added 'age' parameter
export const predictDisease = async (symptoms, age, medicalReport, duration) => { 
 const formData = new FormData();
 formData.append("symptoms", symptoms);
 formData.append("age", age); // <-- NEW: Append the age parameter
 formData.append("duration", duration); // <-- NEW: append duration
 if (medicalReport) formData.append("medicalReport", medicalReport);

 // This endpoint matches the corrected route in app.py: /api/predict
 const response = await fetch(`${API_BASE_URL}/api/predict`, {

    method: "POST",
    body: formData,
 });

 // The fetch call itself only throws an error on network failure (backend is truly down)
  if (!response.ok) {
  // If response is NOT ok (e.g., 404, 500, or 400), throw an error with the JSON response
   const errorData = await response.json().catch(() => ({ error: "Unknown error occurred." }));
   throw new Error(errorData.error || `HTTP error! Status: ${response.status}`);
  }

  return await response.json();
};
