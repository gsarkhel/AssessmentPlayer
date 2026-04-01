import { useEffect, useState, useRef } from "react";
import { DeviceProvider } from "./contexts/DeviceContext";
import WrapperManagerProvider from "./components/WrapperManagerProvider";
import WrapperOrientationDemo from "./components/WrapperOrientationDemo";
import "./styles/index.css";
import "./App.css";
import AssessmentPage from "./AssessmentPage";
import { assessmentData } from "./mock";
import { LOGIN } from "./config/env";

function App() {
  const [assessmentSlug, setAssessmentSlug] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [userData, setUserData] = useState({ user: "", student: "" });
  const [userDetailsReady, setUserDetailsReady] = useState(false);
  const [scormUserDetailsError, setScormUserDetailsError] = useState(false);
  const appWrapperRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [leftOffset, setLeftOffset] = useState(0);

  const handleSubmit = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    let email = "admin@example.com";
    let password = "password";
    let loginConfig = {
      student_id: "",
      status: "active",
      location: "1",
    };
    try {
      const res = await fetch(LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...loginConfig }),
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("_tk", data.access_token);
        setIsLoggedIn(true);
      } else {
        console.log("Invalid credentials - using dummy login with mock data");
        // Use dummy login and mock data when login fails
        localStorage.setItem("_tk", "dummy_token_for_mock_data");
        setIsLoggedIn(true);
        setAssessmentSlug(assessmentData.assessmentID);
        setLoginError(null); // Clear error since we're proceeding with dummy login
        console.log("Dummy login successful - using mock assessment data");
      }
    } catch (error) {
      console.error("Login failed - using dummy login with mock data:", error);
      // Use dummy login and mock data when network error occurs
      localStorage.setItem("_tk", "dummy_token_for_mock_data");
      setIsLoggedIn(true);
      setAssessmentSlug(assessmentData.assessmentID);
      setLoginError(null); // Clear error since we're proceeding with dummy login
      console.log("Dummy login successful - using mock assessment data");
    } finally {
      setIsLoggingIn(false);
    }
  };

  useEffect(() => {
    handleSubmit();
  }, []);

  // Function to request config from parent window
  const requestConfig = () => {
    if (window.parent && window.parent !== window) {
      console.log("Requesting config from parent window");
      window.parent.postMessage({
        type: "getConfig"
      }, "*");
    } else {
      // No parent window available - use mock data
      setAssessmentSlug(assessmentData.assessmentID);
      setUserData({ user: assessmentData.user, student: assessmentData.student });
      setUserDetailsReady(true);
      setScormUserDetailsError(false);
    }
  };

  // Add postMessage listener for config data
  useEffect(() => {
    let configTimeout;
    let userDetailsReceived = false; // Flag to track if user details were received

    const handleMessage = (event) => {
      // Verify the origin for security (adjust as needed)
      // if (event.origin !== "expected-origin") return;
      console.log(event, 'event handleMessage');

      if (event.data && event.data.type === "user") {
        // Handle dedicated user message from wrapper
        const userDataReceived = event.data.data;
        console.log("Received user message:", userDataReceived);
        if (userDataReceived && (userDataReceived.id || userDataReceived.name || userDataReceived.student || userDataReceived.user)) {
          // Map wrapper user payload to what AssessmentPage expects:
          // - `user` should be a display name
          // - `student` should be the learner/student id
          const userValue =
            userDataReceived.user ||
            userDataReceived.name ||
            userDataReceived.student_name ||
            "";
          const studentValue =
            userDataReceived.student ||
            userDataReceived.id ||
            "";

          const nextUserData = { user: userValue, student: studentValue };
          setUserData({
            user: nextUserData.user,
            student: nextUserData.student
          });
          console.log("Set user data from user message:", {
            user: nextUserData.user,
            student: nextUserData.student
          });

          if (nextUserData.user && nextUserData.student) {
            userDetailsReceived = true;
            setUserDetailsReady(true);
            setScormUserDetailsError(false);
            if (configTimeout) {
              clearTimeout(configTimeout);
              configTimeout = null;
            }
          }
        }
      } else if (event.data && event.data.type === "config") {
        const config = event.data.data;
        console.log("Received config:", config);

        // Only handle assessment type
        if (config.type === "assessment" || !config.type) {
          setAssessmentSlug(config.id || assessmentData.assessmentID);
        }

        // Extract user data from config if available
        // config.user could be an object {id, name} from SCORM wrapper or a string
        if (config.user) {
          let userValue = "";
          let studentValue = "";

          if (typeof config.user === 'object') {
            // Map wrapper payload to what AssessmentPage expects:
            // - `user` should be a display name
            // - `student` should be the learner/student id
            userValue =
              config.user.user ||
              config.user.name ||
              config.user.student_name ||
              "";
            studentValue =
              config.user.student ||
              config.user.id ||
              "";
          } else {
            // If `config.user` is just an id, treat it as `student` (learner id)
            studentValue = config.user;
          }

          // If wrapper provides student name separately, it should map to `user` (display name)
          if (config.student_name) {
            userValue = config.student_name;
          }

          setUserData({
            user: userValue,
            student: studentValue
          });
          console.log("Set user data from config:", {
            user: userValue,
            student: studentValue
          });

          if (userValue && studentValue) {
            userDetailsReceived = true;
            setUserDetailsReady(true);
            setScormUserDetailsError(false);
            if (configTimeout) {
              clearTimeout(configTimeout);
              configTimeout = null;
            }
          } else {
            requestConfig();
          }
        } else {
          requestConfig();
        }
      }
    };

    window.addEventListener("message", handleMessage);

    // Request config from parent window after login
    if (isLoggedIn && !isLoggingIn) {
      requestConfig();

      // Set timeout to fallback to mock data if no response from parent
      if (window.parent && window.parent !== window) {
        configTimeout = setTimeout(() => {
          // If we never got user details from the SCORM wrapper, stop and show an error.
          if (!userDetailsReceived) {
            console.warn("No user details received from parent SCORM wrapper");
            setScormUserDetailsError(true);
            setUserDetailsReady(false);
          }
        }, 6000); // 6 second timeout
      }
    }

    // Cleanup listener and timeout on component unmount
    return () => {
      window.removeEventListener("message", handleMessage);
      if (configTimeout) {
        clearTimeout(configTimeout);
      }
    };
  }, [isLoggedIn, isLoggingIn]);

  // Calculate scale to fit window dimensions
  useEffect(() => {
    const calculateScale = () => {
      if (!appWrapperRef.current) return;

      const wrapper = appWrapperRef.current;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Temporarily remove transform to get natural dimensions
      const currentTransform = wrapper.style.transform;
      const currentTransformOrigin = wrapper.style.transformOrigin;
      wrapper.style.transform = 'none';
      wrapper.style.transformOrigin = 'top left';
      
      // Force a reflow to ensure accurate measurements
      void wrapper.offsetWidth;
      
      // Get the natural dimensions of the content
      const naturalWidth = wrapper.scrollWidth || wrapper.offsetWidth;
      const naturalHeight = wrapper.scrollHeight || wrapper.offsetHeight;

      // Restore transform
      wrapper.style.transform = currentTransform;
      wrapper.style.transformOrigin = currentTransformOrigin;

      // Only calculate scale if we have valid dimensions
      if (naturalWidth > 0 && naturalHeight > 0) {
        // Calculate scale factors for both dimensions
        const scaleX = windowWidth / naturalWidth;
        const scaleY = windowHeight / naturalHeight;

        // If content is wider than window, scale down to fit
        // If content is narrower than window, don't scale up (keep at 1)
        // Always ensure content fits in height
        let newScale;
        if (naturalWidth > windowWidth) {
          // Content is wider - scale down to fit both width and height
          newScale = Math.min(scaleX, scaleY);
        } else {
          // Content is narrower - only scale if needed for height, don't scale up for width
          newScale = Math.min(1, scaleY);
        }

        setScale(newScale);

        // Calculate horizontal offset for centering when content is smaller than window
        const scaledWidth = naturalWidth * newScale;
        if (scaledWidth < windowWidth) {
          // Center align horizontally
          setLeftOffset((windowWidth - scaledWidth) / 2);
        } else {
          // Stick to left edge
          setLeftOffset(0);
        }
      }
    };

    // Delay calculation to ensure content is rendered
    const timeoutId = setTimeout(() => {
      calculateScale();
    }, 100);

    // Recalculate on window resize with debounce
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        calculateScale();
      }, 150);
    };

    window.addEventListener('resize', handleResize);

    // Use ResizeObserver to detect content size changes
    let resizeObserver;
    if (appWrapperRef.current) {
      resizeObserver = new ResizeObserver(() => {
        // Debounce resize observer callbacks
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          calculateScale();
        }, 150);
      });
      resizeObserver.observe(appWrapperRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [assessmentSlug, isLoggedIn, isLoggingIn]);

  return (
    // <DeviceProvider>
    <div 
      ref={appWrapperRef}
      className="app-Wrapper"
      style={{
        transform: `scale(${scale})`,
        left: `${leftOffset}px`,
      }}
    >
      {isLoggingIn ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Logging in...</p>
          </div>
        </div>
      ) : scormUserDetailsError ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-600 mb-4">
              SCORM user details were not received. Please open the player inside the SCORM wrapper.
            </p>
          </div>
        </div>
      ) : userDetailsReady && assessmentSlug ? (
        <AssessmentPage
          assessmentSlug={assessmentSlug}
          isLoggedIn={isLoggedIn}
          userData={userData}
        />
      ) : assessmentSlug ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-600">Waiting for user details from SCORM...</p>
            <p className="text-sm text-gray-500 mt-2">
              Please ensure the player is loaded within a parent frame.
            </p>
          </div>
        </div>
      ) : loginError ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-600 mb-4">{loginError}</p>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Retry Login
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Waiting for configuration...</p>
            <p className="text-sm text-gray-500 mt-2">
              Please ensure the player is loaded within a parent frame
            </p>
          </div>
        </div>
      )}
    </div>

    // </DeviceProvider>
  );
  
}

export default App;
