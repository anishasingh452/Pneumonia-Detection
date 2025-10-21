import React, { useState, useRef } from 'react';
import { Upload, AlertCircle, CheckCircle, Loader } from 'lucide-react';

export default function PneumoniaDetector() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        setPrediction(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Send to backend for prediction
  const makePrediction = async () => {
    if (!image) {
      alert('Please select an image');
      return;
    }

    setLoading(true);
    try {
      // Create FormData with only the image
      const formData = new FormData();
      formData.append('image', image);

      // Send to your backend (use localhost since browser is outside Docker)
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Backend request failed');
      }

      const result = await response.json();

      setPrediction({
        hasPneumonia: result.has_pneumonia,
        confidence: result.confidence.toFixed(2),
        rawScore: (result.prediction * 100).toFixed(2)
      });
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Error: Make sure your Python backend is running. Check browser console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Pneumonia Detector
          </h1>
          <p className="text-gray-600">
            AI-powered chest X-ray analysis using ResNet152
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8">
          {/* Image Upload Section */}
          <div>
            <label className="block text-lg font-semibold text-gray-800 mb-4">
              Upload Chest X-Ray
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-indigo-300 rounded-lg p-8 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition text-center"
            >
              <Upload className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
              <p className="text-gray-700 font-medium">Click to upload image</p>
              <p className="text-sm text-gray-500">PNG, JPG up to 50MB</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Preview and Prediction */}
          {preview && (
            <div className="space-y-6">
              {/* Image Preview */}
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-sm font-semibold text-gray-600 mb-3">
                  Image Preview
                </p>
                <img
                  src={preview}
                  alt="preview"
                  className="max-h-80 mx-auto rounded-lg border border-gray-200"
                />
              </div>

              {/* Predict Button */}
              <button
                onClick={makePrediction}
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold transition ${loading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  'Analyze X-Ray'
                )}
              </button>

              {/* Results */}
              {prediction && (
                <div
                  className={`p-6 rounded-lg border-2 ${prediction.hasPneumonia
                    ? 'bg-red-50 border-red-300'
                    : 'bg-green-50 border-green-300'
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="pt-1">
                      {prediction.hasPneumonia ? (
                        <AlertCircle className="w-8 h-8 text-red-600" />
                      ) : (
                        <CheckCircle className="w-8 h-8 text-green-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3
                        className={`text-xl font-bold mb-2 ${prediction.hasPneumonia
                          ? 'text-red-700'
                          : 'text-green-700'
                          }`}
                      >
                        {prediction.hasPneumonia
                          ? '⚠️ Pneumonia Detected'
                          : '✓ No Pneumonia'}
                      </h3>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-700">
                          <span className="font-semibold">Confidence:</span>{' '}
                          {prediction.confidence}%
                        </p>
                        <p className="text-gray-600 text-xs">
                          Model Score: {prediction.rawScore}%
                        </p>
                      </div>
                      {prediction.hasPneumonia && (
                        <p className="text-red-700 text-sm mt-3 font-medium">
                          ⚠️ Please consult a healthcare professional for confirmation
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
            <p className="font-semibold text-blue-900 mb-2">How to Use:</p>
            <ol className="list-decimal list-inside space-y-1 text-blue-800">
              <li>Upload a chest X-ray image</li>
              <li>Click "Analyze X-Ray" for prediction</li>
              <li>View the results below</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}