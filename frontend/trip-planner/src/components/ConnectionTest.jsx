import { useState } from "react";
import { testConnection } from "../services/api";

export default function ConnectionTest() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const testBackendConnection = async () => {
    setStatus("testing");
    setMessage("Testing connection...");
    
    try {
      const response = await testConnection();
      setStatus("success");
      setMessage(`✅ Backend connected successfully! Server says: ${response.data.message}`);
    } catch (error) {
      setStatus("error");
      setMessage(`❌ Connection failed: ${error.message}`);
      console.error("Connection test error:", error);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-600 shadow-lg">
        <h3 className="text-white font-semibold mb-2">Backend Connection Test</h3>
        <button
          onClick={testBackendConnection}
          disabled={status === "testing"}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50 mb-2"
        >
          {status === "testing" ? "Testing..." : "Test Connection"}
        </button>
        {message && (
          <p className={`text-sm ${
            status === "success" ? "text-green-400" : 
            status === "error" ? "text-red-400" : 
            "text-slate-300"
          }`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
