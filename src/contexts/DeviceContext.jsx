import React, { createContext, useContext, useEffect, useState } from 'react';
import deviceDetector from '../utils/deviceDetection';
import { applyResponsiveCSSVariables } from '../utils/responsiveCalculations';

// Create the device context
const DeviceContext = createContext();

// Device provider component
export const DeviceProvider = ({ children }) => {
  const [deviceInfo, setDeviceInfo] = useState(() => {
    try {
      return deviceDetector.getAllInfo();
    } catch (error) {
      console.error('Error initializing device info:', error);
      // Return fallback device info
      return {
        deviceType: 'desktop',
        breakpoint: 'lg',
        orientation: { type: 'landscape', angle: 0 },
        screenSize: { width: 1920, height: 1080, pixelRatio: 1, colorDepth: 24 },
        userAgent: navigator.userAgent,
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
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Set initial device info
    try {
      setDeviceInfo(deviceDetector.getAllInfo());
    } catch (error) {
      console.error('Error setting initial device info:', error);
    }
    setIsInitialized(true);

    // Apply responsive CSS variables
    try {
      applyResponsiveCSSVariables();
    } catch (error) {
      console.error('Error applying responsive CSS variables:', error);
    }

    // Listen for device changes
    const handleDeviceChange = (event) => {
      try {
        setDeviceInfo(deviceDetector.getAllInfo());
        applyResponsiveCSSVariables();
      } catch (error) {
        console.error('Error handling device change:', error);
      }
    };

    // Listen for orientation changes
    const handleOrientationChange = (event) => {
      try {
        setDeviceInfo(deviceDetector.getAllInfo());
        applyResponsiveCSSVariables();
      } catch (error) {
        console.error('Error handling orientation change:', error);
      }
    };

    window.addEventListener('deviceChange', handleDeviceChange);
    window.addEventListener('orientationChange', handleOrientationChange);
    
    // Apply device classes to body
    try {
      const body = document.body;
      body.classList.add(`device-${deviceDetector.getDeviceType()}`);
      body.classList.add(`orientation-${deviceDetector.getOrientationClass()}`);
      body.classList.add(`breakpoint-${deviceDetector.getBreakpoint()}`);
    } catch (error) {
      console.error('Error applying device classes to body:', error);
    }

    return () => {
      window.removeEventListener('deviceChange', handleDeviceChange);
      window.removeEventListener('orientationChange', handleOrientationChange);
      
      // Clean up device classes
      try {
        const body = document.body;
        body.classList.remove('device-mobile', 'device-tablet', 'device-desktop');
        body.classList.remove('orientation-portrait', 'orientation-landscape');
        body.classList.remove('breakpoint-xs', 'breakpoint-sm', 'breakpoint-md', 'breakpoint-lg', 'breakpoint-xl', 'breakpoint-2xl');
      } catch (error) {
        console.error('Error cleaning up device classes:', error);
      }
    };
  }, []);

  useEffect(() => {
    if (!isInitialized || !deviceInfo) return;

    // Update body classes when device info changes
    try {
      const body = document.body;
      
      // Remove old device classes
      body.classList.remove('device-mobile', 'device-tablet', 'device-desktop');
      body.classList.remove('orientation-portrait', 'orientation-landscape');
      body.classList.remove('breakpoint-xs', 'breakpoint-sm', 'breakpoint-md', 'breakpoint-lg', 'breakpoint-xl', 'breakpoint-2xl');
      
      // Add new device classes
      body.classList.add(`device-${deviceInfo.deviceType || 'desktop'}`);
      body.classList.add(`orientation-${deviceInfo.orientation?.type || 'landscape'}`);
      body.classList.add(`breakpoint-${deviceInfo.breakpoint || 'lg'}`);
    } catch (error) {
      console.error('Error updating body classes:', error);
    }
  }, [deviceInfo, isInitialized]);

  const value = {
    ...deviceInfo,
    isInitialized,
    // Utility functions
    getDeviceType: () => deviceDetector.getDeviceType(),
    getOrientation: () => deviceDetector.getOrientation(),
    getBreakpoint: () => deviceDetector.getBreakpoint(),
    getResponsiveValues: () => deviceDetector.getResponsiveValues(),
    // Device-specific helpers
    isMobile: deviceInfo.isMobile,
    isTablet: deviceInfo.isIPad || deviceInfo.isAndroidTablet,
    isDesktop: !deviceInfo.isMobile && !(deviceInfo.isIPad || deviceInfo.isAndroidTablet),
    isPhone: deviceInfo.isIPhone || deviceInfo.isAndroidPhone,
    isIOS: deviceInfo.isIOS,
    isAndroid: deviceInfo.isAndroid,
    // Screen helpers
    screenWidth: deviceInfo.screenSize?.width,
    screenHeight: deviceInfo.screenSize?.height,
    pixelRatio: deviceInfo.screenSize?.pixelRatio,
    // Orientation helpers
    isPortrait: deviceInfo.orientation?.type === 'portrait',
    isLandscape: deviceInfo.orientation?.type === 'landscape',
    // Breakpoint helpers
    isExtraSmall: deviceInfo.breakpoint === 'xs',
    isSmall: deviceInfo.breakpoint === 'sm',
    isMedium: deviceInfo.breakpoint === 'md',
    isLarge: deviceInfo.breakpoint === 'lg',
    isExtraLarge: deviceInfo.breakpoint === 'xl',
    is2XL: deviceInfo.breakpoint === '2xl',
    // Touch capability
    hasTouch: deviceDetector.isTouchDevice(),
    // High DPI detection
    isHighDPI: deviceDetector.isHighDPIDisplay(),
    isRetina: deviceDetector.isRetinaDisplay(),
  };

  return (
    <DeviceContext.Provider value={value}>
      {children}
    </DeviceContext.Provider>
  );
};

// Custom hook to use device context
export const useDevice = () => {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
};

// Higher-order component for device-specific rendering
export const withDevice = (Component) => {
  return (props) => {
    const deviceInfo = useDevice();
    return <Component {...props} deviceInfo={deviceInfo} />;
  };
};

// Device-specific render components
export const DeviceRender = ({ mobile, tablet, desktop, children }) => {
  const { deviceType } = useDevice();
  
  if (deviceType === 'mobile' && mobile) {
    return mobile;
  } else if (deviceType === 'tablet' && tablet) {
    return tablet;
  } else if (deviceType === 'desktop' && desktop) {
    return desktop;
  }
  
  return children;
};

// Capability-based render component
export const CapabilityRender = ({ capability, fallback, children }) => {
  const deviceInfo = useDevice();
  
  // Check for specific capabilities
  const hasCapability = (cap) => {
    switch (cap) {
      case 'touch':
        return deviceInfo.hasTouch;
      case 'highDPI':
        return deviceInfo.isHighDPI;
      case 'retina':
        return deviceInfo.isRetina;
      case 'mobile':
        return deviceInfo.isMobile;
      case 'tablet':
        return deviceInfo.isTablet;
      case 'desktop':
        return deviceInfo.isDesktop;
      default:
        return false;
    }
  };
  
  if (hasCapability(capability)) {
    return children;
  }
  
  return fallback || null;
};

// Orientation-based render component
export const OrientationRender = ({ portrait, landscape, children }) => {
  const { orientation } = useDevice();
  
  if (orientation?.type === 'portrait' && portrait) {
    return portrait;
  } else if (orientation?.type === 'landscape' && landscape) {
    return landscape;
  }
  
  return children;
};

// Breakpoint-based render component
export const BreakpointRender = ({ xs, sm, md, lg, xl, '2xl': xl2, children }) => {
  const { breakpoint } = useDevice();
  
  const breakpointComponents = { xs, sm, md, lg, xl, '2xl': xl2 };
  
  if (breakpointComponents[breakpoint]) {
    return breakpointComponents[breakpoint];
  }
  
  return children;
};

// Responsive component with multiple breakpoints
export const Responsive = ({ 
  xs, 
  sm, 
  md, 
  lg, 
  xl, 
  '2xl': xl2, 
  mobile, 
  tablet, 
  desktop,
  children 
}) => {
  const { deviceType, breakpoint } = useDevice();
  
  // Device type priority
  if (deviceType === 'mobile' && mobile) {
    return mobile;
  } else if (deviceType === 'tablet' && tablet) {
    return tablet;
  } else if (deviceType === 'desktop' && desktop) {
    return desktop;
  }
  
  // Breakpoint priority
  const breakpointComponents = { xs, sm, md, lg, xl, '2xl': xl2 };
  
  if (breakpointComponents[breakpoint]) {
    return breakpointComponents[breakpoint];
  }
  
  return children;
};

// Device-aware hook for conditional logic
export const useDeviceCondition = (condition) => {
  const deviceInfo = useDevice();
  return condition(deviceInfo);
};

// Device-aware hook for responsive values
export const useResponsiveValue = (values) => {
  const { breakpoint, deviceType } = useDevice();
  
  // Try device type first
  if (values[deviceType]) {
    return values[deviceType];
  }
  
  // Then try breakpoint
  if (values[breakpoint]) {
    return values[breakpoint];
  }
  
  // Fallback to default
  return values.default || values;
};

// Device-aware hook for responsive styles
export const useResponsiveStyles = (styles) => {
  const { breakpoint, deviceType } = useDevice();
  
  const responsiveStyles = {};
  
  // Apply device-specific styles
  if (styles[deviceType]) {
    Object.assign(responsiveStyles, styles[deviceType]);
  }
  
  // Apply breakpoint-specific styles
  if (styles[breakpoint]) {
    Object.assign(responsiveStyles, styles[breakpoint]);
  }
  
  // Apply base styles
  if (styles.base) {
    Object.assign(responsiveStyles, styles.base);
  }
  
  return responsiveStyles;
};

// Device-aware hook for responsive classes
export const useResponsiveClasses = (classes) => {
  const { breakpoint, deviceType } = useDevice();
  
  const classList = [];
  
  // Add device-specific classes
  if (classes[deviceType]) {
    classList.push(classes[deviceType]);
  }
  
  // Add breakpoint-specific classes
  if (classes[breakpoint]) {
    classList.push(classes[breakpoint]);
  }
  
  // Add base classes
  if (classes.base) {
    classList.push(classes.base);
  }
  
  return classList.join(' ');
};

export default DeviceContext;
