import React from 'react';
import { useDevice } from '../contexts/DeviceContext';
import { 
  useResponsiveCalculations, 
  useOrientationChange,
  useResponsiveValue,
  useResponsiveStyles,
  useResponsiveClasses 
} from '../utils/deviceDetection';
import { 
  calculateFontSize, 
  calculateSpacing, 
  calculateContainerWidth,
  useResponsiveCalculation 
} from '../utils/responsiveCalculations';
import './ResponsiveCalculationsDemo.css';

const ResponsiveCalculationsDemo = () => {
  const deviceInfo = useDevice();
  const responsiveValues = useResponsiveCalculations();
  const orientationInfo = useOrientationChange();

  // Example responsive values
  const fontSize = useResponsiveValue({
    mobile: '14px',
    tablet: '16px',
    desktop: '18px',
    default: '16px'
  });

  const containerWidth = useResponsiveValue({
    mobile: '95%',
    tablet: '85%',
    desktop: '70%',
    default: '80%'
  });

  // Example responsive styles
  const cardStyles = useResponsiveStyles({
    base: { 
      padding: '16px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    mobile: { 
      padding: '12px',
      borderRadius: '6px'
    },
    tablet: { 
      padding: '20px',
      borderRadius: '10px'
    },
    desktop: { 
      padding: '24px',
      borderRadius: '12px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
    },
    portrait: {
      marginBottom: '16px'
    },
    landscape: {
      marginBottom: '8px'
    }
  });

  // Example responsive classes
  const cardClasses = useResponsiveClasses({
    base: 'responsive-card',
    mobile: 'mobile-card',
    tablet: 'tablet-card',
    desktop: 'desktop-card',
    portrait: 'portrait-card',
    landscape: 'landscape-card'
  });

  // Example responsive calculation
  const calculatedFontSize = useResponsiveCalculation(() => 
    calculateFontSize(16, { 
      minValue: 12, 
      maxValue: 24 
    })
  );

  const calculatedSpacing = useResponsiveCalculation(() => 
    calculateSpacing(16, { 
      minValue: 8, 
      maxValue: 32 
    })
  );

  const calculatedContainerWidth = useResponsiveCalculation(() => 
    calculateContainerWidth(85, { 
      minValue: 60, 
      maxValue: 95 
    })
  );

  return (
    <div className="responsive-calculations-demo">
      <h2>Responsive Calculations Demo</h2>
      
      {/* Device Information */}
      <div className="info-section">
        <h3>Device Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Device Type:</strong> {deviceInfo.deviceType}
          </div>
          <div className="info-item">
            <strong>Orientation:</strong> {orientationInfo.orientation}
          </div>
          <div className="info-item">
            <strong>Screen Size:</strong> {deviceInfo.screenWidth} x {deviceInfo.screenHeight}
          </div>
          <div className="info-item">
            <strong>Pixel Ratio:</strong> {deviceInfo.pixelRatio}
          </div>
          <div className="info-item">
            <strong>Breakpoint:</strong> {deviceInfo.breakpoint}
          </div>
          <div className="info-item">
            <strong>Touch Support:</strong> {deviceInfo.hasTouch ? 'Yes' : 'No'}
          </div>
        </div>
      </div>

      {/* Responsive Values */}
      <div className="info-section">
        <h3>Responsive Values</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Font Size:</strong> {fontSize}
          </div>
          <div className="info-item">
            <strong>Container Width:</strong> {containerWidth}
          </div>
          <div className="info-item">
            <strong>Calculated Font Size:</strong> {calculatedFontSize}
          </div>
          <div className="info-item">
            <strong>Calculated Spacing:</strong> {calculatedSpacing}
          </div>
          <div className="info-item">
            <strong>Calculated Container Width:</strong> {calculatedContainerWidth}
          </div>
        </div>
      </div>

      {/* Responsive Calculations */}
      <div className="info-section">
        <h3>Responsive Calculations</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Base Font Size:</strong> {responsiveValues.fontSize.base}px
          </div>
          <div className="info-item">
            <strong>Large Font Size:</strong> {responsiveValues.fontSize.lg}px
          </div>
          <div className="info-item">
            <strong>Medium Spacing:</strong> {responsiveValues.spacing.md}px
          </div>
          <div className="info-item">
            <strong>Large Spacing:</strong> {responsiveValues.spacing.lg}px
          </div>
          <div className="info-item">
            <strong>Grid Columns:</strong> {responsiveValues.grid.columns}
          </div>
          <div className="info-item">
            <strong>Touch Target:</strong> {responsiveValues.device.touchTarget}px
          </div>
        </div>
      </div>

      {/* Demo Cards */}
      <div className="demo-cards">
        <h3>Responsive Cards</h3>
        <div className="cards-container">
          <div 
            className={`demo-card ${cardClasses}`}
            style={cardStyles}
          >
            <h4>Responsive Card 1</h4>
            <p>This card demonstrates responsive styling with calculated values.</p>
            <div className="card-metrics">
              <span>Font: {calculatedFontSize}</span>
              <span>Spacing: {calculatedSpacing}</span>
            </div>
          </div>

          <div 
            className={`demo-card ${cardClasses}`}
            style={{
              ...cardStyles,
              width: calculatedContainerWidth
            }}
          >
            <h4>Responsive Card 2</h4>
            <p>This card shows dynamic width calculation based on screen size.</p>
            <div className="card-metrics">
              <span>Width: {calculatedContainerWidth}</span>
              <span>Orientation: {orientationInfo.orientation}</span>
            </div>
          </div>

          <div 
            className={`demo-card ${cardClasses}`}
            style={{
              ...cardStyles,
              fontSize: calculatedFontSize,
              padding: calculatedSpacing
            }}
          >
            <h4>Responsive Card 3</h4>
            <p>This card uses calculated font size and spacing values.</p>
            <div className="card-metrics">
              <span>Device: {deviceInfo.deviceType}</span>
              <span>Breakpoint: {deviceInfo.breakpoint}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Orientation Change Indicator */}
      {orientationInfo.oldOrientation && (
        <div className="orientation-change-indicator">
          <h3>Orientation Changed!</h3>
          <p>
            From {orientationInfo.oldOrientation} to {orientationInfo.orientation}
            <br />
            <small>Timestamp: {new Date(orientationInfo.timestamp).toLocaleTimeString()}</small>
          </p>
        </div>
      )}

      {/* CSS Variables Display */}
      <div className="info-section">
        <h3>CSS Custom Properties</h3>
        <div className="css-variables">
          <div className="variable-item">
            <code>--font-size-base:</code> {getComputedStyle(document.documentElement).getPropertyValue('--font-size-base')}
          </div>
          <div className="variable-item">
            <code>--spacing-md:</code> {getComputedStyle(document.documentElement).getPropertyValue('--spacing-md')}
          </div>
          <div className="variable-item">
            <code>--container-width-eighty-five:</code> {getComputedStyle(document.documentElement).getPropertyValue('--container-width-eighty-five')}
          </div>
          <div className="variable-item">
            <code>--grid-columns:</code> {getComputedStyle(document.documentElement).getPropertyValue('--grid-columns')}
          </div>
          <div className="variable-item">
            <code>--touch-target:</code> {getComputedStyle(document.documentElement).getPropertyValue('--touch-target')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResponsiveCalculationsDemo;
