import React, { useState } from 'react';
import { Wand2, Image, FileText, Hash, Download, Copy, RefreshCw, Sparkles } from 'lucide-react';
import AIContentGeneratorClass from '../../utils/aiContentGenerator';

const AIContentGeneratorComponent = () => {
  const [dishName, setDishName] = useState('');
  const [contentType, setContentType] = useState('social');
  const [loading, setLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [error, setError] = useState('');

  const aiGenerator = new AIContentGeneratorClass();

  const handleGenerate = async () => {
    if (!dishName.trim()) {
      setError('Please enter a dish name');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      console.log('🚀 Starting AI content generation...');
      
      // Generate content pack
      const result = await aiGenerator.generateContentPack(dishName);
      
      if (result.success) {
        setGeneratedContent(result.pack);
        console.log('✅ Content generated successfully:', result.pack);
      } else {
        setError(result.error || 'Failed to generate content');
      }
    } catch (err) {
      console.error('❌ Generation error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    // You can add a toast notification here
    console.log('📋 Copied to clipboard:', text);
  };

  const handleDownloadImage = () => {
    if (generatedContent?.image) {
      const link = document.createElement('a');
      link.href = generatedContent.image;
      link.download = `${dishName.replace(/\s+/g, '_')}_ai_generated.jpg`;
      link.click();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Content Generator</h2>
          <p className="text-gray-600">Generate images, descriptions, and social media content for your dishes</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dish Name
          </label>
          <input
            type="text"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            placeholder="e.g., Butter Chicken with Naan"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Content Type
          </label>
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="social">Social Media Post</option>
            <option value="blog">Blog Description</option>
            <option value="menu">Menu Description</option>
            <option value="review">Food Review</option>
          </select>
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={loading || !dishName.trim()}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-6"
      >
        {loading ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" />
            Generating AI Content...
          </>
        ) : (
          <>
            <Wand2 className="w-5 h-5" />
            Generate AI Content
          </>
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Generated Content */}
      {generatedContent && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Generated Content for "{generatedContent.dishName}"
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Generated Image */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  AI Generated Image
                </h4>
                <button
                  onClick={handleDownloadImage}
                  className="text-purple-600 hover:text-purple-700 flex items-center gap-1 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
              <div className="aspect-square bg-white rounded-lg overflow-hidden">
                <img
                  src={generatedContent.image}
                  alt={generatedContent.dishName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x400?text=Image+Loading...';
                  }}
                />
              </div>
            </div>

            {/* Generated Text Content */}
            <div className="space-y-4">
              {/* Social Media Caption */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    Social Media Caption
                  </h4>
                  <button
                    onClick={() => handleCopy(generatedContent.socialCaption)}
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {generatedContent.socialCaption}
                </p>
              </div>

              {/* Blog Description */}
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Blog Description
                  </h4>
                  <button
                    onClick={() => handleCopy(generatedContent.blogDescription)}
                    className="text-green-600 hover:text-green-700 flex items-center gap-1 text-sm"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {generatedContent.blogDescription}
                </p>
              </div>

              {/* Hashtags */}
              <div className="bg-purple-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  Suggested Hashtags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {aiGenerator.generateHashtags(generatedContent.dishName).map((hashtag, index) => (
                    <span
                      key={index}
                      className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs cursor-pointer hover:bg-purple-200"
                      onClick={() => handleCopy(hashtag)}
                    >
                      {hashtag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Generation Info */}
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">
              Generated on {new Date(generatedContent.generatedAt).toLocaleString()} • 
              Powered by Pollinations AI & Groq
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIContentGeneratorComponent;