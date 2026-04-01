import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for managing assessment timer
 * Handles countdown timer for graded assessments
 * 
 * @param {boolean} startClick - Whether assessment has started
 * @param {boolean} isGraded - Whether assessment is graded
 * @param {number} timeLimitMinutes - Time limit in minutes
 * @param {Function} onTimeout - Callback when timer expires
 * @returns {Object} Timer state and functions
 */
export const useTimer = (startClick, isGraded, timeLimitMinutes, onTimeout) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [usedTime, setUsedTime] = useState(0);
  const [showTimeoutPopup, setShowTimeoutPopup] = useState(false);
  const timerRef = useRef(null);
  const totalTimeRef = useRef(0);

  /**
   * Formats seconds into MM:SS format
   * @param {number} secs - Seconds to format
   * @returns {string} Formatted time string
   */
  const formatTime = (secs) => {
    const min = Math.floor(secs / 60);
    const sec = String(secs % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };

  // Start timer when assessment starts
  useEffect(() => {
    if (!startClick) return;

    // Start countdown timer only for graded assessments
    if (isGraded && timeLimitMinutes) {
      const totalSeconds = timeLimitMinutes * 60;
      setTimeLeft(totalSeconds);
      totalTimeRef.current = totalSeconds;

      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            setShowTimeoutPopup(true);
            setUsedTime(totalTimeRef.current);
            if (onTimeout) {
              onTimeout();
            }
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [startClick, isGraded, timeLimitMinutes, onTimeout]);

  /**
   * Gets total time used in seconds
   * @returns {number} Total time used
   */
  const getUsedTime = () => {
    if (isGraded && timeLeft !== null) {
      return Math.max(0, totalTimeRef.current - (timeLeft || 0));
    }
    return usedTime;
  };

  /**
   * Gets formatted time used
   * @returns {string} Formatted time string
   */
  const getFormattedTimeUsed = () => {
    return formatTime(getUsedTime());
  };

  return {
    timeLeft,
    usedTime,
    showTimeoutPopup,
    setShowTimeoutPopup,
    formatTime,
    getUsedTime,
    getFormattedTimeUsed,
  };
};

export default useTimer;


















