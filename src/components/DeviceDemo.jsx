import React, { useState } from 'react';
import { useDevice, DeviceRender, Responsive, CapabilityRender } from '../contexts/DeviceContext';
import { 
  MobileBottomSheet, 
  MobileSwipeableCard,
  MobilePullToRefresh,
  MobileHapticFeedback 
} from './MobileComponents';

const DeviceDemo = () => {
  const deviceInfo = useDevice();
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  const handleRefresh = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshCount(prev => prev + 1);
  };

  const handleSwipeLeft = () => {
    console.log('Swiped left!');
  };

  const handleSwipeRight = () => {
    console.log('Swiped right!');
  };

  return (
    <div className="device-demo">
      <h1>Device Detection Demo</h1>
      
      {/* Device Information Display */}
      <div className="device-info-panel">
        <h2>Current Device Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <strong>Device Type:</strong> {deviceInfo.deviceType}
          </div>
          <div className="info-item">
            <strong>Orientation:</strong> {deviceInfo.orientation}
          </div>
          <div className="info-item">
            <strong>Breakpoint:</strong> {deviceInfo.breakpoint}
          </div>
          <div className="info-item">
            <strong>Screen Size:</strong> {deviceInfo.screenWidth} × {deviceInfo.screenHeight}
          </div>
          <div className="info-item">
            <strong>Pixel Ratio:</strong> {deviceInfo.pixelRatio}
          </div>
          <div className="info-item">
            <strong>Touch Support:</strong> {deviceInfo.hasTouch ? 'Yes' : 'No'}
          </div>
          <div className="info-item">
            <strong>Vibration:</strong> {deviceInfo.hasVibration ? 'Yes' : 'No'}
          </div>
          <div className="info-item">
            <strong>Camera:</strong> {deviceInfo.hasCamera ? 'Yes' : 'No'}
          </div>
        </div>
      </div>

      {/* Device-Specific Rendering Example */}
      <div className="rendering-demo">
        <h2>Device-Specific Rendering</h2>
        
        <DeviceRender
          mobile={
            <div className="mobile-version">
              <h3>Mobile Version</h3>
              <p>This content is optimized for mobile devices with touch interactions.</p>
              <button 
                className="mobile-button"
                onClick={() => setBottomSheetOpen(true)}
              >
                Open Bottom Sheet
              </button>
            </div>
          }
          tablet={
            <div className="tablet-version">
              <h3>Tablet Version</h3>
              <p>This content is optimized for tablet devices with larger touch targets.</p>
              <div className="tablet-grid">
                <div className="tablet-card">Card 1</div>
                <div className="tablet-card">Card 2</div>
                <div className="tablet-card">Card 3</div>
              </div>
            </div>
          }
          desktop={
            <div className="desktop-version">
              <h3>Desktop Version</h3>
              <p>This content is optimized for desktop devices with mouse interactions.</p>
              <div className="desktop-grid">
                <div className="desktop-card hover-lift">Hover Card 1</div>
                <div className="desktop-card hover-lift">Hover Card 2</div>
                <div className="desktop-card hover-lift">Hover Card 3</div>
                <div className="desktop-card hover-lift">Hover Card 4</div>
              </div>
            </div>
          }
        />
      </div>

      {/* Responsive Rendering Example */}
      <div className="responsive-demo">
        <h2>Responsive Rendering</h2>
        
        <Responsive
          xs={<div className="xs-component">Extra Small Component</div>}
          sm={<div className="sm-component">Small Component</div>}
          md={<div className="md-component">Medium Component</div>}
          lg={<div className="lg-component">Large Component</div>}
          xl={<div className="xl-component">Extra Large Component</div>}
          mobile={<div className="mobile-component">Mobile Component</div>}
          tablet={<div className="tablet-component">Tablet Component</div>}
          desktop={<div className="desktop-component">Desktop Component</div>}
        />
      </div>

      {/* Capability-Based Rendering */}
      <div className="capability-demo">
        <h2>Capability-Based Rendering</h2>
        
        <CapabilityRender capability="touch" fallback={<p>Touch not supported</p>}>
          <div className="touch-demo">
            <h3>Touch Interactions Available</h3>
            <MobileSwipeableCard
              onSwipeLeft={handleSwipeLeft}
              onSwipeRight={handleSwipeRight}
            >
              <div className="swipeable-card">
                <p>Swipe this card left or right!</p>
                <small>Try swiping in different directions</small>
              </div>
            </MobileSwipeableCard>
          </div>
        </CapabilityRender>

        <CapabilityRender capability="vibration" fallback={<p>Vibration not supported</p>}>
          <div className="vibration-demo">
            <h3>Haptic Feedback Available</h3>
            <MobileHapticFeedback
              onPress={() => console.log('Pressed with haptic feedback!')}
              onSuccess={() => console.log('Success haptic!')}
              onError={() => console.log('Error haptic!')}
              onWarning={() => console.log('Warning haptic!')}
            >
              <button className="haptic-button">
                Press for Haptic Feedback
              </button>
            </MobileHapticFeedback>
          </div>
        </CapabilityRender>
      </div>

      {/* Mobile Components Demo */}
      <div className="mobile-components-demo">
        <h2>Mobile Components Demo</h2>
        
        <MobilePullToRefresh onRefresh={handleRefresh}>
          <div className="refresh-content">
            <h3>Pull to Refresh Demo</h3>
            <p>Pull down from the top to refresh this content.</p>
            <p>Refresh count: {refreshCount}</p>
            <div className="refresh-items">
              <div className="refresh-item">Item 1</div>
              <div className="refresh-item">Item 2</div>
              <div className="refresh-item">Item 3</div>
              <div className="refresh-item">Item 4</div>
              <div className="refresh-item">Item 5</div>
            </div>
          </div>
        </MobilePullToRefresh>
      </div>

      {/* Bottom Sheet */}
      <MobileBottomSheet 
        isOpen={bottomSheetOpen} 
        onClose={() => setBottomSheetOpen(false)}
        title="Mobile Bottom Sheet"
      >
        <div className="bottom-sheet-content">
          <p>This is a mobile bottom sheet component.</p>
          <p>You can swipe down to close it or tap the X button.</p>
          <button 
            className="bottom-sheet-button"
            onClick={() => setBottomSheetOpen(false)}
          >
            Close Sheet
          </button>
        </div>
      </MobileBottomSheet>

      {/* CSS Classes Demo */}
      <div className="css-classes-demo">
        <h2>CSS Classes Demo</h2>
        
        <div className="visibility-demo">
          <div className="mobile-only">This is only visible on mobile</div>
          <div className="tablet-only">This is only visible on tablet</div>
          <div className="desktop-only">This is only visible on desktop</div>
          <div className="portrait-only">This is only visible in portrait</div>
          <div className="landscape-only">This is only visible in landscape</div>
        </div>

        <div className="breakpoint-demo">
          <div className="xs-only">Extra Small Only</div>
          <div className="sm-only">Small Only</div>
          <div className="md-only">Medium Only</div>
          <div className="lg-only">Large Only</div>
          <div className="xl-only">Extra Large Only</div>
          <div className="2xl-only">2XL Only</div>
        </div>
      </div>
    </div>
  );
};

export default DeviceDemo;
