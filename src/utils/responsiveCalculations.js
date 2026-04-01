import React from 'react';
import deviceDetector from './deviceDetection';

// Responsive Calculations Utility
// Provides code-based responsive calculations for dynamic styling
// Handles orientation changes and device-specific adjustments

// Calculate responsive value based on screen size and device type
export const calculateResponsiveValue = (baseValue, options = {}) => {
  const { width, height, pixelRatio } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  const { orientation } = deviceDetector.getOrientation();
  
  let calculatedValue = baseValue;
  
  // Apply device-specific multipliers
  const deviceMultipliers = {
    mobile: 0.8,
    tablet: 1.0,
    desktop: 1.2,
    largeDesktop: 1.4,
    xlDesktop: 1.6
  };
  
  calculatedValue *= deviceMultipliers[deviceType] || 1.0;
  
  // Apply orientation adjustment
  if (orientation === 'portrait') {
    calculatedValue *= 0.9;
  }
  
  // Apply screen size adjustment
  const screenSizeMultiplier = Math.min(width / 1920, height / 1080);
  calculatedValue *= screenSizeMultiplier;
  
  // Apply options
  const { minValue = 0.5, maxValue = 5, round = true } = options;
  calculatedValue = Math.max(minValue, Math.min(maxValue, calculatedValue));
  
  return round ? Math.round(calculatedValue) : calculatedValue;
};

// Calculate responsive font size
export const calculateFontSize = (baseSize, options = {}) => {
  const { width, height } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  
  let fontSize = baseSize;
  
  // Device-specific font scaling
  const deviceFontMultipliers = {
    mobile: 0.9,
    tablet: 1.0,
    desktop: 1.1,
    largeDesktop: 1.2,
    xlDesktop: 1.3
  };
  
  fontSize *= deviceFontMultipliers[deviceType] || 1.0;
  
  // Screen size adjustment
  const screenRatio = Math.min(width / 1920, height / 1080);
  fontSize *= screenRatio;
  
  // Apply options
  const { minSize = 12, maxSize = 48, unit = 'px' } = options;
  fontSize = Math.max(minSize, Math.min(maxSize, fontSize));
  
  return `${fontSize}${unit}`;
};

// Calculate responsive spacing
export const calculateSpacing = (baseSpacing, options = {}) => {
  const { width } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  
  let spacing = baseSpacing;
  
  // Device-specific spacing
  const deviceSpacingMultipliers = {
    mobile: 0.8,
    tablet: 1.0,
    desktop: 1.2,
    largeDesktop: 1.4,
    xlDesktop: 1.6
  };
  
  spacing *= deviceSpacingMultipliers[deviceType] || 1.0;
  
  // Screen width adjustment
  const widthRatio = width / 1920;
  spacing *= widthRatio;
  
  // Apply options
  const { minSpacing = 4, maxSpacing = 64, unit = 'px' } = options;
  spacing = Math.max(minSpacing, Math.min(maxSpacing, spacing));
  
  return `${spacing}${unit}`;
};

// Calculate responsive container width
export const calculateContainerWidth = (baseWidth, options = {}) => {
  const { width } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  
  let containerWidth = baseWidth;
  
  // Device-specific container adjustments
  const deviceContainerMultipliers = {
    mobile: 0.95,
    tablet: 0.9,
    desktop: 0.85,
    largeDesktop: 0.8,
    xlDesktop: 0.75
  };
  
  containerWidth *= deviceContainerMultipliers[deviceType] || 0.9;
  
  // Screen width adjustment
  const maxWidth = Math.min(width * containerWidth, 1200);
  
  // Apply options
  const { minWidth = 320, maxWidth: maxContainerWidth = 1200, unit = 'px' } = options;
  const finalWidth = Math.max(minWidth, Math.min(maxContainerWidth, maxWidth));
  
  return `${finalWidth}${unit}`;
};

// Calculate responsive grid columns
export const calculateGridColumns = (baseColumns, options = {}) => {
  const { width } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  
  let columns = baseColumns;
  
  // Device-specific column adjustments
  const deviceColumnMultipliers = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
    largeDesktop: 4,
    xlDesktop: 5
  };
  
  columns = deviceColumnMultipliers[deviceType] || columns;
  
  // Screen width adjustments
  if (width < 480) columns = 1;
  else if (width < 768) columns = 2;
  else if (width < 1024) columns = 3;
  else if (width < 1440) columns = 4;
  else columns = 5;
  
  // Apply options
  const { minColumns = 1, maxColumns = 6 } = options;
  columns = Math.max(minColumns, Math.min(maxColumns, columns));
  
  return columns;
};

// Calculate responsive touch target size
export const calculateTouchTarget = (baseSize, options = {}) => {
  const { deviceType } = deviceDetector.getAllInfo();
  
  let touchTarget = baseSize;
  
  // Device-specific touch target adjustments
  const deviceTouchMultipliers = {
    mobile: 1.2,
    tablet: 1.1,
    desktop: 1.0,
    largeDesktop: 1.0,
    xlDesktop: 1.0
  };
  
  touchTarget *= deviceTouchMultipliers[deviceType] || 1.0;
  
  // Minimum touch target size
  const minTouchTarget = 44;
  touchTarget = Math.max(minTouchTarget, touchTarget);
  
  // Apply options
  const { maxSize = 80, unit = 'px' } = options;
  touchTarget = Math.min(maxSize, touchTarget);
  
  return `${touchTarget}${unit}`;
};

// Calculate responsive aspect ratio
export const calculateAspectRatio = (baseRatio, options = {}) => {
  const { width, height } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  const { orientation } = deviceDetector.getOrientation();
  
  let ratio = baseRatio;
  
  // Device-specific aspect ratio adjustments
  const deviceRatioMultipliers = {
    mobile: 0.8,
    tablet: 0.9,
    desktop: 1.0,
    largeDesktop: 1.1,
    xlDesktop: 1.2
  };
  
  ratio *= deviceRatioMultipliers[deviceType] || 1.0;
  
  // Orientation adjustment
  if (orientation === 'portrait') {
    ratio *= 1.1;
  }
  
  return ratio;
};

// Calculate responsive viewport units
export const calculateViewportUnit = (baseValue = 1, unit = 'vw', options = {}) => {
  const { width, height } = deviceDetector.getScreenSize();
  const { orientation } = deviceDetector.getOrientation();
  
  let calculatedValue = baseValue;
  
  // Adjust based on viewport size
  if (unit === 'vw') {
    calculatedValue *= (width / 1000);
  } else if (unit === 'vh') {
    calculatedValue *= (height / 1000);
  }
  
  // Apply orientation adjustment
  if (orientation === 'landscape') {
    calculatedValue *= 0.8;
  }
  
  // Apply options
  const { minValue = 0.5, maxValue = 5 } = options;
  calculatedValue = Math.max(minValue, Math.min(maxValue, calculatedValue));
  
  return `${calculatedValue}${unit}`;
};

// Calculate responsive breakpoint values
export const calculateBreakpointValue = (values = {}, options = {}) => {
  const { width } = deviceDetector.getScreenSize();
  const { deviceType } = deviceDetector.getAllInfo();
  
  let value = values.default || 0;
  
  // Determine breakpoint based on width
  let breakpoint = 'mobile';
  if (width >= 1440) breakpoint = 'xlDesktop';
  else if (width >= 1200) breakpoint = 'largeDesktop';
  else if (width >= 1024) breakpoint = 'desktop';
  else if (width >= 768) breakpoint = 'tablet';
  else breakpoint = 'mobile';
  
  // Get value for current breakpoint
  if (values[breakpoint] !== undefined) {
    value = values[breakpoint];
  } else if (values[deviceType] !== undefined) {
    value = values[deviceType];
  }
  
  return value;
};

// Calculate responsive CSS custom properties
export const calculateCSSVariables = () => {
  const { width, height, pixelRatio } = deviceDetector.getScreenSize();
  const { orientation } = deviceDetector.getOrientation();
  const { deviceType } = deviceDetector.getAllInfo();
  
  const baseFontSize = Math.max(12, Math.min(24, width / 100));
  const baseSpacing = Math.max(4, Math.min(32, width / 50));
  
  const orientationMultiplier = orientation === 'portrait' ? 1 : 0.8;
  const deviceMultiplier = deviceType === 'mobile' ? 0.9 : deviceType === 'tablet' ? 1.1 : 1.3;
  
  return {
    '--font-size-xs': `${Math.round(baseFontSize * 0.75 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-sm': `${Math.round(baseFontSize * 0.875 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-base': `${Math.round(baseFontSize * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-lg': `${Math.round(baseFontSize * 1.125 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-xl': `${Math.round(baseFontSize * 1.25 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-2xl': `${Math.round(baseFontSize * 1.5 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-3xl': `${Math.round(baseFontSize * 1.875 * orientationMultiplier * deviceMultiplier)}px`,
    '--font-size-4xl': `${Math.round(baseFontSize * 2.25 * orientationMultiplier * deviceMultiplier)}px`,
    
    '--spacing-xs': `${Math.round(baseSpacing * 0.25)}px`,
    '--spacing-sm': `${Math.round(baseSpacing * 0.5)}px`,
    '--spacing-md': `${Math.round(baseSpacing)}px`,
    '--spacing-lg': `${Math.round(baseSpacing * 1.5)}px`,
    '--spacing-xl': `${Math.round(baseSpacing * 2)}px`,
    '--spacing-2xl': `${Math.round(baseSpacing * 3)}px`,
    
    '--container-width-sixty': `${Math.min(60, Math.max(40, width / 20))}%`,
    '--container-width-seventy': `${Math.min(70, Math.max(50, width / 15))}%`,
    '--container-width-eighty-five': `${Math.min(85, Math.max(65, width / 12))}%`
  };
};

// Apply responsive CSS variables to document
export const applyResponsiveCSSVariables = () => {
  const cssVariables = calculateCSSVariables();
  const root = document.documentElement;
  
  Object.entries(cssVariables).forEach(([property, value]) => {
    root.style.setProperty(property, value);
  });
};

// Dynamic menu height calculation (as described in document)
export const calculateMenuHeight = () => {
  const headerWidth = document.querySelector('.header_new')?.offsetWidth || window.innerWidth;
  const menuHeight = Math.round((headerWidth * 8) / 16) + 10;
  
  return menuHeight;
};

// Update menu height and scrollbar
export const updateMenuHeight = () => {
  const menuHeight = calculateMenuHeight();
  const menuElement = document.querySelector('.menu_items');
  
  if (menuElement) {
    menuElement.style.height = `${menuHeight}px`;
    
    // Update custom scrollbar if present
    if (menuElement.classList.contains('mCustomScrollbar')) {
      // Trigger scrollbar update
      const event = new Event('resize');
      window.dispatchEvent(event);
    } else {
      // Initialize custom scrollbar
      if (window.mCustomScrollbar) {
        window.mCustomScrollbar(menuElement, {
          scrollButtons: { enable: true },
          theme: 'dark-thick',
          mouseWheelPixels: 200
        });
      }
    }
  }
};

// Responsive element updates (as described in document)
export const updateResponsiveElements = () => {
  const windowWidth = window.innerWidth;
  const wrapperWidth = Math.min(windowWidth * 0.9, 1200);
  const contentWidth = Math.min(wrapperWidth * 0.95, 1000);
  
  // Update wrapper dimensions
  const wrapperElement = document.querySelector('.wrapper');
  if (wrapperElement) {
    wrapperElement.style.width = `${wrapperWidth}px`;
  }
  
  // Update content area
  const contentElement = document.querySelector('.contentAreaFrame');
  if (contentElement) {
    contentElement.style.width = `${contentWidth}px`;
  }
  
  // Update menu height
  updateMenuHeight();
};

// Orientation change handler (as described in document)
export const handleOrientationChange = () => {
  // Recalculate element positions
  const moduleIndexHeader = document.querySelector('.module_index_header');
  const coursePlus = document.querySelector('.course_plus');
  
  if (moduleIndexHeader && coursePlus) {
    const tmpToolVal = ((window.innerWidth - moduleIndexHeader.offsetWidth) / 2) - 100;
    
    if (!deviceDetector.isMobileDevice()) {
      coursePlus.style.left = `${moduleIndexHeader.offsetWidth + tmpToolVal}px`;
      coursePlus.style.zIndex = '9999';
      coursePlus.style.position = 'absolute';
      coursePlus.style.top = `${(moduleIndexHeader.offsetHeight / 2) - (coursePlus.offsetHeight / 2)}px`;
    }
  }
  
  // Update menu heights
  updateMenuHeight();
  
  // Update responsive elements
  updateResponsiveElements();
};

// React hook for responsive calculations
export const useResponsiveCalculation = (calculation, dependencies = []) => {
  const [value, setValue] = React.useState(() => calculation());
  
  React.useEffect(() => {
    const updateValue = () => setValue(calculation());
    
    updateValue();
    window.addEventListener('resize', updateValue);
    window.addEventListener('orientationchange', updateValue);
    
    return () => {
      window.removeEventListener('resize', updateValue);
      window.removeEventListener('orientationchange', updateValue);
    };
  }, dependencies);
  
  return value;
};

// Export all calculation functions
export default {
  calculateResponsiveValue,
  calculateFontSize,
  calculateSpacing,
  calculateContainerWidth,
  calculateGridColumns,
  calculateTouchTarget,
  calculateAspectRatio,
  calculateViewportUnit,
  calculateBreakpointValue,
  calculateCSSVariables,
  applyResponsiveCSSVariables,
  useResponsiveCalculation,
  calculateMenuHeight,
  updateMenuHeight,
  updateResponsiveElements,
  handleOrientationChange
};
