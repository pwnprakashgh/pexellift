import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import Layers from 'lucide-react/dist/esm/icons/layers';
import Zap from 'lucide-react/dist/esm/icons/zap';
import Settings from 'lucide-react/dist/esm/icons/settings';

const ProcessingPanel = ({
  uploadedImage,
  isProcessing,
  processingStep,
  activeTab,
  setActiveTab,
  backgroundPrompt,
  setBackgroundPrompt,
  brightness,
  setBrightness,
  contrast,
  setContrast,
  saturation,
  setSaturation,
  removeBackground,
  upscaleImage,
  generateBackground,
  enhancePortrait
}) => {
  if (!uploadedImage) return null;

  return (
    <section className="processing-section">
      <Card className="processing-card">
        <div className="processing-header">
          <h3>AI Enhancement Options</h3>
          <p>Choose how you want to enhance your image</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="processing-tabs">
          <TabsList className="tabs-list">
            <TabsTrigger value="remove" className="tab-trigger">
              <Layers className="tab-icon" />
              Remove Background
            </TabsTrigger>
            <TabsTrigger value="upscale" className="tab-trigger">
              <Zap className="tab-icon" />
              Upscale to HD
            </TabsTrigger>
            <TabsTrigger value="generate" className="tab-trigger">
              <Settings className="tab-icon" />
              Generate Background
            </TabsTrigger>
            <TabsTrigger value="enhance" className="tab-trigger">
              <Settings className="tab-icon" />
              Enhance Portrait
            </TabsTrigger>
          </TabsList>

          <TabsContent value="remove" className="tab-content">
            <div className="enhancement-option">
              <h4>Background Removal</h4>
              <p>Remove the background from your image with AI precision</p>
              <Button 
                onClick={removeBackground}
                disabled={isProcessing}
                className="enhancement-button"
              >
                {isProcessing && processingStep.includes('background') ? 'Processing...' : 'Remove Background'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="upscale" className="tab-content">
            <div className="enhancement-option">
              <h4>HD Upscaling</h4>
              <p>Enhance image resolution and quality using AI</p>
              <Button 
                onClick={upscaleImage}
                disabled={isProcessing}
                className="enhancement-button"
              >
                {isProcessing && processingStep.includes('upscaling') ? 'Processing...' : 'Upscale Image'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="generate" className="tab-content">
            <div className="enhancement-option">
              <h4>AI Background Generation</h4>
              <p>Create stunning backgrounds with AI</p>
              <div className="background-prompt">
                <input
                  type="text"
                  placeholder="Describe your ideal background..."
                  value={backgroundPrompt}
                  onChange={(e) => setBackgroundPrompt(e.target.value)}
                  className="prompt-input"
                />
              </div>
              <Button 
                onClick={generateBackground}
                disabled={isProcessing || !backgroundPrompt.trim()}
                className="enhancement-button"
              >
                {isProcessing && processingStep.includes('background') ? 'Generating...' : 'Generate Background'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="enhance" className="tab-content">
            <div className="enhancement-option">
              <h4>Portrait Enhancement</h4>
              <p>Enhance facial details and skin quality</p>
              <Button 
                onClick={enhancePortrait}
                disabled={isProcessing}
                className="enhancement-button"
              >
                {isProcessing && processingStep.includes('portrait') ? 'Enhancing...' : 'Enhance Portrait'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Control Panel */}
        <div className="control-panel">
          <h4>Manual Adjustments</h4>
          <div className="controls">
            <div className="control-group">
              <label>Brightness</label>
              <Slider
                value={brightness}
                onValueChange={setBrightness}
                max={100}
                min={-100}
                step={1}
                className="control-slider"
              />
            </div>
            <div className="control-group">
              <label>Contrast</label>
              <Slider
                value={contrast}
                onValueChange={setContrast}
                max={100}
                min={-100}
                step={1}
                className="control-slider"
              />
            </div>
            <div className="control-group">
              <label>Saturation</label>
              <Slider
                value={saturation}
                onValueChange={setSaturation}
                max={100}
                min={-100}
                step={1}
                className="control-slider"
              />
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
};

export default ProcessingPanel;