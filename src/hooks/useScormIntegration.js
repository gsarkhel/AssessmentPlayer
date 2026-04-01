import { useState, useEffect } from 'react';
import { assessmentData } from '../mock';

/**
 * Custom hook for SCORM integration
 * Handles suspend data retrieval, user data from SCORM, and SCORM availability
 * 
 * @param {boolean} isLoggedIn - Whether user is logged in
 * @param {Object} propUserData - User data from props
 * @returns {Object} SCORM state and functions
 */
export const useScormIntegration = (isLoggedIn, propUserData) => {
  const [userData, setUserData] = useState({ user: "", student: "" });
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [scormAvailable, setScormAvailable] = useState(null); // null = checking, true = available, false = not available
  const [userDataFromScorm, setUserDataFromScorm] = useState(false);
  const [scormError, setScormError] = useState(false);
  const [suspendData, setSuspendData] = useState({});

  /**
   * Retrieves suspend data from SCORM
   * @returns {Promise<Object>} Suspend data object
   */
  const getSuspendData = () => {
    return new Promise((resolve) => {
      console.log('[getSuspendData] Starting suspend data retrieval...');
      let timeout;
      let messageReceived = false;
      
      function handle(event) {
        if (event.data && event.data.type === "data") {
          messageReceived = true;
          if (timeout) clearTimeout(timeout);
          window.removeEventListener("message", handle);
          
          try {
            const rawData = event.data?.data;
            console.log('[getSuspendData] Raw data received:', rawData);
            
            if (!rawData || rawData === '' || rawData === 'null' || rawData === 'undefined') {
              console.log('[getSuspendData] No suspend data available, using empty object');
              setScormAvailable(true);
              setLoadingUserData(false);
              resolve({});
              return;
            }
            
            const data = JSON.parse(rawData);
            console.log('[getSuspendData] Parsed suspend data:', data);
            
            // Extract user and student data from SCORM
            if (data?.user || data?.student) {
              const studentValue = data.student || assessmentData.student;
              setUserData({
                user: data.user || assessmentData.user,
                student: studentValue
              });
              setUserDataFromScorm(true);
              setScormAvailable(true);
              if (studentValue && studentValue !== "") {
                setLoadingUserData(false);
              }
            } else {
              setScormAvailable(true);
              setLoadingUserData(false);
            }
            
            resolve(data);
          } catch (e) {
            console.error("[getSuspendData] Failed to parse suspend_data", e);
            setScormAvailable(true);
            setLoadingUserData(false);
            resolve({});
          }
        }
      }
      
      timeout = setTimeout(() => {
        if (!messageReceived) {
          window.removeEventListener("message", handle);
          console.warn('[getSuspendData] Timeout - no response from SCORM after 5 seconds');
          setLoadingUserData(false);
          resolve({});
        }
      }, 5000);
      
      window.addEventListener("message", handle);
      
      if (window.top && window.top !== window) {
        try {
          console.log('[getSuspendData] Sending getData request to parent window...');
          window.top.postMessage({ type: "getData" }, "*");
        } catch (e) {
          console.error("[getSuspendData] Failed to request suspend data from SCORM:", e);
          if (timeout) clearTimeout(timeout);
          window.removeEventListener("message", handle);
          setScormAvailable(false);
          setLoadingUserData(false);
          resolve({});
        }
      } else {
        if (timeout) clearTimeout(timeout);
        window.removeEventListener("message", handle);
        console.warn('[getSuspendData] SCORM not available - window.top not accessible');
        setScormAvailable(false);
        setLoadingUserData(false);
        resolve({});
      }
    });
  };

  /**
   * Sends data to SCORM
   * @param {Object} data - Data to send
   */
  const sendDataToScorm = (data) => {
    if (window.top && window.top !== window) {
      try {
        console.log('[sendDataToScorm] Sending data to SCORM:', data);
        window.top.postMessage(
          {
            type: "setData",
            data: data,
          },
          "*"
        );
        console.log('[sendDataToScorm] Successfully sent data to SCORM');
      } catch (e) {
        console.error('[sendDataToScorm] Failed to send data to SCORM:', e);
      }
    } else {
      console.warn('[sendDataToScorm] Cannot send - window.top not available');
    }
  };

  /**
   * Sends completion status to SCORM
   * @param {string} status - Completion status
   */
  const sendCompletionToScorm = (status) => {
    window.top.postMessage(
      {
        type: "setCompletion",
        data: status,
      },
      "*"
    );
  };

  /**
   * Sends score to SCORM
   * @param {number} score - Score value
   * @param {number} min - Minimum score
   */
  const sendScoreToScorm = (score, min) => {
    window.top.postMessage(
      {
        type: "setScore",
        payload: {
          value: score,
          scaled: score / 100,
          max: 100,
          min: min || 0,
        },
      },
      "*"
    );
  };

  // Listen for config messages from SCORM
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event?.data?.type) return;

      switch (event.data.type) {
        case "data":
          const suspendData = event.data.data;
          try {
            if (!suspendData || suspendData === '' || suspendData === 'null' || suspendData === 'undefined') {
              console.log('No suspend data in message, skipping parse');
              break;
            }
            const parsedData = JSON.parse(suspendData);
            // Use parsedData to restore progress, etc.
          } catch (e) {
            console.error("Invalid suspend_data format", e);
          }
          break;
        case "config":
          const config = event.data.data;
          console.log("AssessmentPage received config message:", config);
          if (config && config.user) {
            let userValue = config.user.user || config.user.name;
            let studentValue = config.user.student || config.user.id;
            
            setUserData({
              user: userValue,
              student: studentValue
            });
            setUserDataFromScorm(true);
            setScormAvailable(true);
            if (studentValue && studentValue !== "") {
              setLoadingUserData(false);
            }
            console.log("AssessmentPage: Updated user data from config:", {
              user: userValue || "testUser",
              student: studentValue || "502265224"
            });
          }
          break;
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  // Initialize user data from props
  useEffect(() => {
    if (propUserData && (propUserData.user !== "" && propUserData.student !== "")) {
      console.log("Setting user data from App prop:", propUserData);
      setUserData(propUserData);
      if (propUserData.student && propUserData.student !== "") {
        setLoadingUserData(false);
      }
    } else {
      const defaultUserData = {
        user: assessmentData.user,
        student: assessmentData.student
      };
      setUserData(defaultUserData);
    }
  }, [propUserData]);

  // Set loading to false after timeout
  useEffect(() => {
    if (loadingUserData && isLoggedIn) {
      const timeout = setTimeout(() => {
        if (!userData.student || userData.student === "") {
          if (scormAvailable === false && !userDataFromScorm) {
            console.warn('User data loading timeout - SCORM not available and no user data from SCORM');
            setScormError(true);
          }
          setLoadingUserData(false);
        }
      }, 6000);
      
      return () => clearTimeout(timeout);
    }
  }, [loadingUserData, isLoggedIn, userData.student, scormAvailable, userDataFromScorm]);

  return {
    userData,
    setUserData,
    loadingUserData,
    scormAvailable,
    userDataFromScorm,
    scormError,
    setScormError,
    suspendData,
    setSuspendData,
    getSuspendData,
    sendDataToScorm,
    sendCompletionToScorm,
    sendScoreToScorm,
  };
};

export default useScormIntegration;


















