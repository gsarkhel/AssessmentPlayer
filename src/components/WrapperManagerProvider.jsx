import React, { useEffect, useRef } from 'react';
import WrapperManager from '../utils/wrapperManager';

// Wrapper Manager Provider Component
// Initializes and manages wrapper orientation and resizing
const WrapperManagerProvider = ({ children }) => {
  const managerRef = useRef(null);

  useEffect(() => {
    // Initialize wrapper manager
    managerRef.current = new WrapperManager();

    // Cleanup function
    return () => {
      if (managerRef.current) {
        // Cleanup event listeners if needed
        window.removeEventListener('orientationchange', managerRef.current.handleOrientationChange);
        window.removeEventListener('resize', managerRef.current.handleResize);
      }
    };
  }, []);

  // Expose manager methods to window for debugging
  useEffect(() => {
    if (managerRef.current) {
      window.wrapperManager = managerRef.current;
    }
  }, []);

  return <>{children}</>;
};

export default WrapperManagerProvider;
