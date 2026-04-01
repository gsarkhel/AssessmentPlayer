import React, { useState, useEffect } from 'react';
import deviceDetector from '../utils/deviceDetection';

// Mobile Navigation Component
export const MobileNavigation = ({ children, isOpen, onToggle }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Hide navigation when scrolling down, show when scrolling up
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <nav className={`mobile-nav ${isVisible ? 'visible' : 'hidden'}`}>
      <div className="mobile-nav-header">
        <button 
          className="mobile-nav-toggle"
          onClick={onToggle}
          aria-label="Toggle navigation"
        >
          <span className={`hamburger ${isOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
      
      <div className={`mobile-nav-content ${isOpen ? 'open' : ''}`}>
        {children}
      </div>
    </nav>
  );
};

// Mobile Bottom Sheet Component
export const MobileBottomSheet = ({ isOpen, onClose, children, title }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);

  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartY(e.touches[0].clientY);
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    const deltaY = currentY - startY;
    
    if (deltaY > 100) {
      onClose();
    }
  };

  return (
    <>
      <div 
        className={`mobile-bottom-sheet-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
      />
      <div 
        className={`mobile-bottom-sheet ${isOpen ? 'open' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="mobile-bottom-sheet-handle" />
        {title && (
          <div className="mobile-bottom-sheet-header">
            <h3>{title}</h3>
            <button 
              className="mobile-bottom-sheet-close"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}
        <div className="mobile-bottom-sheet-content">
          {children}
        </div>
      </div>
    </>
  );
};

// Mobile Swipeable Card Component
export const MobileSwipeableCard = ({ children, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [currentY, setCurrentY] = useState(0);

  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
    setCurrentX(e.touches[0].clientX);
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    setCurrentX(e.touches[0].clientX);
    setCurrentY(e.touches[0].clientY);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    
    const deltaX = currentX - startX;
    const deltaY = currentY - startY;
    const minSwipeDistance = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0 && onSwipeRight) {
          onSwipeRight();
        } else if (deltaX < 0 && onSwipeLeft) {
          onSwipeLeft();
        }
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > minSwipeDistance) {
        if (deltaY > 0 && onSwipeDown) {
          onSwipeDown();
        } else if (deltaY < 0 && onSwipeUp) {
          onSwipeUp();
        }
      }
    }

    setIsDragging(false);
  };

  const transform = isDragging 
    ? `translate(${currentX - startX}px, ${currentY - startY}px)` 
    : '';

  return (
    <div 
      className="mobile-swipeable-card"
      style={{ transform }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
};

// Mobile Pull to Refresh Component
export const MobilePullToRefresh = ({ onRefresh, children, threshold = 80 }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [startY, setStartY] = useState(0);

  const handleTouchStart = (e) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY === 0 && startY > 0) {
      const currentY = e.touches[0].clientY;
      const distance = Math.max(0, currentY - startY);
      setPullDistance(distance * 0.5); // Damping factor
    }
  };

  const handleTouchEnd = async () => {
    if (pullDistance > threshold) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
    setPullDistance(0);
    setStartY(0);
  };

  return (
    <div 
      className="mobile-pull-to-refresh"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="mobile-pull-to-refresh-indicator"
        style={{ 
          transform: `translateY(${pullDistance}px)`,
          opacity: Math.min(pullDistance / threshold, 1)
        }}
      >
        {isRefreshing ? (
          <div className="mobile-pull-to-refresh-loading">
            <div className="spinner" />
            <span>Refreshing...</span>
          </div>
        ) : (
          <div className="mobile-pull-to-refresh-prompt">
            <span>Pull to refresh</span>
          </div>
        )}
      </div>
      {children}
    </div>
  );
};

// Mobile Infinite Scroll Component
export const MobileInfiniteScroll = ({ onLoadMore, hasMore, children, threshold = 100 }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleScroll = async () => {
      if (isLoading || !hasMore) return;

      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      if (scrollTop + windowHeight >= documentHeight - threshold) {
        setIsLoading(true);
        try {
          await onLoadMore();
        } finally {
          setIsLoading(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoading, hasMore, onLoadMore, threshold]);

  return (
    <div className="mobile-infinite-scroll">
      {children}
      {isLoading && (
        <div className="mobile-infinite-scroll-loading">
          <div className="spinner" />
          <span>Loading more...</span>
        </div>
      )}
    </div>
  );
};

// Mobile Gesture Handler Component
export const MobileGestureHandler = ({ children, onPinch, onRotate, onDoubleTap }) => {
  const [gestureState, setGestureState] = useState({
    scale: 1,
    rotation: 0,
    lastDistance: 0,
    lastAngle: 0
  });

  const getDistance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getAngle = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.atan2(dy, dx) * 180 / Math.PI;
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const distance = getDistance(e.touches);
      const angle = getAngle(e.touches);
      
      setGestureState(prev => ({
        ...prev,
        lastDistance: distance,
        lastAngle: angle
      }));
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2) {
      const distance = getDistance(e.touches);
      const angle = getAngle(e.touches);
      
      const scale = distance / gestureState.lastDistance;
      const rotation = angle - gestureState.lastAngle;
      
      setGestureState(prev => ({
        ...prev,
        scale: prev.scale * scale,
        rotation: prev.rotation + rotation,
        lastDistance: distance,
        lastAngle: angle
      }));

      if (onPinch) onPinch(scale);
      if (onRotate) onRotate(rotation);
    }
  };

  const handleDoubleTap = (e) => {
    if (onDoubleTap) onDoubleTap(e);
  };

  return (
    <div 
      className="mobile-gesture-handler"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onDoubleClick={handleDoubleTap}
      style={{
        transform: `scale(${gestureState.scale}) rotate(${gestureState.rotation}deg)`
      }}
    >
      {children}
    </div>
  );
};

// Mobile Haptic Feedback Component
export const MobileHapticFeedback = ({ children, onPress, onLongPress, onSuccess, onError, onWarning }) => {
  const [isPressed, setIsPressed] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState(null);

  const triggerHaptic = (type) => {
    if (deviceDetector.capabilities.vibration) {
      switch (type) {
        case 'light':
          navigator.vibrate(10);
          break;
        case 'medium':
          navigator.vibrate(20);
          break;
        case 'heavy':
          navigator.vibrate(30);
          break;
        case 'success':
          navigator.vibrate([10, 20, 10]);
          break;
        case 'error':
          navigator.vibrate([20, 10, 20, 10, 20]);
          break;
        case 'warning':
          navigator.vibrate([10, 30, 10]);
          break;
      }
    }
  };

  const handleTouchStart = () => {
    setIsPressed(true);
    triggerHaptic('light');
    
    if (onLongPress) {
      const timer = setTimeout(() => {
        triggerHaptic('medium');
        onLongPress();
      }, 500);
      setLongPressTimer(timer);
    }
  };

  const handleTouchEnd = () => {
    setIsPressed(false);
    
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
    
    if (onPress) {
      onPress();
    }
  };

  const handleSuccess = () => {
    triggerHaptic('success');
    if (onSuccess) onSuccess();
  };

  const handleError = () => {
    triggerHaptic('error');
    if (onError) onError();
  };

  const handleWarning = () => {
    triggerHaptic('warning');
    if (onWarning) onWarning();
  };

  return (
    <div 
      className={`mobile-haptic-feedback ${isPressed ? 'pressed' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {React.cloneElement(children, {
        onSuccess: handleSuccess,
        onError: handleError,
        onWarning: handleWarning
      })}
    </div>
  );
};

// Mobile Adaptive Component
export const MobileAdaptive = ({ mobile, tablet, desktop, children }) => {
  const deviceInfo = deviceDetector.getAllInfo();
  
  if (deviceInfo.deviceType === 'mobile' && mobile) {
    return mobile;
  } else if (deviceInfo.deviceType === 'tablet' && tablet) {
    return tablet;
  } else if (deviceInfo.deviceType === 'desktop' && desktop) {
    return desktop;
  }
  
  return children;
};

// Mobile Capability Check Component
export const MobileCapabilityCheck = ({ capability, fallback, children }) => {
  const deviceInfo = deviceDetector.getAllInfo();
  
  if (deviceDetector.supportsFeature(capability)) {
    return children;
  }
  
  return fallback || null;
};

// Mobile Orientation Lock Component
export const MobileOrientationLock = ({ orientation = 'portrait', children }) => {
  const [currentOrientation, setCurrentOrientation] = useState(deviceDetector.getOrientation());

  useEffect(() => {
    const handleOrientationChange = () => {
      setCurrentOrientation(deviceDetector.getOrientation());
    };

    window.addEventListener('deviceChange', handleOrientationChange);
    return () => window.removeEventListener('deviceChange', handleOrientationChange);
  }, []);

  if (currentOrientation !== orientation) {
    return (
      <div className="mobile-orientation-lock">
        <div className="mobile-orientation-lock-message">
          <div className="mobile-orientation-lock-icon">
            📱
          </div>
          <p>Please rotate your device to {orientation} mode</p>
        </div>
      </div>
    );
  }

  return children;
};

export default {
  MobileNavigation,
  MobileBottomSheet,
  MobileSwipeableCard,
  MobilePullToRefresh,
  MobileInfiniteScroll,
  MobileGestureHandler,
  MobileHapticFeedback,
  MobileAdaptive,
  MobileCapabilityCheck,
  MobileOrientationLock
};
