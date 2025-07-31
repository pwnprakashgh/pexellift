import React, { useState, useRef, useCallback } from 'react';
import { Upload, Download, Sparkles, Layers, Zap, Settings, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { Slider } from './components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './components/ui/dialog';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogContent, setDialogContent] = useState({});
  const [backgroundPrompt, setBackgroundPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('remove');
  
  // Control panel states
  const [brightness, setBrightness] = useState([0]);
  const [contrast, setContrast] = useState([0]);
  const [saturation, setSaturation] = useState([0]);
  
  const fileInputRef = useRef(null);
  const compareRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (type === 'success') {
      toast.success(message);
    } else if (type === 'error') {
      toast.error(message);
    } else {
      toast(message);
    }
  };

  const showSuccessDialog = (title, description) => {
    setDialogContent({ title, description, type: 'success' });
    setShowDialog(true);
  };

  const handleFileUpload = useCallback(async (file) => {
    if (!file) return;

    try {
      setIsProcessing(true);
      setProcessingStep('Uploading image...');

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${BACKEND_URL}/api/upload-image`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setUploadedImage(data.image_url);
        showToast('Image uploaded successfully!');
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      showToast('Failed to upload image', 'error');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    if (imageFile) {
      handleFileUpload(imageFile);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
  }, []);

  const removeBackground = async () => {
    if (!uploadedImage) return;

    try {
      setIsProcessing(true);
      setProcessingStep('Removing background with AI...');

      const response = await fetch(`${BACKEND_URL}/api/remove-background`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: uploadedImage }),
      });

      const data = await response.json();

      if (data.success) {
        setProcessedImage(data.result_image);
        setShowComparison(true);
        showSuccessDialog(
          'Background Removed Successfully!',
          'Your image background has been removed with AI precision. Use the slider to compare before and after.'
        );
      } else {
        throw new Error('Background removal failed');
      }
    } catch (error) {
      console.error('Background removal error:', error);
      showToast('Failed to remove background', 'error');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const upscaleImage = async () => {
    if (!uploadedImage) return;

    try {
      setIsProcessing(true);
      setProcessingStep('Upscaling image to HD quality...');

      const response = await fetch(`${BACKEND_URL}/api/upscale-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: uploadedImage, scale: 2 }),
      });

      const data = await response.json();

      if (data.success) {
        setProcessedImage(data.result_image);
        setShowComparison(true);
        showSuccessDialog(
          'Image Upscaled Successfully!',
          'Your image has been enhanced to HD quality with AI upscaling technology.'
        );
      } else {
        throw new Error('Upscaling failed');
      }
    } catch (error) {
      console.error('Upscaling error:', error);
      showToast('Failed to upscale image', 'error');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const generateBackground = async () => {
    if (!uploadedImage || !backgroundPrompt) {
      showToast('Please enter a background description', 'error');
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingStep('Generating AI background...');

      const response = await fetch(`${BACKEND_URL}/api/generate-background`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          image_url: uploadedImage, 
          prompt: backgroundPrompt 
        }),
      });

      const data = await response.json();

      if (data.success) {
        setProcessedImage(data.result_image);
        setShowComparison(true);
        showSuccessDialog(
          'AI Background Generated!',
          `Created a stunning new background: "${backgroundPrompt}"`
        );
      } else {
        throw new Error('Background generation failed');
      }
    } catch (error) {
      console.error('Background generation error:', error);
      showToast('Failed to generate background', 'error');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const enhancePortrait = async () => {
    if (!uploadedImage) return;

    try {
      setIsProcessing(true);
      setProcessingStep('Enhancing portrait with AI...');

      const response = await fetch(`${BACKEND_URL}/api/enhance-portrait`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: uploadedImage }),
      });

      const data = await response.json();

      if (data.success) {
        setProcessedImage(data.result_image);
        setShowComparison(true);
        showSuccessDialog(
          'Portrait Enhanced Successfully!',
          'Your portrait has been enhanced with AI face restoration technology.'
        );
      } else {
        throw new Error('Portrait enhancement failed');
      }
    } catch (error) {
      console.error('Portrait enhancement error:', error);
      showToast('Failed to enhance portrait', 'error');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = 'pixellift-enhanced-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessDialog(
      'Thank you for using PixelLift!',
      'Your enhanced image has been downloaded. Create stunning visuals with AI magic! ✨'
    );
  };

  return (
    <div className="app">
      <div className="bokeh-background">
        <div className="bokeh-circle"></div>
        <div className="bokeh-circle"></div>
        <div className="bokeh-circle"></div>
        <div className="bokeh-circle"></div>
        <div className="bokeh-circle"></div>
      </div>

      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <div className="logo">
              <Sparkles className="logo-icon" />
              <h1>PixelLift</h1>
            </div>
            <p className="tagline">AI-Powered Image Enhancement</p>
          </div>
        </header>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <h2 className="hero-title">
              Transform Your Images with 
              <span className="gradient-text"> AI Magic</span>
            </h2>
            <p className="hero-description">
              Remove backgrounds, upscale to HD, generate stunning AI backgrounds, 
              and enhance portraits with cutting-edge artificial intelligence.
            </p>
          </div>
          <div className="hero-image">
            <img 
              src="https://images.unsplash.com/photo-1487537708572-3c850b5e856e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwyfHxwaG90byUyMGVkaXRpbmd8ZW58MHx8fHwxNzUzOTY0OTEzfDA&ixlib=rb-4.1.0&q=85"
              alt="AI Image Enhancement"
              className="hero-img"
            />
          </div>
        </section>

        {/* Upload Section */}
        <section className="upload-section">
          <Card className="upload-card">
            <div 
              className="upload-area"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadedImage ? (
                <div className="uploaded-preview">
                  <img src={uploadedImage} alt="Uploaded" className="preview-image" />
                  <div className="upload-overlay">
                    <Upload className="upload-icon" />
                    <p>Click or drag to replace image</p>
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <Upload className="upload-icon-large" />
                  <h3>Drop your image here</h3>
                  <p>or click to browse files</p>
                  <div className="supported-formats">
                    JPG, PNG, WEBP up to 10MB
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e.target.files[0])}
                style={{ display: 'none' }}
              />
            </div>
          </Card>
        </section>

        {/* Processing Section */}
        {uploadedImage && (
          <section className="processing-section">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="processing-tabs">
              <TabsList className="tabs-list">
                <TabsTrigger value="remove" className="tab-trigger">
                  <Layers className="tab-icon" />
                  Remove Background
                </TabsTrigger>
                <TabsTrigger value="upscale" className="tab-trigger">
                  <Zap className="tab-icon" />
                  Upscale HD
                </TabsTrigger>
                <TabsTrigger value="generate" className="tab-trigger">
                  <Sparkles className="tab-icon" />
                  AI Background
                </TabsTrigger>
                <TabsTrigger value="enhance" className="tab-trigger">
                  <Settings className="tab-icon" />
                  Enhance Portrait
                </TabsTrigger>
              </TabsList>

              <TabsContent value="remove" className="tab-content">
                <Card className="feature-card">
                  <div className="feature-header">
                    <Layers className="feature-icon" />
                    <div>
                      <h3>Background Removal</h3>
                      <p>Remove backgrounds with AI precision</p>
                    </div>
                  </div>
                  <Button 
                    onClick={removeBackground}
                    disabled={isProcessing}
                    className="feature-button"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin button-icon" />
                        Processing...
                      </>
                    ) : (
                      'Remove Background'
                    )}
                  </Button>
                </Card>
              </TabsContent>

              <TabsContent value="upscale" className="tab-content">
                <Card className="feature-card">
                  <div className="feature-header">
                    <Zap className="feature-icon" />
                    <div>
                      <h3>HD Upscaling</h3>
                      <p>Enhance resolution with AI technology</p>
                    </div>
                  </div>
                  <Button 
                    onClick={upscaleImage}
                    disabled={isProcessing}
                    className="feature-button"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin button-icon" />
                        Processing...
                      </>
                    ) : (
                      'Upscale to HD'
                    )}
                  </Button>
                </Card>
              </TabsContent>

              <TabsContent value="generate" className="tab-content">
                <Card className="feature-card">
                  <div className="feature-header">
                    <Sparkles className="feature-icon" />
                    <div>
                      <h3>AI Background Generation</h3>
                      <p>Create stunning backgrounds from text</p>
                    </div>
                  </div>
                  <div className="prompt-input">
                    <input
                      type="text"
                      placeholder="Describe the background you want..."
                      value={backgroundPrompt}
                      onChange={(e) => setBackgroundPrompt(e.target.value)}
                      className="prompt-field"
                    />
                  </div>
                  <Button 
                    onClick={generateBackground}
                    disabled={isProcessing || !backgroundPrompt}
                    className="feature-button"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin button-icon" />
                        Generating...
                      </>
                    ) : (
                      'Generate Background'
                    )}
                  </Button>
                </Card>
              </TabsContent>

              <TabsContent value="enhance" className="tab-content">
                <Card className="feature-card">
                  <div className="feature-header">
                    <Settings className="feature-icon" />
                    <div>
                      <h3>Portrait Enhancement</h3>
                      <p>Enhance faces and details with AI</p>
                    </div>
                  </div>
                  <Button 
                    onClick={enhancePortrait}
                    disabled={isProcessing}
                    className="feature-button"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="animate-spin button-icon" />
                        Processing...
                      </>
                    ) : (
                      'Enhance Portrait'
                    )}
                  </Button>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Processing Status */}
            {isProcessing && (
              <Card className="processing-status">
                <div className="processing-content">
                  <Loader2 className="animate-spin processing-icon" />
                  <div>
                    <h4>Processing your image...</h4>
                    <p>{processingStep}</p>
                  </div>
                </div>
                <div className="processing-bar">
                  <div className="processing-progress"></div>
                </div>
              </Card>
            )}
          </section>
        )}

        {/* Comparison Section */}
        {showComparison && processedImage && (
          <section className="comparison-section">
            <h3 className="comparison-title">Before & After Comparison</h3>
            <Card className="comparison-card">
              <div className="comparison-container" ref={compareRef}>
                <div className="comparison-images">
                  <img src={uploadedImage} alt="Original" className="comparison-image original" />
                  <div 
                    className="comparison-overlay"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                  >
                    <img src={processedImage} alt="Processed" className="comparison-image processed" />
                  </div>
                </div>
                <div className="comparison-slider">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPosition}
                    onChange={(e) => setSliderPosition(e.target.value)}
                    className="slider-input"
                  />
                  <div className="slider-line" style={{ left: `${sliderPosition}%` }}>
                    <div className="slider-handle"></div>
                  </div>
                </div>
                <div className="comparison-labels">
                  <span className="label-before">Before</span>
                  <span className="label-after">After</span>
                </div>
              </div>
              
              <div className="download-section">
                <Button onClick={downloadImage} className="download-button">
                  <Download className="button-icon" />
                  Download Enhanced Image
                </Button>
              </div>
            </Card>
          </section>
        )}

        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-section">
              <div className="logo">
                <Sparkles className="logo-icon" />
                <span>PixelLift</span>
              </div>
              <p>Powered by advanced AI technology</p>
            </div>
            <div className="footer-section">
              <h4>Features</h4>
              <ul>
                <li>Background Removal</li>
                <li>HD Upscaling</li>
                <li>AI Backgrounds</li>
                <li>Portrait Enhancement</li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Technology</h4>
              <ul>
                <li>FAL.ai Models</li>
                <li>Real-time Processing</li>
                <li>High Precision AI</li>
                <li>Professional Quality</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 PixelLift. Transform your images with AI magic.</p>
          </div>
        </footer>
      </div>

      {/* Success Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="success-dialog">
          <DialogHeader>
            <div className="dialog-icon">
              {dialogContent.type === 'success' ? (
                <CheckCircle className="success-icon" />
              ) : (
                <AlertCircle className="error-icon" />
              )}
            </div>
            <DialogTitle className="dialog-title">
              {dialogContent.title}
            </DialogTitle>
            <DialogDescription className="dialog-description">
              {dialogContent.description}
            </DialogDescription>
          </DialogHeader>
          <div className="dialog-actions">
            <Button onClick={() => setShowDialog(false)} className="dialog-button">
              Awesome!
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster position="top-right" />
    </div>
  );
}

export default App;