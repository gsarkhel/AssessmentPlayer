import React from 'react';

// Wrapper Manager Utility
// Handles wrapper width, height, and orientation changes
// Provides responsive breakpoint management
// Includes dynamic resizing capabilities

class WrapperManager {
  constructor() {
    this.breakpoints = {
      mobile: 480,
      tablet: 768,
      desktop: 1024,
      largeDesktop: 1200,
      xlDesktop: 1440
    };
    
    this.currentBreakpoint = this.getCurrentBreakpoint();
    this.orientation = this.getOrientation();
    this.wrapperConfig = this.getWrapperConfig();
    
    this.setupEventListeners();
  }

  // Get current breakpoint
  getCurrentBreakpoint() {
    const width = window.innerWidth;
    
    if (width < this.breakpoints.mobile) return 'mobile';
    if (width < this.breakpoints.tablet) return 'tablet';
    if (width < this.breakpoints.desktop) return 'desktop';
    if (width < this.breakpoints.largeDesktop) return 'largeDesktop';
    return 'xlDesktop';
  }

  // Get current orientation
  getOrientation() {
    if (window.screen && window.screen.orientation) {
      return window.screen.orientation.type;
    }
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }

  // Calculate scale factor based on screen size and orientation
  calculateScaleFactor() {
    // If custom scale is set, use it
    if (this.customScale !== null && this.customScale !== undefined) {
      return Math.max(0.1, Math.min(3.0, this.customScale));
    }

    // If scaling is disabled, return 1
    if (this.scalingEnabled === false) {
      return 1;
    }

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    // If screen width is 800px or less, disable scaling and use responsive behavior
    if (screenWidth <= 800) {
      return 1; // No scaling, let responsive CSS handle it
    }
    
    // For desktop screens greater than 1024px, disable scaling
    if (screenWidth > 1024) {
      return 1; // No scaling for desktop screens > 1024px
    }
    
    // Calculate scale based on available space and content size
    const contentWidth = 1200; // Target content width
    const contentHeight = 800; // Target content height
    
    // Calculate available space (accounting for margins and padding)
    const availableWidth = screenWidth - 80; // 40px margin on each side
    const availableHeight = screenHeight - 120; // 60px margin top/bottom
    
    // Calculate scale factors for width and height
    const widthScale = availableWidth / contentWidth;
    const heightScale = availableHeight / contentHeight;
    
    // Use the smaller scale factor to ensure content fits in both dimensions
    // Add some smoothing to prevent jerky transitions
    let scaleFactor = Math.min(widthScale, heightScale);
    
    // Apply smoothing to prevent sudden jumps
    if (this.lastScaleFactor !== undefined) {
      const maxChange = 0.05; // Maximum change per update
      const scaleDiff = scaleFactor - this.lastScaleFactor;
      if (Math.abs(scaleDiff) > maxChange) {
        scaleFactor = this.lastScaleFactor + (scaleDiff > 0 ? maxChange : -maxChange);
      }
    }
    
    // Store for next calculation
    this.lastScaleFactor = scaleFactor;
    
    // Apply breakpoint-specific scaling adjustments
    switch (this.currentBreakpoint) {
      case 'mobile':
        scaleFactor *= 0.9; // Slightly reduce scale for mobile
        break;
      case 'tablet':
        scaleFactor *= 0.95; // Slightly reduce scale for tablet
        break;
      case 'desktop':
        scaleFactor *= 1.0; // Full scale for desktop
        break;
      case 'largeDesktop':
        scaleFactor *= 1.05; // Slightly increase scale for large desktop
        break;
      case 'xlDesktop':
        scaleFactor *= 1.1; // Increase scale for XL desktop
        break;
    }
    
    // Apply orientation-specific adjustments
    if (this.orientation === 'portrait') {
      scaleFactor *= 0.95; // Slightly reduce scale in portrait mode
    }
    
    // Clamp scale factor between reasonable bounds (0.6 to 1.4)
    scaleFactor = Math.max(0.6, Math.min(1.4, scaleFactor));
    
    return scaleFactor;
  }

  // Get wrapper configuration based on breakpoint and orientation
  getWrapperConfig() {
    const breakpoint = this.currentBreakpoint;
    const orientation = this.orientation;
    const scaleFactor = this.calculateScaleFactor();
    
    const configs = {
      mobile: {
        portrait: {
          width: 'calc(100% - 16px)',
          margin: '8px',
          padding: '0px 12px',
          height: 'calc(100vh - 76px)',
          maxWidth: '100%',
          scale: scaleFactor,
          transformOrigin: 'center top'
        },
        landscape: {
          width: 'calc(100% - 12px)',
          margin: '6px',
          padding: '0px 8px',
          height: 'calc(100vh - 68px)',
          maxWidth: '100%',
          scale: scaleFactor,
          transformOrigin: 'center top'
        }
      },
      tablet: {
        portrait: {
          width: 'calc(100% - 24px)',
          margin: '12px',
          padding: '0px 16px',
          height: 'calc(100vh - 84px)',
          maxWidth: '768px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        },
        landscape: {
          width: 'calc(100% - 20px)',
          margin: '10px',
          padding: '0px 14px',
          height: 'calc(100vh - 80px)',
          maxWidth: '1024px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        }
      },
      desktop: {
        portrait: {
          width: 'calc(100% - 32px)',
          margin: '16px',
          padding: '0px 20px',
          height: 'calc(100vh - 96px)',
          maxWidth: '1024px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        },
        landscape: {
          width: 'calc(100% - 40px)',
          margin: '20px',
          padding: '0px 24px',
          height: 'calc(100vh - 104px)',
          maxWidth: '1829px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        }
      },
      largeDesktop: {
        portrait: {
          width: 'calc(100% - 24px)',
          margin: '24px',
          padding: '0px 28px',
          height: 'calc(100vh - 108px)',
          maxWidth: '1829px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        },
        landscape: {
          width: 'calc(100% - 56px)',
          margin: '28px',
          padding: '0px 32px',
          height: 'calc(100vh - 112px)',
          maxWidth: '1400px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        }
      },
      xlDesktop: {
        portrait: {
          width: 'calc(100% - 64px)',
          margin: '32px',
          padding: '0px 36px',
          height: 'calc(100vh - 120px)',
          maxWidth: '1400px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        },
        landscape: {
          width: 'calc(100% - 72px)',
          margin: '36px',
          padding: '0px 40px',
          height: 'calc(100vh - 124px)',
          maxWidth: '1600px',
          scale: scaleFactor,
          transformOrigin: 'center top'
        }
      }
    };

    return configs[breakpoint]?.[orientation] || configs.desktop.landscape;
  }

  // Initialize wrapper styles with DOM ready check
  initializeWrapperStyles() {
    // Wait for DOM to be ready before applying styles
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        // Add a small delay to ensure all stylesheets are loaded
        setTimeout(() => {
          this.applyWrapperStyles();
          // Check positioning after initial application
          setTimeout(() => {
            // this.checkAndFixPositioning();
          }, 200);
        }, 50);
      });
    } else {
      // DOM is already ready, but add a small delay to ensure stylesheets are loaded
      setTimeout(() => {
        this.applyWrapperStyles();
        // Check positioning after initial application
        setTimeout(() => {
          // this.checkAndFixPositioning();
        }, 200);
      }, 50);
    }
  }

  // Apply wrapper styles to elements
  applyWrapperStyles(selector = '.main-Wrapper') {
    const config = this.wrapperConfig;
    const elements = document.querySelectorAll(selector);
    
    elements.forEach(element => {
      const screenWidth = window.innerWidth;
      console.log('screenWidth', screenWidth);
      const isResponsiveMode = screenWidth > 800 && screenWidth <= 1024;
      console.log('isResponsiveMode', isResponsiveMode);
      
      // Add scaling class only if in responsive mode (screen width > 800 and <= 1024)
      if (isResponsiveMode) {
        element.classList.add('wrapper-scaled');
      } else {
        element.classList.remove('wrapper-scaled');
      }
      
      const baseStyles = {
        width: config.width,
        margin: config.margin,
        padding: config.padding,
        height: config.height,
        maxWidth: config.maxWidth,
        boxSizing: 'border-box',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        willChange: 'transform, width, height'
      };
      
      // Apply transform only if in responsive mode (screen width > 800 and <= 1024)
      if (isResponsiveMode) {
        baseStyles.transform = `translateX(-50%) scale(${config.scale})`;
        baseStyles.transformOrigin = 'center top';
        baseStyles.top = '0';
        baseStyles.left = '50%';
        baseStyles.margin = '0'; // Reset margin when scaling
      } else {
        // In non-responsive mode (screen width <= 800 or > 1024), use normal positioning
        baseStyles.transform = 'none';
        baseStyles.transformOrigin = 'center top';
        baseStyles.top = '0';
        baseStyles.left = 'auto';
        baseStyles.margin = '0 auto'; // Center the wrapper
        if (screenWidth <= 800) {
          baseStyles.width = 'calc(100% - 16px)'; // Force responsive width for mobile
          baseStyles.maxWidth = '100%'; // Force responsive max-width for mobile
        } else {
          // For desktop > 1024px, use the configured width and center it
          baseStyles.width = config.width;
          baseStyles.margin = '0 auto'; // Center the wrapper
          baseStyles.maxWidth = config.maxWidth;
        }
      }
      
      // Apply styles with a small delay to ensure proper positioning
      requestAnimationFrame(() => {
        Object.assign(element.style, baseStyles);
        
        // Force a reflow to ensure styles are applied
        element.offsetHeight;
        
        // Mark as initialized to enable transitions
        element.classList.add('wrapper-initialized');
        
        // Double-check positioning after a brief delay
        setTimeout(() => {
          const rect = element.getBoundingClientRect();
          console.log('Element positioned at:', {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            transform: element.style.transform,
            margin: element.style.margin
          });
        }, 100);
      });
    });
  }

  // Update wrapper configuration
  updateWrapperConfig() {
    const newBreakpoint = this.getCurrentBreakpoint();
    const newOrientation = this.getOrientation();
    
    // Always update configuration for smooth scaling
    this.currentBreakpoint = newBreakpoint;
    this.orientation = newOrientation;
    this.wrapperConfig = this.getWrapperConfig();
    
    // Apply new styles
    this.applyWrapperStyles();
    
    // Dispatch custom event
    this.dispatchWrapperChangeEvent();
  }

  // Setup event listeners
  setupEventListeners() {
    // Orientation change listener
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener('change', () => {
        this.handleOrientationChange();
      });
    }
    
    // Fallback orientation change listener
    window.addEventListener('orientationchange', () => {
      this.handleOrientationChange();
    });
    
    // Resize listener with debouncing
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 16); // ~60fps for smooth scaling
    });
    
    // Initial application - wait for DOM to be ready
    this.initializeWrapperStyles();
  }

  // Handle orientation change
  handleOrientationChange() {
    const oldOrientation = this.orientation;
    this.orientation = this.getOrientation();
    
    // Update configuration
    this.updateWrapperConfig();
    
    // Add orientation-specific classes
    this.updateBodyClasses();
    
    console.log(`Orientation changed from ${oldOrientation} to ${this.orientation}`);
  }

  // Handle window resize
  handleResize() {
    const oldBreakpoint = this.currentBreakpoint;
    const oldScale = this.wrapperConfig?.scale;
    
    // Update configuration (this will recalculate scale factor)
    this.updateWrapperConfig();
    
    const newScale = this.wrapperConfig?.scale;
    
    // Log breakpoint changes
    if (oldBreakpoint !== this.currentBreakpoint) {
      console.log(`Breakpoint changed from ${oldBreakpoint} to ${this.currentBreakpoint}`);
    }
    
    // Log scale changes for debugging
    if (oldScale !== newScale) {
      console.log(`Scale factor changed from ${oldScale?.toFixed(3)} to ${newScale?.toFixed(3)}`);
    }
  }

  // Update body classes for orientation and breakpoint
  updateBodyClasses() {
    const body = document.body;
    
    // Remove existing classes
    body.classList.remove(
      'orientation-portrait', 'orientation-landscape',
      'breakpoint-mobile', 'breakpoint-tablet', 'breakpoint-desktop', 
      'breakpoint-largeDesktop', 'breakpoint-xlDesktop'
    );
    
    // Add current classes
    body.classList.add(`orientation-${this.orientation}`);
    body.classList.add(`breakpoint-${this.currentBreakpoint}`);
  }

  // Dispatch custom event for wrapper changes
  dispatchWrapperChangeEvent() {
    const event = new CustomEvent('wrapperChange', {
      detail: {
        breakpoint: this.currentBreakpoint,
        orientation: this.orientation,
        config: this.wrapperConfig,
        screenSize: {
          width: window.innerWidth,
          height: window.innerHeight
        }
      }
    });
    
    window.dispatchEvent(event);
  }

  // Get current configuration
  getCurrentConfig() {
    return {
      breakpoint: this.currentBreakpoint,
      orientation: this.orientation,
      config: this.wrapperConfig,
      screenSize: {
        width: window.innerWidth,
        height: window.innerHeight
      }
    };
  }

  // Manual trigger for wrapper update
  forceUpdate() {
    this.updateWrapperConfig();
  }

  // Force re-application of wrapper styles (useful for debugging)
  forceReapply() {
    console.log('Force reapplying wrapper styles...');
    this.applyWrapperStyles();
  }

  // Check if wrapper is properly positioned and fix if needed
  checkAndFixPositioning() {
    const elements = document.querySelectorAll('.main-Wrapper');
    elements.forEach(element => {
      const rect = element.getBoundingClientRect();
      const screenWidth = window.innerWidth;
      const isResponsiveMode = screenWidth > 800 && screenWidth <= 1024;
      
      // Check if element is positioned correctly
      if (isResponsiveMode) {
        // In responsive mode, element should be centered with transform
        const expectedLeft = screenWidth / 2;
        const actualLeft = rect.left + (rect.width / 2);
        const tolerance = 50; // Allow some tolerance
        
        if (Math.abs(actualLeft - expectedLeft) > tolerance) {
          console.log('Wrapper positioning issue detected, reapplying styles...');
          this.applyWrapperStyles();
        }
      } else {
        // In non-responsive mode, element should be centered with margin
        const expectedLeft = (screenWidth - rect.width) / 2;
        const tolerance = 50;
        
        if (Math.abs(rect.left - expectedLeft) > tolerance) {
          console.log('Wrapper positioning issue detected, reapplying styles...');
          this.applyWrapperStyles();
        }
      }
    });
  }

  // Enable or disable scaling
  setScalingEnabled(enabled = true) {
    this.scalingEnabled = enabled;
    this.updateWrapperConfig();
  }

  // Get scaling status
  isScalingEnabled() {
    return this.scalingEnabled !== false;
  }

  // Set custom scale factor
  setCustomScale(scaleFactor) {
    this.customScale = scaleFactor;
    this.updateWrapperConfig();
  }

  // Reset to automatic scaling
  resetScaling() {
    this.customScale = null;
    this.updateWrapperConfig();
  }
}

// React Hook for wrapper management
export const useWrapperManager = () => {
  const [wrapperState, setWrapperState] = React.useState({
    breakpoint: 'desktop',
    orientation: 'landscape',
    config: {},
    screenSize: { width: 0, height: 0 }
  });

  React.useEffect(() => {
    const manager = new WrapperManager();
    
    const handleWrapperChange = (event) => {
      setWrapperState(event.detail);
    };
    
    window.addEventListener('wrapperChange', handleWrapperChange);
    
    // Set initial state
    setWrapperState(manager.getCurrentConfig());
    
    return () => {
      window.removeEventListener('wrapperChange', handleWrapperChange);
    };
  }, []);

  return wrapperState;
};

// Export the class for direct usage
export default WrapperManager;
