import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera as CameraIcon, Upload, X } from 'lucide-react';
import { useTelegram } from '../hooks/useTelegram';
import FoodAnalysis from './FoodAnalysis';

function Camera() {
  const navigate = useNavigate();
  const { authToken, webApp } = useTelegram();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      analyzeImage(file);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (file: File) => {
    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);

      const response = await fetch('/api/food/analyze', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`
        },
        body: formData
      });

      if (!response.ok) throw new Error('Analysis failed');
      
      const result = await response.json();
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis error:', error);
      webApp?.showAlert('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveFood = async (foodData: any) => {
    try {
      const response = await fetch('/api/food/entry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(foodData)
      });

      if (!response.ok) throw new Error('Save failed');
      
      webApp?.showAlert('Food logged successfully!');
      navigate('/');
    } catch (error) {
      console.error('Save error:', error);
      webApp?.showAlert('Failed to save food. Please try again.');
    }
  };

  const resetCamera = () => {
    setSelectedImage(null);
    setAnalysis(null);
    setIsAnalyzing(false);
  };

  if (analysis && selectedImage) {
    return (
      <FoodAnalysis
        image={selectedImage}
        analysis={analysis}
        onSave={handleSaveFood}
        onRetry={resetCamera}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Add Food</h1>
        <p className="text-gray-600">Take a photo or upload an image of your meal</p>
      </div>

      {selectedImage ? (
        <div className="space-y-4">
          <div className="relative">
            <img
              src={selectedImage}
              alt="Selected food"
              className="w-full h-64 object-cover rounded-xl"
            />
            <button
              onClick={resetCamera}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
            >
              <X size={16} />
            </button>
          </div>

          {isAnalyzing && (
            <div className="bg-blue-50 rounded-xl p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-blue-600 font-medium">Analyzing your food...</p>
              <p className="text-sm text-blue-500 mt-2">This may take a few seconds</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Camera/Upload Button */}
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8">
            <div className="text-center">
              <CameraIcon size={48} className="mx-auto text-gray-400 mb-4" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                <Upload size={20} className="inline mr-2" />
                Choose Photo
              </button>
              <p className="text-sm text-gray-500 mt-4">
                Upload a clear photo of your meal for accurate calorie estimation
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
}

export default Camera;
