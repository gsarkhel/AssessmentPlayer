import React from 'react';

// Device Detection and Responsive Calculations
// Comprehensive device detection system with responsive value calculations

class DeviceDetector {
  constructor() {
    this.userAgent = navigator.userAgent;
    this.screen = window.screen;
    this.deviceInfo = this.getAllInfo();
    this.responsiveValues = this.calculateResponsiveValues();
    
    this.setupOrientationChangeListener();
    this.setupEventListeners();
  }

  // Device Detection Methods (as described in document)
  
  Android() {
    return this.userAgent.match(/Android/i) ? true : false;
  }

  iOS() {
    return this.userAgent.match(/iPhone|iPad|iPod|Mac/i) ? true : false;
  }

  iPhone() {
    return this.userAgent.match(/iPhone/i) ? true : false;
  }

  iPad() {
    return this.userAgent.match(/iPad/i) ? true : false;
  }

  MobileDevice() {
    return this.AndroidPhone() || this.iPhone() ? true : false;
  }

  AndroidPhone() {
    const userAgent = this.userAgent.toLowerCase();
    return (userAgent.search("android") > -1) && (userAgent.search("mobile") > -1);
  }

  AndroidTablet() {
    const userAgent = this.userAgent.toLowerCase();
    return (userAgent.search("android") > -1) && !(userAgent.search("mobile") > -1);
  }

  Firefox() {
    return this.userAgent.toLowerCase().indexOf('firefox') > -1 ? true : false;
  }

  Chrome() {
    return this.userAgent.toLowerCase().indexOf('chrome') > -1 ? true : false;
  }

  Safari() {
    return this.userAgent.toLowerCase().indexOf('safari') > -1 && !this.Chrome() ? true : false;
  }

  Edge() {
    return this.userAgent.toLowerCase().indexOf('edge') > -1 ? true : false;
  }

  Opera() {
    return this.userAgent.toLowerCase().indexOf('opera') > -1 ? true : false;
  }

  // Enhanced device detection methods
  getDeviceType() {
    try {
      if (this.MobileDevice()) return 'mobile';
      if (this.iPad() || this.AndroidTablet()) return 'tablet';
      return 'desktop';
    } catch (error) {
      console.warn('Error getting device type:', error);
      return 'desktop';
    }
  }

  getBreakpoint() {
    try {
      const width = window.innerWidth || 1920;
      
      if (width >= 2560) return '3xl';
      if (width >= 1920) return '2xl';
      if (width >= 1536) return 'xl';
      if (width >= 1280) return 'lg';
      if (width >= 1024) return 'md';
      if (width >= 768) return 'sm';
      return 'xs';
    } catch (error) {
      console.warn('Error getting breakpoint:', error);
      return 'lg';
    }
  }

  getOrientation() {
    try {
      if (window.screen && window.screen.orientation && window.screen.orientation.type) {
        return {
          type: window.screen.orientation.type,
          angle: window.screen.orientation.angle || 0
        };
      }
    } catch (error) {
      console.warn('Screen Orientation API not available:', error);
    }
    
    // Fallback: determine orientation based on window dimensions
    const isPortrait = window.innerHeight > window.innerWidth;
    return {
      type: isPortrait ? 'portrait' : 'landscape',
      angle: isPortrait ? 0 : 90
    };
  }

  getOrientationClass() {
    const orientation = this.getOrientation();
    return orientation && orientation.type ? orientation.type : 'portrait';
  }

  getScreenSize() {
    try {
      return {
        width: window.innerWidth || 1920,
        height: window.innerHeight || 1080,
        pixelRatio: window.devicePixelRatio || 1,
        colorDepth: window.screen && window.screen.colorDepth ? window.screen.colorDepth : 24
      };
    } catch (error) {
      console.warn('Error getting screen size:', error);
      return {
        width: 1920,
        height: 1080,
        pixelRatio: 1,
        colorDepth: 24
      };
    }
  }

  getAllInfo() {
    try {
      return {
        deviceType: this.getDeviceType(),
        breakpoint: this.getBreakpoint(),
        orientation: this.getOrientation(),
        screenSize: this.getScreenSize(),
        userAgent: this.userAgent,
        isAndroid: this.Android(),
        isIOS: this.iOS(),
        isIPhone: this.iPhone(),
        isIPad: this.iPad(),
        isMobile: this.MobileDevice(),
        isAndroidPhone: this.AndroidPhone(),
        isAndroidTablet: this.AndroidTablet(),
        isFirefox: this.Firefox(),
        isChrome: this.Chrome(),
        isSafari: this.Safari(),
        isEdge: this.Edge(),
        isOpera: this.Opera()
      };
    } catch (error) {
      console.error('Error getting device info:', error);
      // Return fallback values
      return {
        deviceType: 'desktop',
        breakpoint: 'lg',
        orientation: { type: 'landscape', angle: 0 },
        screenSize: { width: 1920, height: 1080, pixelRatio: 1, colorDepth: 24 },
        userAgent: this.userAgent,
        isAndroid: false,
        isIOS: false,
        isIPhone: false,
        isIPad: false,
        isMobile: false,
        isAndroidPhone: false,
        isAndroidTablet: false,
        isFirefox: false,
        isChrome: false,
        isSafari: false,
        isEdge: false,
        isOpera: false
      };
    }
  }

  // Responsive value calculations (as described in document)
  calculateResponsiveValues() {
    const { width, height, pixelRatio } = this.getScreenSize();
    const { deviceType } = this.getAllInfo();
    const orientation = this.getOrientation();
    
    const baseFontSize = Math.max(12, Math.min(24, width / 100));
    const baseSpacing = Math.max(4, Math.min(32, width / 50));
    
    // Safely get orientation type with fallback
    const orientationType = orientation && orientation.type ? orientation.type : 'portrait';
    const orientationMultiplier = orientationType === 'portrait' ? 1 : 0.8;
    const deviceMultiplier = deviceType === 'mobile' ? 0.9 : deviceType === 'tablet' ? 1.1 : 1.3;
    
    return {
      fontSize: {
        xs: Math.round(baseFontSize * 0.75 * orientationMultiplier * deviceMultiplier),
        sm: Math.round(baseFontSize * 0.875 * orientationMultiplier * deviceMultiplier),
        base: Math.round(baseFontSize * orientationMultiplier * deviceMultiplier),
        lg: Math.round(baseFontSize * 1.125 * orientationMultiplier * deviceMultiplier),
        xl: Math.round(baseFontSize * 1.25 * orientationMultiplier * deviceMultiplier),
        '2xl': Math.round(baseFontSize * 1.5 * orientationMultiplier * deviceMultiplier),
        '3xl': Math.round(baseFontSize * 1.875 * orientationMultiplier * deviceMultiplier),
        '4xl': Math.round(baseFontSize * 2.25 * orientationMultiplier * deviceMultiplier)
      },
      spacing: {
        xs: Math.round(baseSpacing * 0.25),
        sm: Math.round(baseSpacing * 0.5),
        md: Math.round(baseSpacing),
        lg: Math.round(baseSpacing * 1.5),
        xl: Math.round(baseSpacing * 2),
        '2xl': Math.round(baseSpacing * 3)
      },
      containerWidth: {
        sixty: Math.min(60, Math.max(40, width / 20)),
        seventy: Math.min(70, Math.max(50, width / 15)),
        eightyFive: Math.min(85, Math.max(65, width / 12)),
        ninety: Math.min(90, Math.max(75, width / 10))
      },
      gridColumns: this.calculateGridColumns(width),
      touchTarget: Math.max(44, Math.min(60, width / 10)),
      aspectRatio: this.calculateAspectRatio(width, height)
    };
  }

  calculateGridColumns(width) {
    if (width >= 1536) return 6;
    if (width >= 1280) return 5;
    if (width >= 1024) return 4;
    if (width >= 768) return 3;
    if (width >= 640) return 2;
    return 1;
  }

  calculateAspectRatio(width, height) {
    return width / height;
  }

  // Event handling setup
  setupOrientationChangeListener() {
    // Modern Screen Orientation API
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener('change', () => {
        this.handleOrientationChange();
      });
    }
    
    // Fallback orientation change listener
    window.addEventListener('orientationchange', () => {
      this.handleOrientationChange();
    });
  }

  setupEventListeners() {
    // Window resize listener with debouncing
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 100);
    });

    // Device change listener
    window.addEventListener('devicechange', () => {
      this.handleDeviceChange();
    });
  }

  handleOrientationChange() {
    // Update device info
    this.deviceInfo = this.getAllInfo();
    this.responsiveValues = this.calculateResponsiveValues();
    
    // Dispatch custom event
    this.dispatchOrientationChangeEvent();
    
    // Update CSS variables
    this.updateCSSVariables();
    
    console.log('Orientation changed:', this.deviceInfo.orientation);
  }

  handleResize() {
    // Update device info
    this.deviceInfo = this.getAllInfo();
    this.responsiveValues = this.calculateResponsiveValues();
    
    // Dispatch custom event
    this.dispatchResizeEvent();
    
    // Update CSS variables
    this.updateCSSVariables();
    
    console.log('Window resized:', this.deviceInfo.screenSize);
  }

  handleDeviceChange() {
    // Update device info
    this.deviceInfo = this.getAllInfo();
    this.responsiveValues = this.calculateResponsiveValues();
    
    // Dispatch custom event
    this.dispatchDeviceChangeEvent();
    
    // Update CSS variables
    this.updateCSSVariables();
    
    console.log('Device changed:', this.deviceInfo);
  }

  // Event dispatching
  dispatchOrientationChangeEvent() {
    const event = new CustomEvent('orientationChange', {
      detail: {
        orientation: this.deviceInfo.orientation,
        deviceInfo: this.deviceInfo,
        responsiveValues: this.responsiveValues
      }
    });
    window.dispatchEvent(event);
  }

  dispatchResizeEvent() {
    const event = new CustomEvent('deviceResize', {
      detail: {
        screenSize: this.deviceInfo.screenSize,
        deviceInfo: this.deviceInfo,
        responsiveValues: this.responsiveValues
      }
    });
    window.dispatchEvent(event);
  }

  dispatchDeviceChangeEvent() {
    const event = new CustomEvent('deviceChange', {
      detail: {
        deviceInfo: this.deviceInfo,
        responsiveValues: this.responsiveValues
      }
    });
    window.dispatchEvent(event);
  }

  // CSS variable updates
  updateCSSVariables() {
    const root = document.documentElement;
    const { fontSize, spacing, containerWidth } = this.responsiveValues;
    
    // Update font size variables
    Object.entries(fontSize).forEach(([size, value]) => {
      root.style.setProperty(`--font-size-${size}`, `${value}px`);
    });
    
    // Update spacing variables
    Object.entries(spacing).forEach(([size, value]) => {
      root.style.setProperty(`--spacing-${size}`, `${value}px`);
    });
    
    // Update container width variables
    Object.entries(containerWidth).forEach(([size, value]) => {
      root.style.setProperty(`--container-width-${size}`, `${value}%`);
    });
    
    // Update other responsive variables
    root.style.setProperty('--grid-columns', this.responsiveValues.gridColumns);
    root.style.setProperty('--touch-target', `${this.responsiveValues.touchTarget}px`);
    root.style.setProperty('--aspect-ratio', this.responsiveValues.aspectRatio);
  }

  // Getter methods for easy access
  getResponsiveValues() {
    return this.responsiveValues;
  }

  getFontSize(size = 'base') {
    return this.responsiveValues.fontSize[size] || this.responsiveValues.fontSize.base;
  }

  getSpacing(size = 'md') {
    return this.responsiveValues.spacing[size] || this.responsiveValues.spacing.md;
  }

  getContainerWidth(size = 'eightyFive') {
    return this.responsiveValues.containerWidth[size] || this.responsiveValues.containerWidth.eightyFive;
  }

  getGridColumns() {
    return this.responsiveValues.gridColumns;
  }

  getTouchTarget() {
    return this.responsiveValues.touchTarget;
  }

  getAspectRatio() {
    return this.responsiveValues.aspectRatio;
  }

  // Utility methods
  isMobileDevice() {
    return this.MobileDevice();
  }

  isTabletDevice() {
    return this.iPad() || this.AndroidTablet();
  }

  isDesktopDevice() {
    return !this.isMobileDevice() && !this.isTabletDevice();
  }

  isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  isHighDPIDisplay() {
    return window.devicePixelRatio > 2;
  }

  isRetinaDisplay() {
    return window.devicePixelRatio > 1;
  }

  // Force update method
  forceUpdate() {
    this.deviceInfo = this.getAllInfo();
    this.responsiveValues = this.calculateResponsiveValues();
    this.updateCSSVariables();
  }
}

// Create singleton instance
const deviceDetector = new DeviceDetector();

// Export the instance and class
export default deviceDetector;

// Export individual methods for backward compatibility
export const {
  Android,
  iOS,
  iPhone,
  iPad,
  MobileDevice,
  AndroidPhone,
  AndroidTablet,
  Firefox,
  Chrome,
  Safari,
  Edge,
  Opera,
  getDeviceType,
  getBreakpoint,
  getOrientation,
  getOrientationClass,
  getScreenSize,
  getAllInfo,
  getResponsiveValues,
  getFontSize,
  getSpacing,
  getContainerWidth,
  getGridColumns,
  getTouchTarget,
  getAspectRatio,
  isMobileDevice,
  isTabletDevice,
  isDesktopDevice,
  isTouchDevice,
  isHighDPIDisplay,
  isRetinaDisplay,
  forceUpdate
} = deviceDetector;
