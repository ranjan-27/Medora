import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { API } from "../api";
import "./AiMedicineAssistant.css";

const AiMedicineAssistant = () => {
  const navigate = useNavigate();
  const [medicine, setMedicine] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    if (e) e.preventDefault();

    const query = medicine.trim();
    if (!query) {
      toast.error("Please enter a medicine name / कृपया दवा का नाम दर्ज करें।");
      setError("Please enter a medicine name / कृपया दवा का नाम दर्ज करें।");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}/ai/medicine-info`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ medicine: query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch medicine information.");
      }

      setResult(data);
      toast.success("Information retrieved successfully! / जानकारी सफलतापूर्वक प्राप्त हुई!");
    } catch (err) {
      console.error("AI Assistant Error:", err);
      const errMsg = err.message || "Something went wrong. Please try again.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMedicine("");
    setResult(null);
    setError("");
  };

  const handleCopy = () => {
    if (!result) return;

    const formattedText = `
Medicine Information: ${result.medicineName}
Language Detected: ${result.language}

[Uses]
${result.uses.map((use, i) => `${i + 1}. ${use}`).join("\n")}

[Common Side Effects]
${result.sideEffects.map((effect, i) => `${i + 1}. ${effect}`).join("\n")}

[Precautions]
${result.precautions.map((prec, i) => `${i + 1}. ${prec}`).join("\n")}

[General Dosage Information]
${result.dosageInfo}

[Important Warning]
${result.warning}
    `.trim();

    navigator.clipboard.writeText(formattedText)
      .then(() => {
        toast.success("Copied to clipboard! / क्लिपबोर्ड पर कॉपी किया गया!");
      })
      .catch((err) => {
        console.error("Copy failed:", err);
        toast.error("Failed to copy response.");
      });
  };

  return (
    <div className="ai-assistant-container">
      {/* Back navigation */}
      <button className="back-btn" onClick={() => navigate("/")}>
        ← Back to Home / मुख्य पृष्ठ पर जाएँ
      </button>

      {/* Header section */}
      <div className="ai-header">
        <div className="ai-badge">
          <span className="pulse-dot-ai"></span>
          AI Assistant / एआई सहायक
        </div>
        <h1>AI Medicine Information Assistant</h1>
        <p className="ai-subtitle">
          Get instant, AI-powered educational information about uses, side effects, precautions, and warnings in English or Hindi.
        </p>
      </div>

      {/* Search Input Card */}
      <div className="ai-card search-card-ai">
        <form onSubmit={handleSearch} className="search-form-ai">
          <div className="input-wrapper-ai">
            <span className="search-icon-ai">🔍</span>
            <input
              type="text"
              placeholder="Enter a medicine name (e.g. Paracetamol, Crocin, Dolo 650) / दवा का नाम दर्ज करें..."
              value={medicine}
              onChange={(e) => setMedicine(e.target.value)}
              disabled={loading}
              className="search-input-ai"
            />
            {medicine && (
              <button
                type="button"
                onClick={handleClear}
                className="clear-btn-ai"
                title="Clear / साफ़ करें"
                disabled={loading}
              >
                ✕
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-ask-ai" disabled={loading}>
            {loading ? "Analyzing..." : "Ask AI / पूछें ✨"}
          </button>
        </form>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container-ai">
          <div className="ai-brain-loader">
            <div className="circle-pulse p1"></div>
            <div className="circle-pulse p2"></div>
            <div className="circle-pulse p3"></div>
            <span className="brain-emoji">🧠</span>
          </div>
          <h3>Consulting Medical Database / चिकित्सा डेटाबेस से परामर्श किया जा रहा है...</h3>
          <p>Analyzing medicine details and generating bilingual information. Please wait...</p>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="error-card-ai">
          <span className="error-icon-ai">⚠️</span>
          <div className="error-content-ai">
            <h4>An Error Occurred / त्रुटि हुई</h4>
            <p>{error}</p>
            <button className="btn btn-retry-ai" onClick={handleSearch}>
              Retry / पुनः प्रयास करें
            </button>
          </div>
        </div>
      )}

      {/* Results Section */}
      {result && !loading && (
        <div className="result-container-ai">
          <div className="result-header-ai">
            <h2>{result.medicineName}</h2>
            <div className="result-badges-ai">
              <span className="lang-badge-ai">
                🌐 Language: {result.language}
              </span>
              <span className="educational-badge-ai">
                📖 Educational Info Only
              </span>
            </div>
          </div>

          <div className="result-grid-ai">
            {/* Uses Card */}
            <div className="result-card-ai card-uses">
              <h3>🎯 Primary Uses / प्राथमिक उपयोग</h3>
              {result.uses && result.uses.length > 0 ? (
                <ul>
                  {result.uses.map((use, index) => (
                    <li key={index}>{use}</li>
                  ))}
                </ul>
              ) : (
                <p>No information available.</p>
              )}
            </div>

            {/* Side Effects Card */}
            <div className="result-card-ai card-side-effects">
              <h3>🤢 Common Side Effects / आम दुष्प्रभाव</h3>
              {result.sideEffects && result.sideEffects.length > 0 ? (
                <ul>
                  {result.sideEffects.map((effect, index) => (
                    <li key={index}>{effect}</li>
                  ))}
                </ul>
              ) : (
                <p>No information available.</p>
              )}
            </div>

            {/* Precautions Card */}
            <div className="result-card-ai card-precautions">
              <h3>🛡️ Precautions / सावधानियां</h3>
              {result.precautions && result.precautions.length > 0 ? (
                <ul>
                  {result.precautions.map((prec, index) => (
                    <li key={index}>{prec}</li>
                  ))}
                </ul>
              ) : (
                <p>No information available.</p>
              )}
            </div>

            {/* Dosage Information */}
            <div className="result-card-ai card-dosage">
              <h3>💊 General Dosage / सामान्य खुराक</h3>
              <p>{result.dosageInfo || "No general dosage information available."}</p>
            </div>
          </div>

          {/* Warning Banner */}
          {result.warning && (
            <div className="warning-banner-ai">
              <div className="warning-header-ai">
                <span className="warning-icon-ai-large">🚨</span>
                <h3>IMPORTANT WARNING / महत्वपूर्ण चेतावनी</h3>
              </div>
              <p>{result.warning}</p>
            </div>
          )}

          {/* Disclaimer text */}
          <p className="medical-disclaimer-ai">
            *Disclaimer: The information provided above is for educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider before starting or changing any medication.
          </p>

          {/* Action buttons */}
          <div className="result-actions-ai">
            <button onClick={handleCopy} className="btn btn-copy-ai">
              📋 Copy Response / कॉपी करें
            </button>
            <button onClick={handleClear} className="btn btn-secondary-ai">
              Clear / नया खोजें
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiMedicineAssistant;
