import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';

// LazyLoader Hook - provides intersection observer functionality
export const useLazyLoader = (options = {}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const elementRef = useRef(null);

  const {
    rootMargin = '50px',
    threshold = 0.1,
    triggerOnce = true,
    onLoad,
    onError
  } = options;

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setHasLoaded(true);
    setError(null);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback((err) => {
    setIsLoading(false);
    setError(err);
    onError?.(err);
  }, [onError]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        rootMargin,
        threshold
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [rootMargin, threshold, triggerOnce]);

  return {
    elementRef,
    isVisible,
    hasLoaded,
    isLoading,
    error,
    handleLoad,
    handleError,
    setIsLoading
  };
};

// LazyImage Component
export const LazyImage = ({ 
  src, 
  alt, 
  placeholder = null,
  errorPlaceholder = null,
  className = '',
  style = {},
  onLoad,
  onError,
  loading = 'lazy',
  ...props 
}) => {
  const {
    elementRef,
    isVisible,
    hasLoaded,
    isLoading,
    error,
    handleLoad,
    handleError,
    setIsLoading
  } = useLazyLoader({ onLoad, onError });

  useEffect(() => {
    if (isVisible && !hasLoaded && !error) {
      setIsLoading(true);
    }
  }, [isVisible, hasLoaded, error, setIsLoading]);

  const handleImageLoad = () => handleLoad();
  const handleImageError = (e) => handleError(e);

  return (
    <div 
      ref={elementRef}
      className={`lazy-image-container ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        ...style
      }}
    >
      {!isVisible && placeholder && (
        <div className="lazy-image-placeholder">{placeholder}</div>
      )}

      {isVisible && isLoading && !hasLoaded && !error && (
        <div className="lazy-image-loading">
          <div className="loading-spinner"><div className="spinner"></div></div>
        </div>
      )}

      {error && (
        <div className="lazy-image-error">
          {errorPlaceholder || 'Media is not able to load.'}
        </div>
      )}

      {isVisible && src && !error && (
        <img
          src={src}
          alt={alt}
          className={`lazy-image ${hasLoaded ? 'loaded' : 'loading'}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transition: 'opacity .3s ease',
            opacity: hasLoaded ? 1 : 0
          }}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading={loading}
          {...props}
        />
      )}
    </div>
  );
};

// Replace your LazyVideo with this implementation
export const LazyVideo = ({
  src,
  poster,
  placeholder = null,
  errorPlaceholder = null,
  className = '',
  style = {},
  onLoad,
  onError,
  controls = true,
  preload = 'metadata',
  enableSeekProtection = true,
  debug = true,
  userActionWindowMs = 700, // how long to treat a user action as "recent"
  backwardThreshold = 0.9, // seconds: consider backward jump "auto" if > this
  ...props
}) => {
  const {
    elementRef,
    isVisible,
    hasLoaded,
    isLoading,
    error,
    handleLoad,
    handleError,
    setIsLoading
  } = useLazyLoader({ onLoad, onError });

  const videoRef = useRef(null);

  // Last allowed natural-play time
  const lastAllowedTimeRef = useRef(0);
  // Flags
  const isSeekingRef = useRef(false);       // native seeking in progress
  const recentUserActionRef = useRef(false); // pointer/keyboard detected
  const userActionTimerRef = useRef(null);

  useEffect(() => {
    if (isVisible && !hasLoaded && !error) setIsLoading(true);
  }, [isVisible, hasLoaded, error, setIsLoading]);

  // Cleanup timers/listeners
  useEffect(() => {
    return () => {
      clearTimeout(userActionTimerRef.current);
      // remove document listeners in effect below cleanup
    };
  }, []);

  // Document-level capture handlers to detect clicks on native controls (seekbar)
  useEffect(() => {
    if (!enableSeekProtection) return;

    const markRecentUserAction = (dur = userActionWindowMs) => {
      recentUserActionRef.current = true;
      clearTimeout(userActionTimerRef.current);
      userActionTimerRef.current = setTimeout(() => {
        recentUserActionRef.current = false;
      }, dur);
      if (debug) console.log('[LazyVideo] recentUserAction set (dur=', dur, ')');
    };

    const onDocPointerDown = (e) => {
      // Any pointerdown anywhere likely indicates user intends to interact with controls
      markRecentUserAction();
      // We don't assume seeking started — but we do mark "possible seeking"
      isSeekingRef.current = true;
    };

    const onDocKeyDown = (e) => {
      // Arrow keys, space, J/K, etc. may cause seeks
      const keys = ['ArrowLeft', 'ArrowRight', ' ', 'PageUp', 'PageDown', 'Home', 'End'];
      if (keys.includes(e.key)) {
        markRecentUserAction();
        // not always seeking but treat as user action
        isSeekingRef.current = true;
      }
    };

    // Attach in capture so we see events before browser native handlers
    document.addEventListener('pointerdown', onDocPointerDown, true);
    document.addEventListener('keydown', onDocKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', onDocPointerDown, true);
      document.removeEventListener('keydown', onDocKeyDown, true);
      clearTimeout(userActionTimerRef.current);
      recentUserActionRef.current = false;
      isSeekingRef.current = false;
    };
  }, [enableSeekProtection, userActionWindowMs, debug]);

  const handleLoadedData = useCallback(() => {
    handleLoad();
    const v = videoRef.current;
    if (v && !isNaN(v.currentTime)) {
      lastAllowedTimeRef.current = v.currentTime;
      if (debug) console.log('[LazyVideo] loadeddata - lastAllowedTime =', lastAllowedTimeRef.current);
    }
  }, [handleLoad, debug]);

  const handleVideoError = useCallback((e) => handleError(e), [handleError]);

  const handleSeeking = useCallback(() => {
    if (!enableSeekProtection) return;
    // native seeking started (drag or programmatic)
    isSeekingRef.current = true;
    if (debug) console.log('[LazyVideo] seeking()');
  }, [enableSeekProtection, debug]);

  const handleSeeked = useCallback(() => {
    if (!enableSeekProtection) return;
    const v = videoRef.current;
    if (!v) return;
    // Accept browser's chosen time immediately
    lastAllowedTimeRef.current = v.currentTime;
    isSeekingRef.current = false;
    // also mark recent user action to avoid timeupdate fights
    recentUserActionRef.current = true;
    clearTimeout(userActionTimerRef.current);
    userActionTimerRef.current = setTimeout(() => {
      recentUserActionRef.current = false;
    }, userActionWindowMs);
    if (debug) console.log('[LazyVideo] seeked -> lastAllowedTime =', lastAllowedTimeRef.current);
  }, [enableSeekProtection, userActionWindowMs, debug]);

  const handleTimeUpdate = useCallback(() => {
    if (!enableSeekProtection) return;
    const v = videoRef.current;
    if (!v || isNaN(v.currentTime)) return;

    const current = v.currentTime;
    const allowed = lastAllowedTimeRef.current;

    // If user recently interacted or native seeking is in progress — allow any time change
    if (recentUserActionRef.current || isSeekingRef.current) {
      lastAllowedTimeRef.current = current;
      if (debug) { /*console.log('[LazyVideo] allow (user action) ->', current)*/ }
      return;
    }

    // If current jumped backward significantly while video is playing, this is likely an automatic reset we want to block
    const backwardJump = current < (allowed - backwardThreshold);
    if (backwardJump && !v.paused) {
      // reset to last allowed time
      try { v.currentTime = allowed; } catch (e) { /* ignore set errors */ }
      if (debug) console.log('[LazyVideo] blocked backward auto-jump', current, '->', allowed);
      return;
    }

    // otherwise update allowed time (forward progress / small drift)
    lastAllowedTimeRef.current = current;
  }, [enableSeekProtection, backwardThreshold, debug]);

  // container style
  const containerStyle = {
    position: 'relative',
    overflow: 'hidden',
    pointerEvents: 'auto',
    width: '100%',
    height: '100%',
    ...style
  };

  return (
    <div ref={elementRef} className={`lazy-video-container ${className}`} style={containerStyle}>
      {!isVisible && placeholder && <div className="lazy-video-placeholder" style={{ pointerEvents: 'none' }}>{placeholder}</div>}

      {isVisible && isLoading && !hasLoaded && !error && (
        <div className="lazy-video-loading" style={{ pointerEvents: 'none' }}>
          <div className="loading-spinner"><div className="spinner" /></div>
        </div>
      )}

      {error && (
        <div className="lazy-video-error" style={{ pointerEvents: 'none' }}>
          {errorPlaceholder || 'Media is not able to load.'}
        </div>
      )}

      {isVisible && src && !error && (
        <video
          key={src + (enableSeekProtection ? '' : '-noprot')}
          ref={videoRef}
          src={src}
          poster={poster}
          className={`lazy-video ${hasLoaded ? 'loaded' : 'loading'}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transition: 'opacity .3s ease',
            opacity: hasLoaded ? 1 : 0,
            pointerEvents: 'auto'
          }}
          controls={controls}
          preload={preload}
          onLoadedData={handleLoadedData}
          onError={handleVideoError}
          {...(enableSeekProtection ? {
            onLoadedMetadata: handleLoadedData,
            onSeeking: handleSeeking,
            onSeeked: handleSeeked,
            onTimeUpdate: handleTimeUpdate
          } : {})}
          {...props}
        />
      )}
      {!error && !isLoading && !hasLoaded && (
        <div className="video-play-button">
                  <div className="play-icon"></div>
                </div>)}
    </div>
  );
};

// LazyContent Component
export const LazyContent = ({ 
  children, 
  placeholder = null,
  className = '',
  style = {},
  onLoad,
  onError,
  ...options 
}) => {
  const {
    elementRef,
    isVisible,
    hasLoaded,
    isLoading,
    error,
    handleLoad,
    handleError
  } = useLazyLoader({ onLoad, onError, ...options });

  useEffect(() => {
    if (isVisible && !hasLoaded && !error) handleLoad();
  }, [isVisible, hasLoaded, error, handleLoad]);

  return (
    <div
      ref={elementRef}
      className={`lazy-content-container ${className}`}
      style={{
        position: 'relative',
        ...style
      }}
    >
      {!isVisible && placeholder && (
        <div className="lazy-content-placeholder">{placeholder}</div>
      )}

      {isVisible && isLoading && !hasLoaded && !error && (
        <div className="lazy-content-loading">
          <div className="loading-spinner"><div className="spinner"></div></div>
        </div>
      )}

      {error && (
        <div className="lazy-content-error">
          <p>Failed to load content</p>
        </div>
      )}

      {isVisible && !error && (
        <div
          className={`lazy-content ${hasLoaded ? 'loaded' : 'loading'}`}
          style={{
            transition: 'opacity .3s ease',
            opacity: hasLoaded ? 1 : 0
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export default {
  useLazyLoader,
  LazyImage,
  LazyVideo,
  LazyContent
};
