import React, { useEffect, useState, useRef, useCallback } from "react";
import Header from "./components/Header";
import BGOption from "./assets/BG_option1.svg"
import { assessmentData, assessmentOBJ } from "./mock";
import "./custom.css";
import MultipleChoice from "./components/MultipleChoice";
import SingleChoice from "./components/SingleChoice";
import MatchingTemp from "./components/MatchingTemp";
import Sequencing from "./components/Sequencing";
import SatisfactionScale from "./components/SatisfactionScale";
import { FaInfo, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import StartPage from "./components/StartPage";
import resultPage from "./assets/resultPage.png";
import FillInTheBlank from "./components/FillInTheBlank";
import DropDownTemp from "./components/DropDownTemp";
import LanguageSelection from "./components/LanguageSelection";
import ResultPage from "./components/ResultPage";
import QuestionLayoutTemplate from "./components/templates/QuestionLayoutTemplate";
import "./components/templates/QuestionLayout.css";
import useContent from "./hooks/useContent";
import { shuffleQuestions } from "./utils/shuffleOptions";
import { ASSESSMENTS, ATTEMPTS, getMediaStreamUrl } from "./config/env";

// New hooks and components
import useScormIntegration from "./hooks/useScormIntegration";
import useTimer from "./hooks/useTimer";
import useAnswerValidation from "./hooks/useAnswerValidation";
import useQuestionProcessing from "./hooks/useQuestionProcessing";
import ScormError from "./components/ErrorStates/ScormError";
import AssessmentNotFound from "./components/ErrorStates/AssessmentNotFound";
import AssessmentInactive from "./components/ErrorStates/AssessmentInactive";
import MaxAttemptsReached from "./components/ErrorStates/MaxAttemptsReached";
import TimeoutPopup from "./components/ErrorStates/TimeoutPopup";
import LoadingUserData from "./components/ErrorStates/LoadingUserData";
import NoQuestionsOrLanguages from "./components/ErrorStates/NoQuestionsOrLanguages";
import QuestionRenderer from "./components/QuestionRenderer";
import QuestionNavigation from "./components/QuestionNavigation";
import { calculateScore, evaluateAnswer } from "./utils/answerEvaluation";

/**
 * AssessmentPage Component
 * 
 * Main component for rendering and managing assessment flow.
 * 
 * REFACTORING NOTES:
 * This component has been refactored to improve maintainability and organization:
 * 
 * 1. Error States: Separated into reusable components in components/ErrorStates/
 *    - ScormError, AssessmentNotFound, AssessmentInactive, MaxAttemptsReached, 
 *      TimeoutPopup, LoadingUserData, NoQuestionsOrLanguages
 * 
 * 2. Utility Functions: Answer evaluation and score calculation moved to utils/answerEvaluation.js
 *    - evaluateAnswer(): Evaluates if a user's answer is correct
 *    - calculateScore(): Calculates total score for all questions
 * 
 * 3. Custom Hooks: Created in hooks/ directory (available for future integration)
 *    - useScormIntegration: Handles SCORM suspend data and user data
 *    - useTimer: Manages assessment timer
 *    - useAnswerValidation: Validates answers and manages submit button state
 *    - useQuestionProcessing: Processes questions by language
 *    - useAssessmentAPI: Manages API calls (start, submit, store response)
 * 
 * 4. Components: Question rendering and navigation separated
 *    - QuestionRenderer: Handles rendering of different question types
 *    - QuestionNavigation: Next button component
 * 
 * FUNCTIONALITY:
 * - Maintains all existing functionality
 * - SCORM integration for suspend data and user data
 * - Timer management for graded assessments
 * - Answer validation and scoring
 * - Language selection and question processing
 * - API integration for assessment data, attempts, and responses
 * 
 * @param {string} assessmentSlug - Assessment slug/ID
 * @param {boolean} isLoggedIn - Whether user is logged in
 * @param {Object} propUserData - User data from props
 */

// NOTE: 'decode' was previously imported from 'html-entities' but is no longer used – removed to keep the import list clean.

function stripHtml(html) {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || '';
}

const AssessmentPage = ({ assessmentSlug, isLoggedIn, userData: propUserData }) => {
  // Mapping of question types to the helper text that appears to the right of the title
 

  const APIBASEURL = ASSESSMENTS;

  // ---------------------------- React state ------------------------------------
  // `allData`   : full assessment object retrieved from API / mock
  // `page`      : zero-based index of the active question
  // `completed` : true once the last question is answered (or time expires)
  // `startClick`: true once the user presses the Start button (timer can begin)
  // `nextClick` : true after the user selects a language and presses Next
  // `responses` : map of { [pageIndex]: userResponse }
  // Several other state vars track SCORM suspend-data, attempts, timer, etc.
  const AssessmentID = assessmentSlug || assessmentData.assessmentID;
  const [allData, setAllData] = useState({});
  const [page, setPage] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [startClick, setstartClick] = useState(false);
  const [nextClick, setNextClick] = useState(false);
  const [responses, setResponses] = useState({});
  const [enabledSubmit, setEnabledSubmit] = useState(false);
  const [selectedLang, setSelectedLang] = useState("en");
  const [timeLeft, setTimeLeft] = useState(); // 10 minutes in seconds
  const [showTimeoutPopup, setShowTimeoutPopup] = useState(false);
  const [viewAnswer, setViewAnswer] = useState(false);
  const [attemptMeta, setAttemptMeta] = useState({});
  const [suspendData, SetSuspendData] = useState({});
  const [attemptCount, setAttemptCount] = useState(0);
  const [suspendDataAPI, setSuspendDataAPI] = useState({});
  const [attempt_id, setAttempt_id] = useState(0);
  const [isGraded, setIsGraded] = useState(true);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [assessmentNotFound, setAssessmentNotFound] = useState(false);
  const [maxAttemptsReached, setMaxAttemptsReached] = useState(false);
  const [maxAttemptsMessage, setMaxAttemptsMessage] = useState("");
  const [assessmentInactive, setAssessmentInactive] = useState(false);
  const [inactiveAssessmentMessage, setInactiveAssessmentMessage] = useState("");
  const [userData, setUserData] = useState({ user: "", student: "" });
  const [loadingUserData, setLoadingUserData] = useState(true); // Track loading state for user data from SCORM
  const [scormAvailable, setScormAvailable] = useState(null); // Track if SCORM is available (null = checking, true = available, false = not available)
  const [userDataFromScorm, setUserDataFromScorm] = useState(false); // Track if user data came from SCORM (not defaults)
  const [scormError, setScormError] = useState(false); // Track if SCORM error should be shown
  const [rankingOrderChanged, setRankingOrderChanged] = useState({}); // Track if Ranking question order has changed
  const [scaleFactor, setScaleFactor] = useState(1); // Scale factor for main container
  const [startApiError, setStartApiError] = useState(""); // Track start API error message
  const [isFinalSubmitting, setIsFinalSubmitting] = useState(false); // Prevent result screen until API flow completes
  const { get, isRTL, dir } = useContent(selectedLang );

  
  const timerRef = useRef(null);
  const totalTimeRef = useRef(0); // Stores initial total time
  const apiCallRef = useRef(new Set()); // Track API calls to prevent duplicates
  const detailsApiCallRef = useRef(false); // Ensure /details is called only once per assessment load
  const languageRestoredRef = useRef(false); // Track if language has been restored to prevent duplicate restorations
  const completedRef = useRef(false); // Track completion status for timer interval
  const completionSentRef = useRef(false); // Ensure completion is emitted once per result screen
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event?.data?.type) return;

      switch (event.data.type) {
        case "data":
          // Restore state here
          const suspendData = event.data.data;
          try {
            // Handle empty or null data
            if (!suspendData || suspendData === '' || suspendData === 'null' || suspendData === 'undefined') {
              console.log('No suspend data in message, skipping parse');
              break;
            }
            const parsedData = JSON.parse(suspendData);
            // console.log('Parsed suspend data:', parsedData);
            // Use parsedData to restore progress, etc.
          } catch (e) {
            console.error("Invalid suspend_data format", e);
            // console.error("Raw suspend_data:", suspendData);
          }
          break;
        case "config":
          // Handle config message if sent directly to AssessmentPage
          const config = event.data.data;
          console.log("AssessmentPage received config message:", config);
          if (config && config.user ) {
            let userValue = config.user.user || config.user.name ;
            let studentValue = config.user.student || config.user.id;
            
           
            
            setUserData({
              user: userValue,
              student: studentValue
            });
            // Mark that user data came from SCORM (config message)
            setUserDataFromScorm(true);
            setScormAvailable(true);
            // Set loading to false if student is available
            if (studentValue && studentValue !== "") {
              setLoadingUserData(false);
            }
            console.log("AssessmentPage: Updated user data from config:", {
              user: userValue || "testUser",
              student: studentValue || "502265224"
              // student:  "502265224"
            });
          }
          break;

        // Add other cases like 'location', 'completion' if needed
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  // Calculate scale factor for main container based on window size
  // This ensures the fixed-size container scales proportionally to fit the window
  useEffect(() => {
    const calculateScale = () => {
      const baseWidth = 1829; // Fixed base width for question container
      const baseHeight = 1060; // Fixed base height for question container
      const headerHeight = 94; // Header height
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight - headerHeight; // Account for header
      
      // Add padding to ensure container doesn't touch edges
      const padding = 40; // Padding on all sides
      const availableWidth = windowWidth - (padding * 2);
      const availableHeight = windowHeight - (padding * 2);
      
      // Ensure we have positive values
      if (availableWidth <= 0 || availableHeight <= 0) {
        setScaleFactor(0.25); // Fallback to minimum scale
        return;
      }
      
      // Calculate scale based on available space
      // IMPORTANT: CSS transform scale() doesn't change layout space, only visual size
      // The element still occupies 1200×800px in layout, but visually appears smaller
      // We need to ensure the VISUAL size (after scaling) fits within available space
      // Visual width = baseWidth * scale, Visual height = baseHeight * scale
      // These must be <= availableWidth and availableHeight
      const scaleX = availableWidth / baseWidth;
      const scaleY = availableHeight / baseHeight;
      
      // Use the smaller scale to ensure it fits both dimensions
      // This ensures the visually scaled container never exceeds the viewport
      // The parent container's overflow: hidden will clip any layout overflow
      const scale = Math.min(scaleX, scaleY);
      
      // Ensure scale never exceeds 1.0 (don't scale up) and never goes below 0.25
      // Add a small safety margin (0.98) to ensure it never touches edges
      const finalScale = Math.max(Math.min(scale * 0.98, 1.0), 0.25);
      
      setScaleFactor(finalScale);
    };

    // Calculate immediately
    // calculateScale();
    
    // Recalculate on window resize with debounce
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        // calculateScale();
      }, 50); // Reduced debounce for more responsive scaling
    };
    
    // window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!AssessmentID || !isLoggedIn) return;

    // IMPORTANT:
    // The /details API must run only after App.jsx receives SCORM config user details
    // and passes them into this component via `propUserData`.
    const hasUserDetailsFromApp =
      propUserData &&
      propUserData.user &&
      propUserData.user !== "" &&
      propUserData.student &&
      propUserData.student !== "";

    if (!hasUserDetailsFromApp) return;
    if (detailsApiCallRef.current) return;

    detailsApiCallRef.current = true;
    setLoadingUserData(false);
    setScormError(false);

    console.log("Calling /details from AssessmentPage with App user details:", {
      assessmentID: AssessmentID,
      user: propUserData.user,
      student: propUserData.student,
    });

    callAssessmentDataAPI({
      user: propUserData.user,
      student: propUserData.student,
    });
  }, [isLoggedIn, AssessmentID, propUserData?.user, propUserData?.student]);

  // If the assessment changes, allow the /details call again.
  useEffect(() => {
    detailsApiCallRef.current = false;
  }, [AssessmentID]);

  // Helper function to process questions by language (reused from LanguageSelection logic)
  // Defined early to avoid initialization order issues
  const processQuestionsByLanguage = useCallback((allData, selectedLang) => {
    // Build question list for the chosen language. If a top-level
    // question matches the language, use it. Otherwise look for a
    // translation that matches and merge it with the original so we
    // preserve meta-data (e.g. answer, group_id).
    let questionsByLang = (allData?.questions || [])
      .map((q) => {
        // 1️⃣ Exact language match on the root question
        if (q.language === selectedLang) {
          return q;
        }

        // 2️⃣ Try to find a matching translation inside `translations`
        if (Array.isArray(q.translations)) {
          const translated = q.translations.find(
            (t) => t.language === selectedLang
          );
          if (translated) {
            return {
              // Keep original question metadata first
              ...q,
              // Then override with translated fields
              ...translated,
              // Ensure we keep the translations array for later use
              translations: q.translations,
              // Guarantee the language property reflects the selection
              language: selectedLang,
            };
          }
        }

        // 3️⃣ No match for this question → exclude from list
        return null;
      })
      .filter(Boolean);

    // Shuffle questions if question_bank_shuffle is explicitly 1 or true
    // Only shuffle when question_bank_shuffle is exactly 1 (number) or true (boolean)
    // Do NOT shuffle when it's 0, false, null, undefined, or any other value
    const shouldShuffle = allData?.question_bank_shuffle === 1 || allData?.question_bank_shuffle === true;
    if (shouldShuffle) {
      console.log('Shuffling questions because question_bank_shuffle is:', allData?.question_bank_shuffle);
      questionsByLang = shuffleQuestions(questionsByLang);
    } else {
      console.log('NOT shuffling questions because question_bank_shuffle is:', allData?.question_bank_shuffle);
    }

    return questionsByLang;
  }, []);

  // Auto-restore language from suspend data when allData is loaded
  useEffect(() => {
    // Only proceed if we have allData with questions and languages
    if (!allData?.id || !allData?.questions || allData.questions.length === 0 || !allData?.languages || allData.languages.length === 0) {
      return;
    }

    // Check if we have a saved language in suspendData
    const savedLanguage = suspendData?.language;
    
    // Prevent duplicate restoration
    if (savedLanguage && !nextClick && !languageRestoredRef.current) {
      languageRestoredRef.current = true;
      console.log(`Auto-restoring language from suspend data: ${savedLanguage}`);
      
      // Process questions for the saved language
      const questionsByLang = processQuestionsByLanguage(allData, savedLanguage);
      
      // Update allData with processed questions (use functional update to avoid dependency issues)
      setAllData((prevAllData) => ({
        ...prevAllData,
        questions: questionsByLang,
      }));
      
      // Set selectedLang to match
      setSelectedLang(savedLanguage);
      
      // Ensure language is saved in suspend data (in case it wasn't already)
      const updatedSuspendData = {
        ...suspendData,
        language: savedLanguage,
      };
      SetSuspendData(updatedSuspendData);
      
      // Save to LMS suspend data (only if window.top is available)
      if (window.top && window.top !== window) {
        try {
          window.top.postMessage(
            {
              type: "setData",
              data: updatedSuspendData,
            },
            "*"
          );
        } catch (e) {
          console.warn("Failed to send language to SCORM:", e);
        }
      }
      
      // Skip language selection page by setting nextClick to true
      setNextClick(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allData?.id, allData?.questions?.length, allData?.languages?.length, suspendData?.language, nextClick, processQuestionsByLanguage]);

  // Initialize user data - prioritize prop from App, then assessmentData, then defaults
  useEffect(() => {
    if (propUserData && (propUserData.user !== "" && propUserData.student !== "")) {
      console.log("Setting user data from App prop:", propUserData);
      setUserData(propUserData);
      // User data from props is acceptable (parent might have gotten it from SCORM)
      // Don't set userDataFromScorm to true, but allow API call if SCORM check completes
      // Set loading to false if student is available
      if (propUserData.student && propUserData.student !== "") {
        setLoadingUserData(false);
      }
    } else {
      const defaultUserData = {
        user: assessmentData.user ,
        student: assessmentData.student 
      };
      setUserData(defaultUserData);
      // Default data - don't mark as from SCORM
      // If SCORM is not available, this will trigger an error
      // Set loading to false if student is available from defaults
      if (defaultUserData.student && defaultUserData.student !== "") {
        // Don't set loading to false here - wait for SCORM check
        // This ensures we show error if SCORM is not available
      }
    }
  }, [propUserData]);
  useEffect(() => {
    // Update completion ref for timer interval to check
    completedRef.current = completed;
    
    if (completed) {
      // Stop timer immediately when completed
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [completed]);

  useEffect(() => {
    // Reset gate when user is not on result screen
    if (!completed) {
      completionSentRef.current = false;
      return;
    }

    // Emit completion exactly once when result screen is reached
    if (!completionSentRef.current) {
      setCompletion("completed");
      completionSentRef.current = true;
    }
  }, [completed]);

  // Keep UI up-to-date when suspend-data changes (persists to LMS)
  useEffect(() => {
    if (completed) {
      // Future: setDataAPI(); // disabled until endpoint confirmed
    }
  }, [suspendDataAPI]);
  useEffect(() => {
    if (!startClick) return;

    // Reset API call tracking when starting a new assessment
    apiCallRef.current.clear();

    // Start countdown timer only for graded assessments
    if (isGraded) {
      const totalSeconds = allData?.time_limit_minutes * 60;
      // const totalSeconds =  30;
      setTimeLeft(totalSeconds);
      totalTimeRef.current = totalSeconds;

      timerRef.current = setInterval(() => {
        // Stop timer if assessment is completed
        if (completedRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return;
        }
        
        setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setShowTimeoutPopup(true);
          // Don't set completed to true on timeout - only show timeout popup
          return 0;
        }
          return prevTime - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [startClick]);
  useEffect(() => {
    if (!suspendData || Object.keys(suspendData).length === 0) return;
    // Sync cached suspend data for API payload/UI without re-emitting LMS events.
    // Emitting completion/score here can overwrite final "completed" on result screen.
    setSuspendDataAPI((prev) => ({
      ...(prev || {}),
      ...(suspendData || {}),
    }));
  }, [suspendData]);
 
  // Auto-start assessment if not graded and no description text
  // Note: If assessment has description (even if not graded), StartPage will be displayed
  useEffect(() => {
    // Only proceed if language is selected but assessment hasn't started
    if (!nextClick || startClick) return;
    
    // Check if assessment is not graded
    if (isGraded) return;
    
    // Check if there's no description text
    const hasDescription = allData?.description && 
                           typeof allData.description === 'string' && 
                           allData.description.trim().length > 0;
    const hasIntroScreenText = allData?.introScreenText && 
                               typeof allData.introScreenText === 'string' && 
                               allData.introScreenText.trim().length > 0;
    
    // Auto-start only if no description and no intro screen text
    // If description exists, StartPage will show instead
    if (!hasDescription && !hasIntroScreenText) {
      console.log('Auto-starting non-graded assessment with no description');
      StartAssessmentAPI();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextClick, startClick, isGraded, allData?.description, allData?.introScreenText]);

  useEffect(() => {
    getSuspendData().then((data) => {
      if (data && typeof data === 'object') {
        // data is already parsed by getSuspendData
        try {
          // Get current attempts from suspend data (this represents completed attempts)
          const currentAttempts = data?.attempts || 0;
          console.log(`Loading attempt count from suspend data: ${currentAttempts}`);
          
          // Sync attemptCount with suspend data
          setAttemptCount(currentAttempts);
          
          // Set attemptMeta with current data - only include safe primitive values
          const parsed = { 
            attempts: currentAttempts,
            lastAttemptDate: data?.lastAttemptDate || new Date().toISOString(),
            // Only include primitive values, not objects
            score: typeof data?.score === 'number' ? data.score : (typeof data?.score === 'string' ? parseFloat(data.score) : undefined),
            status: typeof data?.status === 'string' ? data.status : undefined,
            finalScore: typeof data?.finalScore === 'number' ? data.finalScore : (typeof data?.finalScore === 'string' ? parseFloat(data.finalScore) : undefined),
            finalStatus: typeof data?.finalStatus === 'string' ? data.finalStatus : undefined,
            totalTime: typeof data?.totalTime === 'string' ? data.totalTime : undefined,
            totalTimeSeconds: typeof data?.totalTimeSeconds === 'number' ? data.totalTimeSeconds : undefined
          };
          setAttemptMeta(parsed);
          
          // Store all suspend data including language
          SetSuspendData(data);
          
          // Check for saved language in suspend data
          if (data?.language) {
            console.log(`Found saved language in suspend data: ${data.language}`);
            setSelectedLang(data.language);
          }
        } catch (e) {
          // fallback if processing fails
          const fallbackAttempts = 0;
          setAttemptCount(fallbackAttempts);
          setAttemptMeta({
            attempts: fallbackAttempts,
            lastAttemptDate: new Date().toISOString(),
          });
          SetSuspendData({});
        }
      } else {
        // No data found - start fresh
        const initialAttempts = 0;
        setAttemptCount(initialAttempts);
        setAttemptMeta({
          attempts: initialAttempts,
          lastAttemptDate: new Date().toISOString(),
        });
        SetSuspendData({});
      }
      
    });
  }, []);
  
  // Set loading to false after timeout if we still don't have user data
  // This ensures the app doesn't stay in loading state indefinitely
  useEffect(() => {
    if (loadingUserData && isLoggedIn) {
      const timeout = setTimeout(() => {
        // If we still don't have student after 6 seconds, check SCORM status
        // If SCORM is not available and no user data from SCORM, show error
        if (!userData.student || userData.student === "") {
          if (scormAvailable === false && !userDataFromScorm) {
            console.warn('User data loading timeout - SCORM not available and no user data from SCORM');
            setScormError(true);
          }
          setLoadingUserData(false);
        }
      }, 6000); // 6 second timeout (1 second after getSuspendData timeout)
      
      return () => clearTimeout(timeout);
    }
  }, [loadingUserData, isLoggedIn, userData.student, scormAvailable, userDataFromScorm]);
  useEffect(() => {
    // console.log(allData, "enabledSubmit -", completed);
  }, [
    allData,
    nextClick,
    responses,
    enabledSubmit,
    page,
    completed,
    viewAnswer,
  ]);

  // Save suspend data to LMS whenever it changes
  useEffect(() => {
    if (Object.keys(suspendData).length > 0 && startClick) {
      console.log('[setSuspendData] Saving suspend data to LMS:', suspendData);
      if (window.top && window.top !== window) {
        try {
          window.top.postMessage(
            {
              type: "setData",
              data: suspendData,
            },
            "*"
          );
          console.log('[setSuspendData] Successfully sent suspend data to SCORM');
        } catch (e) {
          console.error('[setSuspendData] Failed to send suspend data to SCORM:', e);
        }
      } else {
        console.warn('[setSuspendData] Cannot send - window.top not available');
      }
    }
  }, [suspendData, startClick]);
  const setDataAPI = async () => {
    const apiURL =APIBASEURL + "/" + AssessmentID;
    const token = localStorage.getItem("_tk");
    const allCombineData = { ...allData, suspendData: suspendDataAPI ,
      user: userData.user || userData.student_name,//userData.user,
      student_id: userData.student || userData.student_id,//userData.student,
    };
    const stringData = JSON.stringify(allCombineData);

    // console.log("allCombineData ", allCombineData);
    try {
      const res = await fetch(apiURL, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json", // ⬅️ Required for JSON payload
        },
        body: stringData,
      });

      // const data = await res.json();
      // console.log("API response:", data);
    } catch (error) {
      console.error("Failed to send assessment data:", error);
    }
  };
  const setData = (finalScore = null, finalStatus = null, isCompletedOverride = null) => {
    // console.log("setData set ", suspendData);
    const isCompletedNow =
      typeof isCompletedOverride === "boolean" ? isCompletedOverride : completed;
    const completionStatus = isCompletedNow ? "completed" : "incomplete";
    let checkStatus = finalStatus || (suspendData?.score >= allData?.pass_score_percentage ? "pass" : "fail");
    const totalTimeFormatted = isGraded ? formatTime(allData?.time_limit_minutes * 60 - (timeLeft || 0)) : formatTime(0);
    const totalTimeSeconds = isGraded ? Math.max(0, (allData?.time_limit_minutes * 60) - (timeLeft || 0)) : 0;
    const finalScoreToUse = finalScore !== null ? finalScore : suspendData?.score;
    
    const suspendDataToSave = {
      ...suspendData,
      location: page,
      lessonStatus: completionStatus,
      lastAttempedDate: new Date().toISOString(),
      score: finalScoreToUse,
      status: checkStatus,
      totalTime: totalTimeFormatted,
      totalTimeSeconds: totalTimeSeconds,
      assessment_id: AssessmentID,
      user: userData.user || "testUser",
      student: userData.student || "testStudent",
      completed: isCompletedNow,
      finalScore: finalScoreToUse,
      finalStatus: checkStatus
    };

    setSuspendDataAPI({
      ...suspendDataAPI,
      ...suspendDataToSave,
      totalTime: totalTimeSeconds, // Ensure API gets seconds, not formatted time
    });

    // Send score to SCORM (only for graded assessments)
    const numericFinalScore =
      typeof finalScoreToUse === "number"
        ? finalScoreToUse
        : typeof finalScoreToUse === "string"
          ? parseFloat(finalScoreToUse)
          : NaN;
    if (isGraded && Number.isFinite(numericFinalScore)) {
      window.top.postMessage(
        {
          type: "setScore",
          payload: {
            value: numericFinalScore,
            scaled: numericFinalScore / 100,
            max: 100,
            min: allData?.pass_score_percentage || 0,
          },
        },
        "*"
      );
    }

    // Send suspend data to SCORM
    if (window.top && window.top !== window) {
      try {
        console.log('[setData] Sending suspend data to SCORM:', suspendDataToSave);
        window.top.postMessage(
          {
            type: "setData",
            data: suspendDataToSave,
          },
          "*"
        );
        console.log('[setData] Successfully sent suspend data to SCORM');
      } catch (e) {
        console.error('[setData] Failed to send suspend data to SCORM:', e);
      }
    } else {
      console.warn('[setData] Cannot send - window.top not available');
    }
  };
  const storeResponceAPI = async () => {
    console.log('storeResponceAPI called with:', {
      attempt_id,
      page,
      question: allData?.questions?.[page],
      response: responses[page],
      hasAttemptId: !!attempt_id,
      hasQuestion: !!allData?.questions?.[page],
      hasResponse: responses[page] !== undefined
    });
    
    // Prevent multiple calls by checking if we have valid data
    if (!attempt_id || !allData?.questions?.[page] || responses[page] === undefined) {
      console.log('storeResponceAPI: Missing required data, skipping call', {
        attempt_id,
        hasQuestion: !!allData?.questions?.[page],
        response: responses[page]
      });
      return;
    }
    
    // For Matching questions, skip submission if there are no selections
    // This prevents sending empty arrays that the API rejects
    if (allData?.questions?.[page]?.type === "Matching") {
      const selected = responses[page];
      const selections = selected?.selections || selected;
      
      console.log('storeResponceAPI: Matching question validation', {
        selected,
        selections,
        selectionsKeys: selections ? Object.keys(selections) : [],
        selectionsValues: selections ? Object.values(selections) : []
      });
      
      if (!selections || (typeof selections === 'object' && Object.keys(selections).length === 0)) {
        console.log('storeResponceAPI: Matching question has no selections, skipping call');
        return;
      }
      // Check if all selections are empty
      const hasAnySelection = Object.values(selections).some(val => 
        val !== null && val !== undefined && val !== ''
      );
      if (!hasAnySelection) {
        console.log('storeResponceAPI: Matching question has only empty selections, skipping call');
        return;
      }
    }

    // Create a unique key for this API call to prevent duplicates
    const callKey = `${attempt_id}-${page}-${JSON.stringify(responses[page])}`;
    
    // Check if we've already made this API call
    if (apiCallRef.current.has(callKey)) {
      console.log('storeResponceAPI: Already called for this question/answer combination, skipping');
      return;
    }

    // Mark this call as made
    apiCallRef.current.add(callKey);

    const apiURL = `${ATTEMPTS}/${attempt_id}/responses`;

    const question = allData?.questions?.[page];
    const selected = responses[page];

    // Format question options based on question type
    let questionOptions = [];
    if (question?.options?.choices) {
      questionOptions = question.options.choices.map(choice => choice.label || choice.value);
    } else if (question?.options?.max) {
      // For LikertScale, create options array from 1 to max
      questionOptions = Array.from({ length: question.options.max }, (_, i) => String(i + 1));
    } else if (Array.isArray(question?.options)) {
      questionOptions = question.options;
    }

    // Format selected answer based on question type
    let selectedAnswer = [];
    if (question?.type === "MultipleChoice" || question?.type === "TrueFalse") {
      // For MultipleChoice/TrueFalse, convert selected option objects to indices
      // The API expects indices to match question_answer format
      const choices = question?.options?.choices || [];
      
      if (Array.isArray(selected)) {
        // Multiple selection mode - convert each option to its index
        selectedAnswer = selected.map(option => {
          // Find the index of this option in choices array
          const optionValue = option.value != null ? String(option.value) : (option.label != null ? String(option.label) : String(option));
          const index = choices.findIndex(choice => {
            const choiceValue = choice.value != null ? String(choice.value) : String(choice.label || '');
            const choiceLabel = String(choice.label || '');
            return String(choiceValue) === String(optionValue) || String(choiceLabel) === String(optionValue);
          });
          return index >= 0 ? String(index) : null;
        }).filter(idx => idx !== null);
      } else if (selected && typeof selected === 'object') {
        // Single selection mode - convert option object to index
        const optionValue = selected.value != null ? String(selected.value) : (selected.label != null ? String(selected.label) : String(selected));
        const index = choices.findIndex(choice => {
          const choiceValue = choice.value != null ? String(choice.value) : String(choice.label || '');
          const choiceLabel = String(choice.label || '');
          return String(choiceValue) === String(optionValue) || String(choiceLabel) === String(optionValue);
        });
        selectedAnswer = index >= 0 ? [String(index)] : [];
      } else if (selected !== undefined && selected !== null) {
        // Fallback: if selected is already a string/number, try to find its index
        const selectedStr = String(selected);
        const index = choices.findIndex(choice => {
          const choiceValue = choice.value != null ? String(choice.value) : String(choice.label || '');
          const choiceLabel = String(choice.label || '');
          return String(choiceValue) === selectedStr || String(choiceLabel) === selectedStr;
        });
        selectedAnswer = index >= 0 ? [String(index)] : [selectedStr];
      }
    } else if (question?.type === "LikertScale") {
      // For LikertScale, selected is 0-based index, convert to 1-based
      selectedAnswer = [String(Number(selected) + 1)];
    } else if (question?.type === "Ranking") {
      // For Ranking questions, selected is an object like {item1: 1, item2: 2, ...}
      // Convert to array format: [item1, item2, ...] in order of their positions
      if (selected && typeof selected === 'object' && !Array.isArray(selected)) {
        // Remove orderChanged and hasValidAnswer flags if present (these are UI flags, not part of answer)
        const { orderChanged, hasValidAnswer, ...rankingObj } = selected;
        
        // Filter out any invalid entries (non-numeric positions)
        const validEntries = Object.entries(rankingObj)
          .filter(([, pos]) => typeof pos === 'number' && pos > 0);
        
        if (validEntries.length > 0) {
          // Convert object to array sorted by position (value)
          const sortedEntries = validEntries
            .sort(([, posA], [, posB]) => posA - posB)
            .map(([item]) => item);
          
          selectedAnswer = sortedEntries;
        } else {
          // If no valid entries, check if it's an empty object or has invalid data
          console.warn('Ranking question: Invalid answer format', selected);
          selectedAnswer = [null];
        }
      } else if (Array.isArray(selected)) {
        selectedAnswer = selected.map(item => item.label || item.value || String(item));
      } else {
        console.warn('Ranking question: Answer is not in expected format', selected);
        selectedAnswer = [null];
      }
    } else if (question?.type === "Matching") {
      // For Matching questions, selected is a selections object like { image_0: "value1", image_1: "value2" }
      // or { text_0: "value1", text_1: "value2" }
      // Convert to array of objects with left/right pairs: [{left: "...", right: "..."}, ...]
      if (selected && typeof selected === 'object' && !Array.isArray(selected)) {
        // Extract selections if in new format { selections: {...}, isValid: boolean }
        const selections = selected.selections || selected;
        
        if (Object.keys(selections).length > 0) {
          const choices = question?.options?.choices || [];
          
          // Determine if this is image mode or text mode
          const rawImageChoices = choices.filter(choice => 
            (choice.media_url || choice.image || choice.video)
          );
          const isImageMode = rawImageChoices.length > 0;
          
          // Order images based on answer when shuffle is disabled (same logic as DropdownMatchingTemplate)
          let imageChoices = rawImageChoices;
          const shuffleAnswerOptions = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                      allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
          
          if (!shuffleAnswerOptions && question.answer && Array.isArray(question.answer) && question.answer.length > 0) {
            // Check if answer is in {left, right} format
            if (typeof question.answer[0] === 'object' && question.answer[0] !== null && 'left' in question.answer[0]) {
              // Order images by the order in the answer's left values (same as DropdownMatchingTemplate)
              const orderedImages = [];
              question.answer.forEach(pair => {
                const leftValue = String(pair.left || '').trim();
                const matchingImage = rawImageChoices.find(img => 
                  String(img.label || img.value || '').trim() === leftValue
                );
                if (matchingImage && !orderedImages.includes(matchingImage)) {
                  orderedImages.push(matchingImage);
                }
              });
              // Add any images not in answer (shouldn't happen, but safety check)
              rawImageChoices.forEach(img => {
                if (!orderedImages.includes(img)) {
                  orderedImages.push(img);
                }
              });
              imageChoices = orderedImages;
            }
          }
          
          // Get column types - handle both explicit columnTypes and fallback to column property
          const columnTypes = question?.options?.columnTypes || question?.options?.column_types || {};
          const textColumns = Object.entries(columnTypes)
            .filter(([_, type]) => String(type).toLowerCase() === 'text')
            .map(([col]) => col);
          
          // Determine primary text column - use columnTypes if available, otherwise detect from choices
          let primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
          if (!primaryTextColumn && !isImageMode) {
            // Fallback: detect primary column from choices (first column with text labels)
            const allColumns = [...new Set(choices.map(c => c.column).filter(Boolean))];
            const textOnlyColumns = allColumns.filter(col => {
              const colChoices = choices.filter(c => c.column === col);
              return colChoices.some(c => typeof c.label === 'string' && c.label.trim().length > 0 && !c.media_url && !c.image && !c.video);
            });
            primaryTextColumn = textOnlyColumns.includes('A') ? 'A' : (textOnlyColumns[0] || 'A'); // Default to 'A' if not found
          }
          
          // Sort keys to maintain order (image_0, image_1, ... or text_0, text_1, ...)
          const sortedKeys = Object.keys(selections).sort((a, b) => {
            // Extract numeric part for sorting
            const numA = parseInt(a.replace(/[^0-9]/g, '')) || 0;
            const numB = parseInt(b.replace(/[^0-9]/g, '')) || 0;
            return numA - numB;
          });
          
          console.log('Matching question formatting:', {
            sortedKeys,
            selections,
            isImageMode,
            primaryTextColumn,
            choicesCount: choices.length,
            choices: choices.map(c => ({ column: c.column, label: c.label, value: c.value }))
          });
          
          // Convert to array of objects with left/right pairs
          selectedAnswer = sortedKeys.map(key => {
            const rightValue = selections[key];
            
            console.log(`Processing key ${key}:`, { rightValue });
            
            // Skip if value is empty
            if (!rightValue || rightValue === '' || rightValue === null || rightValue === undefined) {
              console.log(`Skipping ${key}: empty value`);
              return null;
            }
            
            let leftValue = null;
            
            if (key.startsWith('image_')) {
              // For image mode, images don't have labels, so we need to find the left value differently
              // The left value should identify the image uniquely
              const imageIndex = parseInt(key.replace('image_', ''));
              const imageChoice = imageChoices[imageIndex];
              
              if (imageChoice) {
                // Priority 1: Use media_url filename as identifier (most reliable for images)
                if (imageChoice.media_url) {
                  const mediaUrlParts = imageChoice.media_url.split('/');
                  leftValue = mediaUrlParts[mediaUrlParts.length - 1] || imageChoice.media_url;
                } else if (imageChoice.image) {
                  const imageParts = imageChoice.image.split('/');
                  leftValue = imageParts[imageParts.length - 1] || imageChoice.image;
                } else if (imageChoice.video) {
                  const videoParts = imageChoice.video.split('/');
                  leftValue = videoParts[videoParts.length - 1] || imageChoice.video;
                }
                
                // Priority 2: Try to find Column B choice matchValue (if it links to this image)
                if (!leftValue) {
                  const columnBChoices = choices.filter(choice => {
                    const isColumnB = choice.column === 'B';
                    const hasLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                    const noMedia = !choice.media_url && !choice.image && !choice.video;
                    return isColumnB && hasLabel && noMedia;
                  });
                  
                  const matchingColumnBChoice = columnBChoices.find(choice => {
                    const labelMatches = String(choice.label || '').trim() === String(rightValue).trim();
                    return labelMatches;
                  });
                  
                  if (matchingColumnBChoice && matchingColumnBChoice.matchValue) {
                    leftValue = String(matchingColumnBChoice.matchValue);
                  }
                }
                
                // Priority 3: Use matchValue from image itself if available
                if (!leftValue && imageChoice.matchValue) {
                  leftValue = String(imageChoice.matchValue);
                }
                
                // Priority 4: Use image label if available (usually null for images, but check anyway)
                if (!leftValue && imageChoice.label) {
                  leftValue = String(imageChoice.label);
                }
                
                // Priority 5: Use image value if available
                if (!leftValue && imageChoice.value) {
                  leftValue = String(imageChoice.value);
                }
                
                // Last resort: use a generated identifier based on image index
                if (!leftValue) {
                  leftValue = `image_${imageIndex}`;
                }
                
                console.log(`Image ${key} left value resolution:`, {
                  imageIndex,
                  rightValue,
                  imageChoice: {
                    media_url: imageChoice.media_url,
                    label: imageChoice.label,
                    matchValue: imageChoice.matchValue
                  },
                  finalLeftValue: leftValue
                });
              }
            } else if (key.startsWith('text_')) {
              // For text mode, get the text prompt label
              const textIndex = parseInt(key.replace('text_', ''));
              
              // Get text prompts - handle both with and without columnTypes
              let rawTextPrompts = [];
              if (primaryTextColumn) {
                rawTextPrompts = choices.filter(choice => {
                  const matchesColumn = choice.column === primaryTextColumn;
                  const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                  const noMedia = !choice.media_url && !choice.image && !choice.video;
                  return matchesColumn && hasTextLabel && noMedia;
                });
              } else {
                // Fallback: get all text choices (no media) sorted by column
                rawTextPrompts = choices.filter(choice => {
                  const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                  const noMedia = !choice.media_url && !choice.image && !choice.video;
                  return hasTextLabel && noMedia;
                }).sort((a, b) => {
                  // Sort by column (A first, then B, etc.)
                  const colA = a.column || 'Z';
                  const colB = b.column || 'Z';
                  return colA.localeCompare(colB);
                });
              }
              
              // Order text prompts based on answer when shuffle is disabled (same logic as DropdownMatchingTemplate)
              let textPrompts = rawTextPrompts;
              // Use the same shuffleAnswerOptions variable already defined above
              
              if (!shuffleAnswerOptions && question.answer && Array.isArray(question.answer) && question.answer.length > 0) {
                // Check if answer is in {left, right} format
                if (typeof question.answer[0] === 'object' && question.answer[0] !== null && 'left' in question.answer[0]) {
                  // Order prompts by the order in the answer's left values (same as DropdownMatchingTemplate)
                  const orderedPrompts = [];
                  question.answer.forEach(pair => {
                    const leftValue = String(pair.left || '').trim();
                    const matchingPrompt = rawTextPrompts.find(prompt => 
                      String(prompt.label || prompt.value || '').trim() === leftValue
                    );
                    if (matchingPrompt && !orderedPrompts.includes(matchingPrompt)) {
                      orderedPrompts.push(matchingPrompt);
                    }
                  });
                  // Add any prompts not in answer (shouldn't happen, but safety check)
                  rawTextPrompts.forEach(prompt => {
                    if (!orderedPrompts.includes(prompt)) {
                      orderedPrompts.push(prompt);
                    }
                  });
                  textPrompts = orderedPrompts;
                }
              }
              
              if (textPrompts[textIndex]) {
                leftValue = textPrompts[textIndex].label || textPrompts[textIndex].value || '';
              } else {
                console.warn(`Matching question: Text prompt not found at index ${textIndex}`, {
                  textIndex,
                  textPromptsCount: textPrompts.length,
                  rawTextPromptsCount: rawTextPrompts.length,
                  primaryTextColumn,
                  shuffleAnswerOptions,
                  choices: choices.map(c => ({ column: c.column, label: c.label }))
                });
              }
            }
            
            // Return object with left/right pair
            if (leftValue) {
              return {
                left: String(leftValue),
                right: String(rightValue)
              };
            } else {
              console.warn(`Matching question: Could not find left value for key ${key}`, {
                key,
                rightValue,
                isImageMode,
                primaryTextColumn,
                choicesCount: choices.length
              });
            }
            
            return null;
          }).filter(item => item !== null); // Remove null entries
          
          console.log('Matching question formatted selectedAnswer:', selectedAnswer);
          
          // If all values are null or empty, keep as empty array (API expects array type)
          // The API will validate if empty arrays are allowed
          if (selectedAnswer.length === 0) {
            console.warn('Matching question: selectedAnswer is empty after formatting!', {
              sortedKeys,
              selections,
              choices: choices.map(c => ({ column: c.column, label: c.label }))
            });
            selectedAnswer = [];
          }
        } else {
          console.warn('Matching question: Empty selections object', selected);
          selectedAnswer = [];
        }
      } else {
        console.warn('Matching question: Answer is not in expected format', selected);
        selectedAnswer = [];
      }
    } else if (Array.isArray(selected)) {
      selectedAnswer = selected.map(item => item.label || item.value);
    } else if (selected && typeof selected === 'object') {
      selectedAnswer = [selected.label || selected.value];
    } else if (selected !== undefined && selected !== null) {
      selectedAnswer = [String(selected)];
    }

    // Format question answer
    let questionAnswer = [];
    if (question?.type === "Ranking") {
      // For Ranking questions, answer could be object or array
      if (question.answer && typeof question.answer === 'object' && !Array.isArray(question.answer)) {
        // Convert object format to array format
        const validEntries = Object.entries(question.answer)
          .filter(([, pos]) => typeof pos === 'number' && pos > 0);
        
        if (validEntries.length > 0) {
          questionAnswer = validEntries
            .sort(([, posA], [, posB]) => posA - posB)
            .map(([item]) => String(item));
        } else {
          questionAnswer = [];
        }
      } else if (Array.isArray(question?.answer)) {
        questionAnswer = question.answer.map(ans => String(ans));
      } else if (question?.answer !== undefined && question?.answer !== null) {
        questionAnswer = [String(question.answer)];
      }
    } else if (question?.type === "Matching") {
      // For Matching questions, answer is an array of objects with left/right pairs
      // Keep the original format: [{left: "...", right: "..."}, ...]
      if (Array.isArray(question?.answer)) {
        // Check if it's already in the correct format (array of objects)
        if (question.answer.length > 0 && typeof question.answer[0] === 'object' && question.answer[0] !== null) {
          // Already in correct format, keep as is
          questionAnswer = question.answer;
        } else {
          // Legacy format or string array, convert to string array
          questionAnswer = question.answer.map(ans => String(ans));
        }
      } else if (question?.answer !== undefined && question?.answer !== null) {
        questionAnswer = [question.answer];
      }
    } else if (question?.type === "MultipleChoice" || question?.type === "TrueFalse") {
      // For MultipleChoice/TrueFalse, convert answer to indices to match selected_answer format
      const choices = question?.options?.choices || [];
      if (Array.isArray(question?.answer)) {
        questionAnswer = question.answer.map(ans => {
          const ansStr = String(ans);
          // Check if answer is already an index (numeric string)
          if (/^\d+$/.test(ansStr)) {
            return ansStr; // Already an index
          }
          // Convert value/label to index
          const index = choices.findIndex(choice => {
            const choiceValue = choice.value != null ? String(choice.value) : String(choice.label || '');
            const choiceLabel = String(choice.label || '');
            return String(choiceValue) === ansStr || String(choiceLabel) === ansStr;
          });
          return index >= 0 ? String(index) : ansStr;
        });
      } else if (question?.answer !== undefined && question?.answer !== null) {
        const ansStr = String(question.answer);
        // Check if answer is already an index (numeric string)
        if (/^\d+$/.test(ansStr)) {
          questionAnswer = [ansStr];
        } else {
          // Convert value/label to index
          const index = choices.findIndex(choice => {
            const choiceValue = choice.value != null ? String(choice.value) : String(choice.label || '');
            const choiceLabel = String(choice.label || '');
            return String(choiceValue) === ansStr || String(choiceLabel) === ansStr;
          });
          questionAnswer = index >= 0 ? [String(index)] : [ansStr];
        }
      }
    } else if (Array.isArray(question?.answer)) {
      questionAnswer = question.answer.map(ans => String(ans));
    } else if (question?.answer !== undefined && question?.answer !== null) {
      questionAnswer = [String(question.answer)];
    }

    // Determine if answer is correct
    const evaluateAnswer = (question, userAnswer) => {
      if (!question || userAnswer == null) return false;

      switch (question.type) {
        case "MultipleChoice":
        case "TrueFalse": {
          const { choices = [], multiple: allowMulti } = question.options || {};
          let answersArr = [];
          if (Array.isArray(userAnswer)) {
            answersArr = userAnswer;
          } else if (typeof userAnswer === "object") {
            answersArr = [userAnswer];
          }
          const correctChoices = choices.filter((c) => c.is_correct);
          if (allowMulti) {
            if (answersArr.length !== correctChoices.length) return false;
            return correctChoices.every((c) =>
              answersArr.some((a) => String(a.value ?? a.label) === String(c.value ?? c.label))
            );
          }
          return answersArr.some((a) => a?.is_correct);
        }
        case "LikertScale": {
          return String(Number(userAnswer) + 1) === String(question.answer);
        }
        case "Ranking": {
          try {
            // Convert userAnswer from object format to array format for comparison
            let userAnswerArray = [];
            let correctAnswerArray = [];
            
            // Handle userAnswer - could be object or array
            if (userAnswer && typeof userAnswer === 'object' && !Array.isArray(userAnswer)) {
              // Remove orderChanged flag if present
              const { orderChanged, ...rankingObj } = userAnswer;
              
              // Convert object to array sorted by position
              const validEntries = Object.entries(rankingObj)
                .filter(([, pos]) => typeof pos === 'number' && pos > 0);
              
              if (validEntries.length > 0) {
                userAnswerArray = validEntries
                  .sort(([, posA], [, posB]) => posA - posB)
                  .map(([item]) => String(item));
              }
            } else if (Array.isArray(userAnswer)) {
              userAnswerArray = userAnswer.map(item => String(item.label || item.value || item));
            } else {
              return false;
            }
            
            // Handle question.answer - could be object or array
            if (question.answer && typeof question.answer === 'object' && !Array.isArray(question.answer)) {
              // Convert object to array sorted by position
              const validEntries = Object.entries(question.answer)
                .filter(([, pos]) => typeof pos === 'number' && pos > 0);
              
              if (validEntries.length > 0) {
                correctAnswerArray = validEntries
                  .sort(([, posA], [, posB]) => posA - posB)
                  .map(([item]) => String(item));
              }
            } else if (Array.isArray(question.answer)) {
              correctAnswerArray = question.answer.map(ans => String(ans));
            } else {
              return false;
            }
            
            // Compare arrays element by element
            if (userAnswerArray.length !== correctAnswerArray.length) {
              console.log('Ranking validation: Length mismatch', {
                userLength: userAnswerArray.length,
                correctLength: correctAnswerArray.length,
                userAnswer: userAnswerArray,
                correctAnswer: correctAnswerArray
              });
              return false;
            }
            
            const isCorrect = userAnswerArray.every((item, index) => 
              String(item) === String(correctAnswerArray[index])
            );
            
            console.log('Ranking validation:', {
              userAnswer: userAnswerArray,
              correctAnswer: correctAnswerArray,
              isCorrect,
              originalUserAnswer: userAnswer,
              originalQuestionAnswer: question.answer
            });
            
            return isCorrect;
          } catch (e) {
            console.error('Error evaluating Ranking answer:', e, {
              userAnswer,
              questionAnswer: question.answer
            });
            return false;
          }
        }
        case "Matching": {
          try {
            // Extract user selections - handle both new format { selections: {...}, isValid: boolean } and old format
            const userSelections = userAnswer?.selections || userAnswer;
            
            // If userSelections is null, undefined, or empty, answer is incorrect
            if (!userSelections || (typeof userSelections === 'object' && Object.keys(userSelections).length === 0)) {
              console.log('Matching validation: No user selections provided');
              return false;
            }
            
            // Get choices from question options
            const choices = question?.options?.choices || [];
            if (!choices || choices.length === 0) {
              console.log('Matching validation: No choices found in question');
              return false;
            }
            
            // For dropdown matching (new format with image_X or text_X keys)
            // Check if this is dropdown format by looking for keys like image_0, text_0, etc.
            const isDropdownFormat = Object.keys(userSelections).some(key => 
              key.startsWith('image_') || key.startsWith('text_')
            );
            
            if (isDropdownFormat) {
              // Dropdown matching validation: compare each selection with matchValue
              let allCorrect = true;
              let checkedCount = 0;
              let totalExpectedSelections = 0;
              
              // Determine expected selections based on question type
              const imageChoices = choices.filter(choice => 
                (choice.media_url || choice.image || choice.video)
              );
              const textChoices = choices.filter(choice => 
                !choice.media_url && !choice.image && !choice.video
              );
              
              // Count expected selections
              if (imageChoices.length > 0) {
                totalExpectedSelections = imageChoices.length;
              } else if (textChoices.length > 0) {
                // For text mode, count prompts (primary text column)
                const columnTypes = question?.options?.columnTypes || question?.options?.column_types || {};
                const textColumns = Object.entries(columnTypes)
                  .filter(([_, type]) => String(type).toLowerCase() === 'text')
                  .map(([col]) => col);
                const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
                const textPrompts = choices.filter(choice =>
                  primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
                );
                totalExpectedSelections = textPrompts.length;
              }
              
              Object.keys(userSelections).forEach(key => {
                const userValue = userSelections[key];
                
                // Skip empty selections - they make the answer incorrect
                if (!userValue || userValue === '' || userValue === null || userValue === undefined) {
                  console.log(`Matching validation - ${key}: Empty selection found`);
                  allCorrect = false;
                  return; // Continue to next selection
                }
                
                // Find the corresponding choice item to get the matchValue
                let matchValue = null;
                let choiceItem = null;
                
                if (key.startsWith('image_')) {
                  // For image mode, find the image choice by index
                  const imageIndex = parseInt(key.replace('image_', ''));
                  if (imageChoices[imageIndex]) {
                    choiceItem = imageChoices[imageIndex];
                    matchValue = choiceItem.matchValue;
                  } else {
                    console.warn(`Matching validation - ${key}: Image choice not found at index ${imageIndex}`);
                  }
                } else if (key.startsWith('text_')) {
                  // For text mode, find the text choice by index
                  const textIndex = parseInt(key.replace('text_', ''));
                  const columnTypes = question?.options?.columnTypes || question?.options?.column_types || {};
                  const textColumns = Object.entries(columnTypes)
                    .filter(([_, type]) => String(type).toLowerCase() === 'text')
                    .map(([col]) => col);
                  const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
                  const textPrompts = choices.filter(choice =>
                    primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
                  );
                  if (textPrompts[textIndex]) {
                    choiceItem = textPrompts[textIndex];
                    matchValue = choiceItem.matchValue;
                  } else {
                    console.warn(`Matching validation - ${key}: Text prompt not found at index ${textIndex}`);
                  }
                } else {
                  console.warn(`Matching validation - ${key}: Unknown key format (should start with 'image_' or 'text_')`);
                }
                
                // Compare user selection with matchValue
                if (matchValue !== null && matchValue !== undefined) {
                  const isMatch = String(userValue) === String(matchValue);
                  if (!isMatch) {
                    allCorrect = false;
                  }
                  checkedCount++;
                  
                  console.log(`Matching validation - ${key}: userValue="${userValue}", matchValue="${matchValue}", isMatch=${isMatch}`, {
                    choiceItem: choiceItem ? { label: choiceItem.label, value: choiceItem.value, matchValue: choiceItem.matchValue } : null
                  });
                } else {
                  console.warn(`Matching validation - ${key}: Could not find matchValue for selection`, {
                    userValue,
                    choiceItem: choiceItem ? { label: choiceItem.label, value: choiceItem.value, hasMatchValue: 'matchValue' in choiceItem } : null,
                    availableKeys: choiceItem ? Object.keys(choiceItem) : null
                  });
                  allCorrect = false;
                }
              });
              
              // All selections must be correct, all expected selections must be present, and at least one selection must be checked
              const allSelectionsPresent = checkedCount === totalExpectedSelections;
              const isValid = allCorrect && allSelectionsPresent && checkedCount > 0;
              
              console.log('Matching validation (dropdown format):', {
                userSelections,
                isValid,
                checkedCount,
                totalExpectedSelections,
                allSelectionsPresent,
                allCorrect
              });
              
              return isValid;
            } else {
              // Legacy drag-and-drop matching format: compare JSON strings
              // This handles the old column-based matching format
              const ua = JSON.stringify(userAnswer);
              const qa = JSON.stringify(question.answer);
              const isMatch = ua === qa;
              
              console.log('Matching validation (legacy format):', {
                userAnswer,
                questionAnswer: question.answer,
                isMatch
              });
              
              return isMatch;
            }
          } catch (e) {
            console.error('Error evaluating Matching answer:', e, {
              userAnswer,
              questionAnswer: question.answer
            });
            return false;
          }
        }
        default:
          return false;
      }
    };

    let isCorrect = evaluateAnswer(question, selected);
    
    // For Matching questions with {left, right} format, compare pairs directly (order-independent)
    if (question?.type === "Matching" && 
        Array.isArray(questionAnswer) && 
        Array.isArray(selectedAnswer) &&
        questionAnswer.length > 0 && 
        selectedAnswer.length > 0 &&
        typeof questionAnswer[0] === 'object' && 
        questionAnswer[0] !== null &&
        'left' in questionAnswer[0] && 
        'right' in questionAnswer[0] &&
        typeof selectedAnswer[0] === 'object' && 
        selectedAnswer[0] !== null &&
        'left' in selectedAnswer[0] && 
        'right' in selectedAnswer[0]) {
      
      // Compare pairs as sets (order-independent)
      // Create normalized sets of pairs for comparison
      const normalizePair = (pair) => {
        const left = String(pair.left || '').trim();
        const right = String(pair.right || '').trim();
        return `${left}::${right}`;
      };
      
      const correctPairs = new Set(questionAnswer.map(normalizePair));
      const selectedPairs = new Set(selectedAnswer.map(normalizePair));
      
      // Check if sets are equal (same pairs, order-independent)
      if (correctPairs.size !== selectedPairs.size) {
        isCorrect = false;
      } else {
        // Check if all selected pairs exist in correct pairs
        isCorrect = Array.from(selectedPairs).every(pair => correctPairs.has(pair));
      }
      
      console.log('Matching question pair comparison:', {
        correctPairs: Array.from(correctPairs),
        selectedPairs: Array.from(selectedPairs),
        isCorrect,
        questionAnswer,
        selectedAnswer
      });
    }

    const stringData = {
      question_id: question.id,
      question_title: question.title,
      question_type: question.type.toLowerCase().replace(/([A-Z])/g, '_$1').toLowerCase(),
      question_options: questionOptions,
      question_media_type: question.media_type || null,
      question_media_url: question.media_url || null,
      question_language: question.language || selectedLang,
      question_tags: question.tags || [],
      question_answer: questionAnswer,
      selected_answer: selectedAnswer,
      user: userData.student || userData.user,//userData.student,
      student_id: userData.student || userData.user,//userData.user,
      is_correct: isCorrect,
      time_taken: isGraded ? Math.max(0, (allData?.time_limit_minutes * 60) - (timeLeft || 0)) : 0,
    };
    
      
    const token = localStorage.getItem("_tk");
    console.log('Making API call to:', apiURL);
    console.log('Original selected response:', selected);
    console.log('Formatted selected_answer:', selectedAnswer);
    console.log('Question type:', question?.type);
    console.log('Original question answer:', question?.answer);
    console.log('Formatted question_answer:', questionAnswer);
    console.log('Request payload:', stringData);
    console.log('Token available:', !!token);
    
    // Validate that question_answer is not empty for Ranking questions
    if (question?.type === "Ranking" && (!questionAnswer || questionAnswer.length === 0)) {
      console.error('Ranking question: question_answer is empty!', {
        questionId: question?.id,
        questionType: question?.type,
        originalAnswer: question?.answer,
        formattedAnswer: questionAnswer
      });
    }
    
    try {
      const res = await fetch(apiURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stringData),
      });
      
      if (res.ok) {
        const qdata = await res.json();
        console.log('storeResponceAPI success:', qdata);
      } else {
        console.warn('storeResponceAPI failed:', res.status, res.statusText, '- continuing with mock data mode');
      }
    } catch (error) {
      console.warn('storeResponceAPI error:', error, '- continuing with mock data mode');
    }
  };

  const finalizeAssessmentAndShowResult = async () => {
    if (isFinalSubmitting) return;
    setIsFinalSubmitting(true);
    try {
      // Ensure the last question response is stored first
      await storeResponceAPI();

      if (isGraded) {
        const score = showScore();
        const checkStatus =
          score >= allData?.pass_score_percentage ? "pass" : "fail";
        setData(score, checkStatus, true);
        await submitAssessmentAPI(score, checkStatus);
      } else {
        setData(null, "completed", true);
        await submitAssessmentAPI(null, null);
      }

      setCompleted(true);
    } finally {
      setIsFinalSubmitting(false);
    }
  };
useEffect(()=>{
  console.log(isGraded, "isGraded ");
},[isGraded])

useEffect(()=>{
  console.log("Attempt ID changed to:", attempt_id);
},[attempt_id])
  const StartAssessmentAPI = async()=>{
 //https://lms.mediantlabs.com/api/assessments/1/start
            // Clear any previous error
            setStartApiError("");
            
            // Take assessment id from allData or AssessmentID if available
            const assessmentIdToUse = allData?.id || AssessmentID;
            const apiURL =
              APIBASEURL + "/" + assessmentIdToUse + "/start";
            const token = localStorage.getItem("_tk");
            // const allCombineData = { ...allData, suspendData: suspendDataAPI };
            // Determine authoritative completed attempts:
            // - Prefer API-provided additional_attempts.last_attempt_number when available
            // - Fall back to suspend-data-derived attemptCount otherwise
            const apiLastAttemptRaw =
              allData?.additional_attempts?.last_attempt_number ??
              allData?.additional_attempts?.additional_attempts_granted?.last_attempt_number; // defensive
            const apiLastAttempt =
              typeof apiLastAttemptRaw === "number"
                ? apiLastAttemptRaw
                : apiLastAttemptRaw !== null && apiLastAttemptRaw !== undefined
                  ? Number(apiLastAttemptRaw)
                  : null;
            const completedAttempts = Number.isFinite(apiLastAttempt)
              ? Math.max(attemptCount || 0, apiLastAttempt)
              : (attemptCount || 0);

            // Compute attempt limit (prefer total_attempts_allowed from additional_attempts)
            const totalAttemptsAllowedRaw = allData?.additional_attempts?.total_attempts_allowed;
            const totalAttemptsAllowed =
              typeof totalAttemptsAllowedRaw === "number"
                ? totalAttemptsAllowedRaw
                : totalAttemptsAllowedRaw !== null && totalAttemptsAllowedRaw !== undefined
                  ? Number(totalAttemptsAllowedRaw)
                  : null;
            const attemptLimitRaw = allData?.attempt_limit;
            const attemptLimit =
              Number.isFinite(totalAttemptsAllowed)
                ? totalAttemptsAllowed
                : typeof attemptLimitRaw === "number"
                  ? attemptLimitRaw
                  : attemptLimitRaw !== null && attemptLimitRaw !== undefined
                    ? Number(attemptLimitRaw)
                    : null;

            // If we can determine attempts are exhausted, block start locally (avoids 403 + error flash)
            if (Number.isFinite(attemptLimit) && attemptLimit >= 0 && completedAttempts >= attemptLimit) {
              const msg = get("messages.noAttemptsLeft") || "You have reached the maximum number of attempts for this assessment";
              console.log("Start blocked locally - maximum attempts reached");
              setMaxAttemptsReached(true);
              setMaxAttemptsMessage(msg);
              setstartClick(false);
              setStartApiError(msg);
              return false;
            }

            // attemptCount represents completed attempts, so send completedAttempts + 1 for the new attempt
            const nextAttemptNumber = completedAttempts + 1;
            const stringData = {
              assessment_id: allData?.id,
              language: selectedLang,
              user: userData.student || userData.user,//userData.user,
              student_id: userData.student,//userData.student,
              attempt: nextAttemptNumber,
              totalTime: isGraded ? parseInt(allData?.time_limit_minutes) : 0,
              totalAttempt:1, // parseInt(allData?.attempt_limit),
              passingScore: parseInt(allData?.pass_score_percentage) || 40,
            };

            console.log("StartAssessmentAPI request payload:", stringData);
            try {
              const res = await fetch(apiURL, {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json", // ⬅️ Required for JSON payload
                },
                body: JSON.stringify(stringData),
              });

              let tempdata = null;
              try {
                const responseText = await res.text();
                tempdata = responseText ? JSON.parse(responseText) : {};
              } catch (parseError) {
                console.error("Failed to parse API response as JSON:", parseError);
                tempdata = {};
              }
              
              console.log("StartAssessmentAPI response:", tempdata);
              
              // Check for maximum attempts message in response (could be in message field or data.message)
              const responseMessage = tempdata?.message || tempdata?.data?.message || tempdata?.error?.message || "";
              
              if (responseMessage && responseMessage.toLowerCase().includes("maximum number of attempts")) {
                console.log("Maximum attempts reached - preventing assessment start");
                setMaxAttemptsReached(true);
                setMaxAttemptsMessage(responseMessage);
                setstartClick(false); // Prevent assessment from starting
                setStartApiError(responseMessage); // Set error message to display on screen
                return false;
              }
              
              if (res.ok) {
                console.log("Attempt ID from API:", tempdata?.data?.attempt_id);
                if (tempdata?.data?.attempt_id) {
                  setAttempt_id(tempdata?.data?.attempt_id);
                  console.log("Attempt ID set to:", tempdata?.data?.attempt_id);
                  setMaxAttemptsReached(false); // Reset max attempts flag if successful
                  setMaxAttemptsMessage(""); // Clear message
                  setStartApiError(""); // Clear any previous error
                  
                  // Update allData with additional_attempts from start API response if available
                  // This ensures ResultPage has the latest attempt information
                  if (tempdata?.data?.additional_attempts || tempdata?.additional_attempts) {
                    const additionalAttempts = tempdata?.data?.additional_attempts || tempdata?.additional_attempts;
                    setAllData(prev => ({
                      ...prev,
                      additional_attempts: additionalAttempts
                    }));
                    console.log("Updated allData with additional_attempts from start API response:", additionalAttempts);
                  }
                  
                  // Clear responses from previous attempt when starting a new attempt
                  setResponses({});
                  
                  // Increment attempt count when user successfully starts a new attempt
                  setAttemptCount((prevCount) => {
                    const newCount = prevCount + 1;
                    console.log(`Incrementing attempt count: ${prevCount} -> ${newCount}`);
                    
                    // Update attemptMeta to reflect the new attempt - only include primitive values
                    setAttemptMeta((prev) => ({
                      attempts: typeof newCount === 'number' ? newCount : 1,
                      lastAttemptDate: new Date().toISOString(),
                      score: typeof prev?.score === 'number' ? prev.score : undefined,
                      status: typeof prev?.status === 'string' ? prev.status : undefined,
                      finalScore: typeof prev?.finalScore === 'number' ? prev.finalScore : undefined,
                      finalStatus: typeof prev?.finalStatus === 'string' ? prev.finalStatus : undefined
                    }));
                    
                    // Also save to suspend data immediately, but clear responses from previous attempt
                    SetSuspendData((prev) => {
                      const { responses, ...restSuspendData } = prev;
                      return {
                        ...restSuspendData,
                        attempts: newCount,
                        lastAttemptDate: new Date().toISOString()
                      };
                    });
                    
                    // Clear responses from suspendDataAPI as well
                    setSuspendDataAPI((prev) => {
                      const { responses, ...restSuspendDataAPI } = prev;
                      return restSuspendDataAPI;
                    });
                    
                    return newCount;
                  });
                  
                  setstartClick(true); // Allow assessment to start
                  return true; // Return success
                } else {
                  // No attempt_id in response - treat as error
                  const errorMsg = responseMessage || get("messages.startApiError") || "Failed to start assessment. Please try again.";
                  console.error("No attempt_id in API response");
                  setStartApiError(errorMsg);
                  setstartClick(false); // Prevent assessment from starting
                  return false;
                }
              } else {
                // API call failed - show error message
                const errorMsg = responseMessage || get("messages.startApiError") || `Failed to start assessment (${res.status} ${res.statusText}). Please try again.`;
                console.error("StartAssessmentAPI failed:", res.status, res.statusText);
                setStartApiError(errorMsg);
                setstartClick(false); // Prevent assessment from starting
                return false;
              }
            } catch (error) {
              // Network or other error - show error message
              const errorMsg = get("messages.startApiNetworkError") || "Network error. Please check your connection and try again.";
              console.error("Failed to send assessment data:", error);
              setStartApiError(errorMsg);
              setstartClick(false); // Prevent assessment from starting
              return false;
            }
  }

  const submitAssessmentAPI = async (score, status) => {
    // Only proceed if we have an attempt_id
    if (!attempt_id) {
      console.error("Cannot submit assessment: No attempt_id available");
      return;
    }

    const assessmentIdToUse = allData?.id || AssessmentID;
    const apiURL = APIBASEURL + "/" + assessmentIdToUse + "/submit";
    const token = localStorage.getItem("_tk");
    
    // Calculate total time taken (in seconds)
    const totalTimeTaken = isGraded ? Math.max(0, (allData?.time_limit_minutes * 60) - (timeLeft || 0)) : 0;
    
    const requestData = {
      attempt_id: attempt_id,
      student_id: userData.student || userData.user ,
      user: userData.student || userData.user ,
      totalTime: totalTimeTaken
    };

  

    try {
      const res = await fetch(apiURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (res.ok) {
        const responseData = await res.json();
        console.log("Assessment submission successful:", responseData);
        
        // Extract total_score from response if available (could be in responseData.total_score or responseData.data.total_score)
        const totalScoreFromResponse = responseData?.total_score ?? responseData?.data?.total_score ?? null;
        const scoreToUse = totalScoreFromResponse !== null 
          ? (typeof totalScoreFromResponse === 'number' ? totalScoreFromResponse : parseFloat(totalScoreFromResponse))
          : (typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0));
        
        // Update allData with additional_attempts from submit response if available
        // This ensures ResultPage has the latest attempt information
        if (responseData?.additional_attempts || responseData?.data?.additional_attempts) {
          const additionalAttempts = responseData?.additional_attempts || responseData?.data?.additional_attempts;
          setAllData(prev => ({
            ...prev,
            additional_attempts: additionalAttempts
          }));
          console.log("Updated allData with additional_attempts from submit response:", additionalAttempts);
        }
        
        // Update attempt meta with final score and status - ensure values are primitives
        setAttemptMeta(prev => ({
          attempts: typeof prev?.attempts === 'number' ? prev.attempts : (prev?.attempts || 1),
          lastAttemptDate: typeof prev?.lastAttemptDate === 'string' ? prev.lastAttemptDate : new Date().toISOString(),
          score: scoreToUse,
          status: typeof status === 'string' ? status : 'fail',
          finalScore: scoreToUse,
          finalStatus: typeof status === 'string' ? status : 'fail',
          totalTime: typeof totalTimeTaken === 'number' ? totalTimeTaken : 0,
          total_score: totalScoreFromResponse !== null ? scoreToUse : undefined
        }));
      } else {
        console.warn("Assessment submission failed:", res.status, res.statusText, "- continuing with mock data mode");
        const errorData = await res.text();
        console.warn("Error details:", errorData);
        
        // Still update attempt meta locally even if API fails
        setAttemptMeta(prev => ({
          attempts: typeof prev?.attempts === 'number' ? prev.attempts : (prev?.attempts || 1),
          lastAttemptDate: typeof prev?.lastAttemptDate === 'string' ? prev.lastAttemptDate : new Date().toISOString(),
          score: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
          status: typeof status === 'string' ? status : 'fail',
          finalScore: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
          finalStatus: typeof status === 'string' ? status : 'fail',
          totalTime: typeof totalTimeTaken === 'number' ? totalTimeTaken : 0
        }));
        
        // Try to parse error response as JSON
        try {
          const errorJson = JSON.parse(errorData);
          console.warn("Parsed error response:", errorJson);
        } catch (parseError) {
          console.warn("Could not parse error response as JSON");
        }
      }
    } catch (error) {
      console.warn("Failed to submit assessment:", error, "- continuing with mock data mode");
      
      // Still update attempt meta locally even if API fails
      setAttemptMeta(prev => ({
        attempts: typeof prev?.attempts === 'number' ? prev.attempts : (prev?.attempts || 1),
        lastAttemptDate: typeof prev?.lastAttemptDate === 'string' ? prev.lastAttemptDate : new Date().toISOString(),
        score: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
        status: typeof status === 'string' ? status : 'fail',
        finalScore: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
        finalStatus: typeof status === 'string' ? status : 'fail',
        totalTime: typeof totalTimeTaken === 'number' ? totalTimeTaken : 0
      }));
    }
  };
  const callAssessmentDataAPI = async (overrideUserData) => {
    const usedUserData = overrideUserData || userData;
     console.log("AssessmentID =", AssessmentID, "userData (used for /details):", usedUserData);
    // Prepare the apiURL and user data to send as query params
    const learnerId = usedUserData?.student || "";
    const learnerName = usedUserData?.user || "";
    const params = new URLSearchParams({
      learner_id: learnerId, //learnerId,
      learner_name: learnerName,
    });
    const apiURL =
      APIBASEURL + "/" +
      AssessmentID +
      "/details" +
      (params.toString() ? `?${params.toString()}` : "");

    const token = localStorage.getItem("_tk");
    try {
      // Console logs required by the request: details API payload + response
      console.log("Calling /details API payload:", {
        assessment_id: AssessmentID,
        learner_id: learnerId,
        learner_name: learnerName,
        apiURL,
      });

      const res = await fetch(apiURL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("Calling /details API response status:", res.status, res.statusText);
      if (res.ok) {
        const qdata = await res.json();
        console.log('Received /details API response:', qdata);
        if (qdata && qdata.data) {
        
          
          // Check if questions or languages are empty/missing
          const hasQuestions = qdata.data.questions && qdata.data.questions.length > 0;
          const hasLanguages = qdata.data.languages && qdata.data.languages.length > 0;
          
          if (!hasQuestions || !hasLanguages) {
            
            console.warn('Assessment has no questions or languages configured');
          }
          
          const rawStatus = qdata.data.status ?? qdata.data.assessment_status ?? qdata.data.is_active;
          let isAssessmentActive = true;
          if (typeof rawStatus === "string") {
            isAssessmentActive = rawStatus.toLowerCase() === "active";
          } else if (typeof rawStatus === "boolean") {
            isAssessmentActive = rawStatus;
          }

          const defaultInactiveMessageKey = 'messages.assessmentInactive';
          const defaultInactiveMessageTranslation = get(defaultInactiveMessageKey);
          const fallbackInactiveMessage = (defaultInactiveMessageTranslation && defaultInactiveMessageTranslation !== defaultInactiveMessageKey)
            ? defaultInactiveMessageTranslation
            : "This assessment is currently inactive and cannot be accessed.";

          if (!isAssessmentActive) {
            setAssessmentInactive(true);
            setInactiveAssessmentMessage(
              qdata.data.inactive_message ||
              fallbackInactiveMessage
            );
            setstartClick(false);
            setNextClick(false);
          } else {
            setAssessmentInactive(false);
            setInactiveAssessmentMessage("");
          }

          // Parse options JSON strings to objects for each question
          if (qdata.data.questions && Array.isArray(qdata.data.questions)) {
            qdata.data.questions = qdata.data.questions.map(question => {
              if (question.options && typeof question.options === 'string') {
                try {
                  question.options = JSON.parse(question.options);
                } catch (error) {
                  console.error('Failed to parse options JSON for question:', question.id, error);
                  // Keep original value if parsing fails
                }
              }
              return question;
            });
          }

          // Always use API data, even if questions/languages are empty
          // This will show the "No Questions Available" message
          setAllData(qdata.data);
          setIsGraded(qdata.data.is_graded !== undefined ? qdata.data.is_graded : true);
          setAssessmentNotFound(false);

          // Sync local attemptCount from API if available.
          // This prevents SCORM suspend_data from incorrectly showing 0 attempts when LMS already has attempts.
          const apiLastAttemptRaw = qdata?.data?.additional_attempts?.last_attempt_number;
          const apiLastAttempt =
            typeof apiLastAttemptRaw === "number"
              ? apiLastAttemptRaw
              : apiLastAttemptRaw !== null && apiLastAttemptRaw !== undefined
                ? Number(apiLastAttemptRaw)
                : null;
          if (Number.isFinite(apiLastAttempt)) {
            setAttemptCount((prev) => {
              const prevNum = typeof prev === "number" ? prev : Number(prev) || 0;
              const merged = Math.max(prevNum, apiLastAttempt);
              if (merged !== prevNum) {
                console.log(`Syncing attemptCount from API: ${prevNum} -> ${merged}`);
              }
              return merged;
            });
            setAttemptMeta((prev) => ({
              ...prev,
              attempts: Math.max(
                typeof prev?.attempts === "number" ? prev.attempts : Number(prev?.attempts) || 0,
                apiLastAttempt
              ),
              lastAttemptDate: typeof prev?.lastAttemptDate === "string" ? prev.lastAttemptDate : new Date().toISOString(),
            }));
            SetSuspendData((prev) => ({
              ...(prev || {}),
              attempts: Math.max(
                typeof prev?.attempts === "number" ? prev.attempts : Number(prev?.attempts) || 0,
                apiLastAttempt
              ),
            }));
          }
        } else {
          // API returned no data structure - show assessment not found popup
          console.warn('Assessment not found - API returned no data');
          setAssessmentNotFound(true);
          setAllData({});
        }
      } else if (res.status === 404) {
        // Assessment not found (404) - show assessment not found popup
        console.warn('Assessment not found - 404 error');
        let errorText = "";
        try {
          errorText = await res.text();
        } catch (e) {
          // ignore reading response body errors
        }
        console.log("Received /details 404 response body:", errorText);
        setAssessmentNotFound(true);
        setAllData({});
      } else {
        // API call failed (network/server error) - use mock data fallback
        let errorText = "";
        try {
          errorText = await res.text();
        } catch (e) {
          // ignore reading response body errors
        }
        console.log("Failed /details API response body:", errorText);
        console.warn('API call failed with status:', res.status, res.statusText, '- using mock data');
        setAllData(assessmentOBJ);
        setIsGraded(assessmentOBJ.is_graded !== undefined ? assessmentOBJ.is_graded : true);
        setAssessmentNotFound(false);
      }
    } catch (error) {
      // Network or other error - use mock data fallback
      console.warn("Failed to fetch assessment data:", error, "- using mock data");
      setAllData(assessmentOBJ);
      setIsGraded(assessmentOBJ.is_graded !== undefined ? assessmentOBJ.is_graded : true);
      setAssessmentNotFound(false);
    }
    // console.log(allData, "allData ");
  };
  const showScore = () => {
    // Use the utility function for score calculation
    // This maintains consistency across the application and reduces code duplication
    const score = calculateScore(allData, responses);
    setScore(score);
    saveAttemptData(score);
    return score;
  };

  function saveAttemptData(score) {
    // Don't increment attempts here - it's already incremented when user starts
    // Just save the current attempt count with the score
    setAttemptCount((prevCount) => {
      const dataToSave = {
        attempts: prevCount, // Use current count (already incremented when started)
        score: score,
      };
      SetSuspendData((prev) => ({ ...prev, ...dataToSave }));
      setAttemptMeta((prev) => ({
        attempts: typeof dataToSave?.attempts === 'number' ? dataToSave.attempts : (typeof prev?.attempts === 'number' ? prev.attempts : 1),
        lastAttemptDate: typeof prev?.lastAttemptDate === 'string' ? prev.lastAttemptDate : new Date().toISOString(),
        score: typeof dataToSave?.score === 'number' ? dataToSave.score : (typeof prev?.score === 'number' ? prev.score : undefined),
        status: typeof prev?.status === 'string' ? prev.status : undefined,
        finalScore: typeof dataToSave?.score === 'number' ? dataToSave.score : (typeof prev?.finalScore === 'number' ? prev.finalScore : undefined),
        finalStatus: typeof prev?.finalStatus === 'string' ? prev.finalStatus : undefined
      })); // Update attemptMeta with score - only include primitive values
      
      return prevCount; // Don't change the count
    });
  }

  const getSuspendData = () => {
    return new Promise((resolve) => {
      console.log('[getSuspendData] Starting suspend data retrieval...');
      let timeout;
      let messageReceived = false;
      
      function handle(event) {
        // Check for data response
        if (event.data && event.data.type === "data") {
          messageReceived = true;
          if (timeout) clearTimeout(timeout);
          window.removeEventListener("message", handle);
          try {
            // Handle empty or null data
            const rawData = event.data?.data;
            console.log('[getSuspendData] Raw data received:', rawData);
            
            if (!rawData || rawData === '' || rawData === 'null' || rawData === 'undefined') {
              console.log('[getSuspendData] No suspend data available, using empty object');
              // SCORM responded but no data - mark as available but no user data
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
              // Mark that user data came from SCORM
              setUserDataFromScorm(true);
              setScormAvailable(true);
              // Set loading to false if student is available
              if (studentValue && studentValue !== "") {
                setLoadingUserData(false);
              }
            } else {
              // SCORM responded but no user data in response
              setScormAvailable(true);
              setLoadingUserData(false);
            }
            
            resolve(data);
            // Note: attemptCount will be synced in the useEffect that calls getSuspendData
            // Don't set it here to avoid race conditions
          } catch (e) {
            console.error("[getSuspendData] Failed to parse suspend_data", e);
            console.error("[getSuspendData] Raw suspend_data:", event.data?.data);
            // SCORM responded but data is invalid - mark as available
            setScormAvailable(true);
            setLoadingUserData(false);
            resolve({});
          }
        }
      }
      
      // Add timeout to clean up if no response
      timeout = setTimeout(() => {
        if (!messageReceived) {
          window.removeEventListener("message", handle);
          console.warn('[getSuspendData] Timeout - no response from SCORM after 5 seconds');
          console.warn('[getSuspendData] This might indicate SCORM is not initialized or not responding');
          // Timeout means SCORM might not be available
          // But we'll check window.top status to be sure
          setLoadingUserData(false);
          resolve({});
        }
      }, 5000); // 5 second timeout
      
      window.addEventListener("message", handle);
      
      // Only try to postMessage if window.top is available
      if (window.top && window.top !== window) {
        try {
          console.log('[getSuspendData] Sending getData request to parent window...');
          window.top.postMessage({ type: "getData" }, "*");
          // SCORM appears to be available (window.top exists)
          // We'll wait for response to confirm
        } catch (e) {
          console.error("[getSuspendData] Failed to request suspend data from SCORM:", e);
          if (timeout) clearTimeout(timeout);
          window.removeEventListener("message", handle);
          // Failed to communicate with SCORM - mark as not available
          setScormAvailable(false);
          setLoadingUserData(false);
          resolve({});
        }
      } else {
        // Not in iframe or window.top not available
        if (timeout) clearTimeout(timeout);
        window.removeEventListener("message", handle);
        console.warn('[getSuspendData] SCORM not available - window.top not accessible');
        console.warn('[getSuspendData] window.top === window:', window.top === window);
        console.warn('[getSuspendData] window.top exists:', !!window.top);
        // SCORM is definitely not available
        setScormAvailable(false);
        setLoadingUserData(false);
        resolve({});
      }
    });
  };

  const handleAnswer = useCallback((answer) => {
    
    
    // For sequencing/ranking questions, answer is an object that might have null values
    // but we still want to save it. For other question types, answer should be truthy.
    if (answer !== undefined && answer !== null) {
      // Determine the actual answer to save
      // Note: For Ranking and Matching questions, we keep the flags in responses state for UI logic
      // but remove them when sending to API
      let answerToSave = answer;
      const currentQuestion = allData?.questions?.[page];
      // For Matching questions, keep the full answer with isValid flag for UI logic
      // The isValid flag will be used by the page change effect to enable/disable the next button
      // The selections will be extracted when sending to API (in storeResponceAPI)
      if (currentQuestion?.type === "Matching" && 'selections' in answer && 'isValid' in answer) {
        answerToSave = answer; // Keep the full answer with isValid flag for Matching questions
        console.log('Matching question - saving full answer with isValid:', answerToSave);
      }
      // For Ranking questions, keep the full answer with flags in responses state
      // The flags will be removed when sending to API (in storeResponceAPI)

      // Update responses state (keep flags for UI logic)
      setResponses((prevResponses) => {
        const newResponses = { ...prevResponses, [page]: answerToSave }; // Use answerToSave here (with flags for Ranking)
        
        // Update suspend data with the new responses
        const updatedSuspendData = {
          ...suspendData,
          responses: newResponses,
        };
        SetSuspendData(updatedSuspendData);
        
        // Update suspend data API with the new responses
        setSuspendDataAPI((prevAPI) => ({
          ...prevAPI,
          responses: newResponses,
        }));
        
        console.log('Updated responses:', newResponses);
        console.log('Updated suspend data:', updatedSuspendData);
        
        // Immediately save to LMS suspend data
        if (window.top && window.top !== window) {
          try {
            console.log('[handleAnswer] Sending suspend data to SCORM:', updatedSuspendData);
            window.top.postMessage(
              {
                type: "setData",
                data: updatedSuspendData,
              },
              "*"
            );
            console.log('[handleAnswer] Successfully sent suspend data to SCORM');
          } catch (e) {
            console.error('[handleAnswer] Failed to send suspend data to SCORM:', e);
          }
        } else {
          console.warn('[handleAnswer] Cannot send - window.top not available');
        }
        
        return newResponses;
      });

      // Check if this is a Ranking question and if order has changed
      if (currentQuestion?.type === "Ranking") {
        // For Ranking questions: Next button is disabled by default
        // Only enable when user changes the sequence (orderChanged === true)
        if (answer && typeof answer === 'object') {
          const hasChanged = answer.orderChanged === true;
          
          // Only enable if order has changed
          setRankingOrderChanged(prev => ({ ...prev, [page]: hasChanged }));
          setEnabledSubmit(hasChanged);
          
          console.log('Ranking question:', {
            orderChanged: hasChanged,
            enabled: hasChanged
          });
        } else {
          // If no flags, disable button (default state)
          setRankingOrderChanged(prev => ({ ...prev, [page]: false }));
          setEnabledSubmit(false);
        }
      } else if (currentQuestion?.type === "Matching") {
        // For matching questions: Next button disabled until ALL dropdowns are filled
        // CRITICAL: User answer length must equal correct answer length
        let isAllFilled = false;
        
        console.log('Matching question answer:', answer);
        console.log('Answer type:', typeof answer);
        console.log('Answer keys:', answer ? Object.keys(answer) : 'null');
        console.log('Current question:', currentQuestion);
        console.log('Correct answer:', currentQuestion?.answer);
        
        // Get expected number of dropdowns from correct answer or question options
        let expectedCount = 0;
        if (currentQuestion?.answer) {
          // If answer is an object, count its keys
          if (typeof currentQuestion.answer === 'object' && !Array.isArray(currentQuestion.answer)) {
            expectedCount = Object.keys(currentQuestion.answer).length;
          } else if (Array.isArray(currentQuestion.answer)) {
            expectedCount = currentQuestion.answer.length;
          }
        }
        
        // Fallback: count from options.choices (primary column items)
        if (expectedCount === 0 && currentQuestion?.options?.choices) {
          const columnTypes = currentQuestion.options?.columnTypes || currentQuestion.options?.column_types || {};
          const textColumns = Object.entries(columnTypes)
            .filter(([_, type]) => String(type).toLowerCase() === 'text')
            .map(([col]) => col);
          const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
          
          // Count image choices if any
          const imageChoices = currentQuestion.options.choices.filter(choice => 
            (choice.media_url || choice.image || choice.video)
          );
          
          if (imageChoices.length > 0) {
            expectedCount = imageChoices.length;
          } else if (primaryTextColumn) {
            // Count text prompts in primary column
            const textPrompts = currentQuestion.options.choices.filter(choice =>
              primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
            );
            expectedCount = textPrompts.length;
          }
        }
        
        console.log('Expected dropdown count:', expectedCount);
        
        if (answer && typeof answer === 'object') {
          // Check if answer has the new format with selections and isValid
          if ('selections' in answer && 'isValid' in answer) {
            // New format: { selections: {...}, isValid: boolean }
            console.log('Using new format, isValid:', answer.isValid);
            console.log('Selections:', answer.selections);
            console.log('Selections count:', Object.keys(answer.selections || {}).length);
            console.log('Selections values:', Object.values(answer.selections || {}));
            
            // Trust the isValid flag from the component since it knows which keys are actually rendered
            // The component validates correctly based on the actual rendered dropdowns (image_X or text_X)
            if (answer.selections) {
              // Use the isValid flag directly from the component
              isAllFilled = answer.isValid === true;
              
              // Additional safety check: verify that selections object exists and has keys
              if (isAllFilled && Object.keys(answer.selections).length === 0) {
                console.warn('Matching validation: isValid=true but no selections found, disabling button');
                isAllFilled = false;
              }
              
              console.log('Matching validation (using component isValid):', {
                isValidFromAnswer: answer.isValid,
                finalIsAllFilled: isAllFilled,
                selectionsCount: Object.keys(answer.selections || {}).length
              });
            } else {
              // No selections object - definitely not valid
              console.warn('Matching validation: No selections object found, disabling button');
              isAllFilled = false;
            }
          } else if ('selections' in answer) {
            // Has selections but no isValid - calculate it manually
            const selections = answer.selections || {};
            const selectionsValues = Object.values(selections);
            const filledValues = selectionsValues.filter(value => 
              value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'undefined'
            );
            const totalSelections = selectionsValues.length;
            const filledCount = filledValues.length;
            
            // All selections must be filled AND count must match expected
            const allValuesFilled = totalSelections > 0 && filledCount === totalSelections;
            const countMatches = expectedCount > 0 ? filledCount === expectedCount : true;
            isAllFilled = allValuesFilled && countMatches;
            
            console.log('Format with selections but no isValid, calculated isAllFilled:', isAllFilled);
            console.log('Selections validation:', {
              totalSelections,
              filledCount,
              expectedCount,
              allValuesFilled,
              countMatches,
              finalIsAllFilled: isAllFilled,
              selectionsValues
            });
          } else {
            // Old format: direct selections object - check all values are filled
            // STRICT: Must have at least one key AND all values must be filled AND count must match expected
            const answerKeys = Object.keys(answer);
            const answerValues = Object.values(answer);
            const filledValues = answerValues.filter(value => 
              value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'undefined'
            );
            const allValuesFilled = answerKeys.length > 0 && filledValues.length === answerKeys.length;
            const countMatches = expectedCount > 0 ? filledValues.length === expectedCount : true;
            
            // Only enable if all values are filled AND count matches expected
            isAllFilled = allValuesFilled && countMatches;
            
            console.log('Using old format, isAllFilled:', isAllFilled);
            console.log('Answer keys count:', answerKeys.length);
            console.log('Filled values count:', filledValues.length);
            console.log('Expected count:', expectedCount);
            console.log('Answer values:', answerValues);
            console.log('Answer empty check:', answerValues.map(v => ({ value: v, isEmpty: v === '', type: typeof v })));
          }
        } else {
          // Invalid answer format - disable button
          isAllFilled = false;
          console.warn('Matching question: Invalid answer format, disabling button');
        }
        
        console.log('Final isAllFilled:', isAllFilled);
        
        // Only enable if ALL dropdowns are filled (strict check)
        setEnabledSubmit(isAllFilled === true);
      } else if (currentQuestion?.type === "MultipleChoice") {
        // For multiple choice questions: Next button enabled when at least 1 option is selected
        let hasSelection = false;
        
        if (Array.isArray(answer)) {
          // Multiple selection mode - check if array has at least one item
          hasSelection = answer.length > 0;
        } else if (answer !== null && answer !== undefined) {
          // Single selection mode - check if answer is not null/undefined
          // Also check it's not an empty object or empty string
          hasSelection = answer !== '' && 
                       !(typeof answer === 'object' && Object.keys(answer).length === 0);
        }
        
        setEnabledSubmit(hasSelection);
        console.log('MultipleChoice question:', {
          answer,
          isArray: Array.isArray(answer),
          arrayLength: Array.isArray(answer) ? answer.length : 'N/A',
          hasSelection,
          enabled: hasSelection
        });
      } else if (currentQuestion?.type === "SingleChoice" || currentQuestion?.type === "TrueFalse") {
        // For single choice questions: Next button disabled until an option is selected
        // Check that answer is not null, undefined, empty string, or empty object
        const isValidAnswer = answer !== null && 
                             answer !== undefined && 
                             answer !== '' &&
                             !(typeof answer === 'object' && Object.keys(answer).length === 0);
        
        setEnabledSubmit(isValidAnswer);
        console.log('SingleChoice/TrueFalse question:', {
          answer,
          isValidAnswer,
          enabled: isValidAnswer
        });
      } else {
        // For other question types, enable submit as before
        setEnabledSubmit(true);
      }
    } else {
      // If answer is null/undefined, disable button for Matching, SingleChoice, and MultipleChoice
      const currentQuestion = allData?.questions?.[page];
      if (currentQuestion?.type === "Matching" || 
          currentQuestion?.type === "SingleChoice" || 
          currentQuestion?.type === "TrueFalse" ||
          currentQuestion?.type === "MultipleChoice") {
        setEnabledSubmit(false);
      }
    }
  }, [page, suspendData, allData?.questions]);

  // Reset enabledSubmit when page changes - check if there's a saved answer
  useEffect(() => {
    if (!startClick || !nextClick) return;
    
    const currentQuestion = allData?.questions?.[page];
    const savedAnswer = suspendData?.responses?.[page];
    
    if (currentQuestion?.type === "Ranking") {
      // For Ranking questions: Next button is disabled by default
      // Only enable if user has changed the sequence (orderChanged === true)
      if (savedAnswer && typeof savedAnswer === 'object' && Object.keys(savedAnswer).length > 0) {
        // Check if order has changed
        const hasChanged = savedAnswer.orderChanged === true || rankingOrderChanged[page] || false;
        
        // Only enable if order has changed
        setEnabledSubmit(hasChanged);
        console.log('Ranking question on page change:', {
          orderChanged: hasChanged,
          enabled: hasChanged,
          savedAnswer
        });
      } else {
        // No saved answer or order not changed, disable button (default state)
        setEnabledSubmit(false);
        setRankingOrderChanged(prev => {
          const newState = { ...prev };
          delete newState[page]; // Clear any previous state for this page
          return newState;
        });
      }
    } else if (currentQuestion?.type === "MultipleChoice") {
      // For multiple choice: Next button enabled when at least 1 option is selected
      let hasSelection = false;
      
      if (Array.isArray(savedAnswer)) {
        // Multiple selection mode - check if array has at least one item
        hasSelection = savedAnswer.length > 0;
      } else if (savedAnswer !== null && savedAnswer !== undefined) {
        // Single selection mode - check if answer is not null/undefined
        // Also check it's not an empty object or empty string
        hasSelection = savedAnswer !== '' && 
                     !(typeof savedAnswer === 'object' && Object.keys(savedAnswer).length === 0);
      }
      
      setEnabledSubmit(hasSelection);
      console.log('MultipleChoice on page change:', {
        savedAnswer,
        isArray: Array.isArray(savedAnswer),
        arrayLength: Array.isArray(savedAnswer) ? savedAnswer.length : 'N/A',
        hasSelection,
        enabled: hasSelection
      });
    } else if (currentQuestion?.type === "SingleChoice" || currentQuestion?.type === "TrueFalse") {
      // For single choice: Next button disabled until an option is selected
      // Check that saved answer is not null, undefined, empty string, or empty object
      const isValidAnswer = savedAnswer !== null && 
                           savedAnswer !== undefined && 
                           savedAnswer !== '' &&
                           !(typeof savedAnswer === 'object' && Object.keys(savedAnswer).length === 0);
      
      setEnabledSubmit(isValidAnswer);
      console.log('SingleChoice/TrueFalse on page change:', {
        savedAnswer,
        isValidAnswer,
        enabled: isValidAnswer
      });
    } else if (currentQuestion?.type === "Matching") {
      // For matching: Next button disabled until ALL dropdowns are filled
      // CRITICAL: User answer length must equal correct answer length
      let isAllFilled = false;
      
      // Get expected number of dropdowns from correct answer or question options
      let expectedCount = 0;
      if (currentQuestion?.answer) {
        // If answer is an object, count its keys
        if (typeof currentQuestion.answer === 'object' && !Array.isArray(currentQuestion.answer)) {
          expectedCount = Object.keys(currentQuestion.answer).length;
        } else if (Array.isArray(currentQuestion.answer)) {
          expectedCount = currentQuestion.answer.length;
        }
      }
      
      // Fallback: count from options.choices (primary column items)
      if (expectedCount === 0 && currentQuestion?.options?.choices) {
        const columnTypes = currentQuestion.options?.columnTypes || currentQuestion.options?.column_types || {};
        const textColumns = Object.entries(columnTypes)
          .filter(([_, type]) => String(type).toLowerCase() === 'text')
          .map(([col]) => col);
        const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
        
        // Count image choices if any
        const imageChoices = currentQuestion.options.choices.filter(choice => 
          (choice.media_url || choice.image || choice.video)
        );
        
        if (imageChoices.length > 0) {
          expectedCount = imageChoices.length;
        } else if (primaryTextColumn) {
          // Count text prompts in primary column
          const textPrompts = currentQuestion.options.choices.filter(choice =>
            primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
          );
          expectedCount = textPrompts.length;
        }
      }
      
      if (savedAnswer && typeof savedAnswer === 'object') {
        // Check if answer has the new format with selections and isValid
        if ('selections' in savedAnswer && 'isValid' in savedAnswer) {
          // New format: { selections: {...}, isValid: boolean }
          // Trust the isValid flag from the component since it knows which keys are actually rendered
          if (savedAnswer.selections) {
            // Use the isValid flag directly from the component
            isAllFilled = savedAnswer.isValid === true;
            
            // Additional safety check: verify that selections object exists and has keys
            if (isAllFilled && Object.keys(savedAnswer.selections).length === 0) {
              isAllFilled = false;
            }
          }
        } else {
          // Old format: direct selections object - check all values are filled
          const answerKeys = Object.keys(savedAnswer);
          const answerValues = Object.values(savedAnswer);
          const filledValues = answerValues.filter(value => 
            value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'undefined'
          );
          const allValuesFilled = answerKeys.length > 0 && filledValues.length === answerKeys.length;
          const countMatches = expectedCount > 0 ? filledValues.length === expectedCount : true;
          isAllFilled = allValuesFilled && countMatches;
        }
      }
      
      // Only enable if ALL dropdowns are filled AND count matches expected (strict check)
      setEnabledSubmit(isAllFilled === true);
      console.log('Matching on page change:', {
        savedAnswer,
        expectedCount,
        isAllFilled,
        enabled: isAllFilled === true
      });
    }
    // For other question types, enabledSubmit will be set by handleAnswer
  }, [page, startClick, nextClick, allData?.questions, suspendData?.responses, rankingOrderChanged]);

  const renderOptions = (index) => {
    // console.trace(allData?.questions?.[page]);
    
    switch (allData?.questions?.[index]?.type) {
      case "MultipleChoice":
        // Get shuffle_answer_options from assessment_banks
        // Only shuffle if explicitly set to 1 or true, otherwise don't shuffle (0, false, undefined, "0", "false")
        const shuffleAnswerOptionsValue = allData?.assessment_banks?.[0]?.shuffle_answer_options;
        // Explicitly check for false values first, then check for true values
        const isExplicitlyFalse = shuffleAnswerOptionsValue === 0 || 
                                   shuffleAnswerOptionsValue === false ||
                                   shuffleAnswerOptionsValue === "0" ||
                                   String(shuffleAnswerOptionsValue).toLowerCase() === "false";
        const isExplicitlyTrue = shuffleAnswerOptionsValue === 1 || 
                                 shuffleAnswerOptionsValue === true ||
                                 shuffleAnswerOptionsValue === "1" ||
                                 String(shuffleAnswerOptionsValue).toLowerCase() === "true";
        const shuffleOptionsMC = !isExplicitlyFalse && isExplicitlyTrue;
        console.log('MultipleChoice shuffle flag:', {
          shuffle_answer_options: shuffleAnswerOptionsValue,
          shuffle_answer_options_type: typeof shuffleAnswerOptionsValue,
          shuffleOptionsMC
        });
        if (allData?.questions?.[index]?.options?.multiple) {
          return (
            <MultipleChoice
              key={index}
              options={allData?.questions?.[index]?.options}
              onAnswer={handleAnswer}
              viewAnswerClick={viewAnswer}
              multiple={allData?.questions?.[index]?.options?.multiple}
              userAnswer={suspendData?.responses?.[index]}
              hasSideImage={!!allData?.questions?.[index]?.media_url}
              correctAnswer={allData?.questions?.[index]?.answer}
              questionType={allData?.questions?.[index]?.type}
              shuffleAnswerOptions={shuffleOptionsMC}
            />
          );
        } else {
          return (
            <SingleChoice
              key={index}
              options={allData?.questions?.[index]?.options}
              onAnswer={handleAnswer}
              viewAnswerClick={viewAnswer}
              userAnswer={suspendData?.responses?.[index]}
              correctAnswer={allData?.questions?.[index]?.answer}
              questionType={allData?.questions?.[index]?.type}
              shuffleAnswerOptions={shuffleOptionsMC}
            />
          );
        }
      case "SingleChoice":
        // Get shuffle_answer_options from assessment_banks
        // Only shuffle if explicitly set to 1 or true, otherwise don't shuffle (0, false, undefined)
        const shuffleOptionsSC = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                 allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        console.log('SingleChoice shuffle flag:', {
          shuffle_answer_options: allData?.assessment_banks?.[0]?.shuffle_answer_options,
          shuffleOptionsSC
        });
        return (
          <SingleChoice
            key={index}
            options={allData?.questions?.[index]?.options}
            onAnswer={handleAnswer}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            questionTitle="Check Your Understanding"
            questionText={allData?.questions?.[index]?.questionText || allData?.questions?.[index]?.title}
            instructionText="(True or False)"
            noteText="Select the correct answer and click Submit."
            hasSideImage={allData?.questions?.[index]?.options?.choices?.some(choice => choice.side_media_url)}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
            shuffleAnswerOptions={shuffleOptionsSC}
            onSubmit={(selected) => {
              handleAnswer(selected);
              // Auto-advance to next question after submission
              setTimeout(async () => {
                let nextPage = page + 1;
                if (nextPage >= allData?.questions.length) {
                  await finalizeAssessmentAndShowResult();
                } else {
                  setPage(nextPage);
                  setEnabledSubmit(false);
                  await storeResponceAPI();
                }
              }, 500);
            }}
          />
        );
      case "TrueFalse":
        // Get shuffle_answer_options from assessment_banks
        const shuffleOptionsTF = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <SingleChoice
            key={index}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={allData?.questions?.[index]?.options}
            onAnswer={handleAnswer}
            questionType="TrueFalse"
            correctAnswer={allData?.questions?.[index]?.answer}
            shuffleAnswerOptions={shuffleOptionsTF}
          />
        );
      case "Ranking":
        console.log('Ranking question data:', allData?.questions?.[index]);
        console.log('Ranking question options:', allData?.questions?.[index]?.options);
        // Get shuffle_answer_options from assessment_banks (check first bank's shuffle_answer_options)
        const shuffleAnswerOptions = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                     allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <Sequencing
            key={index}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={allData?.questions?.[index]?.options}
            onAnswer={handleAnswer}
            language={selectedLang}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
            shuffleAnswerOptions={shuffleAnswerOptions}
          />
        );
      case "Matching":
        // Get shuffle_answer_options from assessment_banks
        const shuffleOptionsMatching = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                        allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <MatchingTemp
            key={index}
           
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={allData?.questions?.[index]?.options}
            column={allData?.questions?.[index]?.column}
            onAnswer={handleAnswer}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
            selectedLang={selectedLang}
            shuffleAnswerOptions={shuffleOptionsMatching}
          />
        );
      // case "LikertScale":
        // return (
        //   <SatisfactionScale
        //     key={index} 
        //     viewAnswerClick={viewAnswer}
        //     userAnswer={suspendData?.responses?.[index]}
        //     options={allData?.questions?.[index]?.options}
        //     onAnswer={handleAnswer}
        //   />
        // );
      case "FillInTheBlank":
        // Get shuffle_answer_options from assessment_banks
        const shuffleOptionsFIB = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                   allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <MultipleChoice
          key={index}
          options={allData?.questions?.[index]?.options}
          onAnswer={handleAnswer}
          viewAnswerClick={viewAnswer}
          userAnswer={suspendData?.responses?.[index]}
          hasSideImage={!!allData?.questions?.[index]?.media_url}
          shuffleAnswerOptions={shuffleOptionsFIB}
        />
        );
      // case "Dropdown":
      //   return (
      //     <DropDownTemp
      //       key={index}
      //       options={allData?.questions?.[index]?.options}
      //       onAnswer={handleAnswer}
      //     />
      //   );
      default:
        return null;
    }
  };

  const getMainPreviewUrl = (mediaName) => {
    const url = getMediaStreamUrl(mediaName);
    console.log('getMainPreviewUrl mediaName:', mediaName, url);
    // if (questionData.media_url) {
    return url;
    // }
  };

  const setCompletion = (value) => {
    // Emit completion status to LMS wrapper / parent window
    window.top.postMessage(
      {
        type: "setCompletion",
        data: value,
      },
      "*"
    );
  };
  const setScore = (value) => {
    const min = allData?.pass_score_percentage;
    const max = 100;
    window.top.postMessage(
      {
        type: "setScore",
        payload: {
          value,
          scaled: value / 100,
          max,
          min,
        },
      },
      "*"
    );
  };
  const formatTime = (secs) => {
    const min = Math.floor(secs / 60);
    const sec = String(secs % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };
  // Timer moved into Header (per updated UI requirements)

  // Check if we should skip StartPage
  // Skip only if: assessment is NOT graded AND has NO description text
  // If assessment has description (even if not graded), StartPage will be displayed
  const hasDescription = allData?.description && 
                         typeof allData.description === 'string' && 
                         allData.description.trim().length > 0;
  const hasIntroScreenText = allData?.introScreenText && 
                             typeof allData.introScreenText === 'string' && 
                             allData.introScreenText.trim().length > 0;
  // Only skip StartPage if non-graded AND no description text
  // If description exists, StartPage will show (even for non-graded assessments)
  const shouldSkipStartPage = !isGraded && !hasDescription && !hasIntroScreenText;

  return (
    <div
      className={`
        ${nextClick && selectedLang === 'ar' ? 'rtl' : ''}
        ${viewAnswer ? 'view-answer-mode' : ''}
      `}
      style={{
        width: '1829px',
        height: '1060px', // 964 + 94
        borderTop: "1.5px solid #d70010",
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        position: 'fixed',
        top:"0",
        left: 0,
        // Ensure no content can overflow
        // maxWidth: '100vw',
        // maxHeight: '100vh'
      }}
      dir={nextClick && selectedLang === 'ar' ? 'rtl' : 'ltr'}
    >
      <Header
        title={allData?.title}
        subtitle={""}
        started={startClick}
        // listView={viewAnswer}
        // onBackClicked={() => {
        //   setViewAnswer(false);
        // }}
        currentPage={page + 1}
        totalQuestion={allData?.questions?.length}
        selectedLang={selectedLang}
        timeLeft={timeLeft}
        isGraded={isGraded}
        hideTitle={ (!viewAnswer && !completed)}
        hideTimer={completed && !viewAnswer}
      />
      <div 
        className="main-Wrapper"
        style={{
          width: '1755px',
          height: '964px',
          left:"37px",
          // background: !nextClick ? `url(${BGOption}) no-repeat` : "none",
          backgroundSize: 'cover',
          boxSizing: 'border-box',
          position: 'absolute',
         
          top:"94px",
        
        }}
      >
        {/* Loading User Data from SCORM */}
        {loadingUserData && isLoggedIn && !scormError && (
          <LoadingUserData get={get} />
        )}
        
        {/* SCORM Not Available Error */}
        {scormError && isLoggedIn && (
          <ScormError get={get} selectedLang={selectedLang} />
        )}
        
        {!nextClick && !allData.id && !assessmentNotFound && !loadingUserData && !scormError && (
          <div className="text-center text-gray-600 py-8">Loading assessment data...</div>
        )}

        {/* Assessment Found but Missing Questions/Languages - Full Screen Overlay */}
        {!loadingUserData && !assessmentNotFound && !nextClick && allData.id && (!allData.questions || allData.questions.length === 0 || !allData.languages || allData.languages.length === 0) && (
          <NoQuestionsOrLanguages 
            get={get} 
            selectedLang={selectedLang} 
            allData={allData} 
            assessmentID={AssessmentID} 
          />
        )}
        {!loadingUserData && !nextClick && Array.isArray(allData.languages) && allData.languages.length > 0 && allData.questions && allData.questions.length > 0 && (
          <LanguageSelection
            allData={allData}
            selectedLang={selectedLang}
            setSelectedLang={setSelectedLang}
            setNextClick={setNextClick}
            setAllData={setAllData}
            onLanguageSelected={(lang) => {
              // Save language to suspend data
              const updatedSuspendData = {
                ...suspendData,
                language: lang,
              };
              SetSuspendData(updatedSuspendData);
              
              // Immediately save to LMS suspend data (only if window.top is available)
              if (window.top && window.top !== window) {
                try {
                  window.top.postMessage(
                    {
                      type: "setData",
                      data: updatedSuspendData,
                    },
                    "*"
                  );
                  console.log(`Saved language to SCORM suspend data: ${lang}`);
                } catch (e) {
                  console.warn("Failed to save language to SCORM:", e);
                }
              } else {
                console.log(`Language saved locally (SCORM not available): ${lang}`);
              }
            }}
          />
        )}
        {!startClick && nextClick && !shouldSkipStartPage && (
          <StartPage
            assessment={allData}
            currentAttempt={attemptMeta?.attempts ?? attemptCount ?? 0}
            selectedLang={selectedLang}
            startApiError={startApiError}
            onClicked={async () => {
              // Clear any previous error when user clicks start button
              setStartApiError("");
              // Call API first, then set startClick only if successful
              await StartAssessmentAPI();
              // startClick will be set to true in StartAssessmentAPI only if successful
              // If max attempts reached or API fails, startClick will remain false
            }}
          />
        )}
        {!completed && startClick && nextClick && (
          <div 
            className=""
            style={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              padding: "0px",
              gap: "24px",
              position: "absolute",
              width: "1755px",
              height: "964px",
              background: "#FFFFFF",
              boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
            }}
            dir={nextClick && selectedLang === 'ar' ? 'rtl' : 'ltr'}
          >
              {/* Corporate Header */}
              <div
                style={{
                  // Frame 8
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0px 24px",
                  width: "1755px",
                  height: "90px",
                  background: "#F4F4F4",
                  flex: "none",
                  order: 0,
                  alignSelf: "stretch",
                  flexGrow: 0,
                  position: "relative",
                }}
              >
                <div style={{ 
                  maxWidth: "80%",
                  textAlign: selectedLang === 'ar' ? 'right' : 'left',
                  flex: 1,
                }}>
                  <div
                    style={{
                      height: "46px",
                      fontFamily: "Arial",
                      fontStyle: "normal",
                      fontWeight: 700,
                      fontSize: "30px",
                      lineHeight: "46px",
                      textAlign: selectedLang === 'ar' ? 'right' : 'left',
                      color: "#000000",
                      flex: "none",
                      order: 0,
                      flexGrow: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                    title={allData?.title || get("titles.assessmentTitle")} // So full title shows on hover
                  >
                    {allData?.title || get("titles.assessmentTitle")}
                  </div>
                  {allData?.introScreenText && (
                    <p
                      style={{
                        color: "#64748b",
                        fontSize: "0.8rem",
                        margin: "0",
                        fontFamily: "ROBOTO_R",
                        fontWeight: "400",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textAlign: selectedLang === 'ar' ? 'right' : 'left',
                      }}
                    >
                      {allData?.introScreenText}
                    </p>
                  )}
                </div>
                {/* Question Counter - Right Side (Left Side in RTL) */}
                <div style={{ flexShrink: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "flex-start",
                      padding: "8px 0px",
                      gap: "16px",
                      margin: "0 auto",
                      width: "226px",
                      height: "50px",
                      flex: "none",
                      order: 1,
                      flexGrow: 0,
                      position: "absolute",
                      left: selectedLang === 'ar' ? "24px" : "auto",
                      right: selectedLang === 'ar' ? "auto" : "24px",
                      top: "16px"
                    }}
                  >
                    <div
                      className="bg-gray-50 rounded-lg font-semibold text-gray-800 whitespace-nowrap"
                      style={{
                        padding: "8px 12px",
                        fontSize: "25px",
                        color: "#393939",
                        fontWeight: 700,
                        fontFamily: "ROBOTO_B",
                        lineHeight: "30px",
                        letterSpacing: "0.2px",
                        textAlign: selectedLang === 'ar' ? 'right' : 'left',
                      }}
                    >
                      {get('messages.questionCounter', {
                        current: page + 1,
                        total: allData?.questions?.length || 0
                      })}
                    </div>
                  </div>
              </div>
</div>
              {/* Main Content - Corporate Layout */}
              <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          top:"114px",
          width: "1755px",
          height: "850px",
          flex: "none",
          order: 1,
          position:"absolute",
          alignSelf: "stretch",
          flexGrow: 1,
        }}
        className="questionContentWrapper"
      >
        <div
          className="subWrapper"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-start",
            padding: "24px",
            width: "1707px",
            height: "722px",
            position:"absolute",
            flex: "none",
            order: 0,
            alignSelf: "stretch",
            flexGrow: 1,
          }}
        >
          {/* Question Content Box */}
          <div
            style={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              // padding: "24px",
              gap: "16px",
              width: "100%",
              height: "722px",
              // border: "1px solid #CFD0D1",
              borderRadius: "16px",
              flex: "none",
              order: 1,
              flexGrow: 0,
              position: "absolute",
              // overflowY: "auto",
              // overflowX: "hidden",
            }}
          >
            {/* Question Layout Container - Fixed Layout */}
            <div className="flex flex-col" style={{ width: '100%', height: '100%' , paddingBottom: '10px'}}>
              {/* Question Layout Template */}
              <QuestionLayoutTemplate
                selectedLang={selectedLang}
                page={page}
                questionTitle={allData?.questions?.[page]?.title}
                questionData={allData?.questions?.[page]}
                renderOptions={() => renderOptions(page)}
                getMainPreviewUrl={getMainPreviewUrl}
                questionType={allData?.questions?.[page]?.type}
              />
            </div>
          </div>
        </div>
        {/* Action Section - Navigation Button */}
        <QuestionNavigation
          get={get}
          enabledSubmit={enabledSubmit && !isFinalSubmitting}
          viewAnswer={viewAnswer}
          onNext={() => {
            if (viewAnswer) return; // Prevent submission during view answer mode
            if (isFinalSubmitting) return;
            let nextPage = page + 1;
            if (nextPage >= allData?.questions.length) {
              finalizeAssessmentAndShowResult();
            } else {
              if (allData?.questions?.[page]?.options?.choices?.length === 0) {
                nextPage = page + 1;
              }
              setPage(nextPage);
              setEnabledSubmit(false);
              storeResponceAPI();
            }
          }}
        />
        </div>
          </div>
        )}
        {!viewAnswer && completed && (
          <ResultPage
          showViewAnswerButton={assessmentData.view_answer}
            allData={allData}
            timeLeft={timeLeft}
            isGraded={isGraded}
            attemptMeta={attemptMeta}
            
            setViewAnswer={(v)=>{
              // Restart the test instead of showing view answers
              if (v === true) {
                // First, stop the timer and reset startClick to false
                if (timerRef.current) {
                  clearInterval(timerRef.current);
                  timerRef.current = null;
                }
                setstartClick(false);
                
                // Clear all responses from state
                setResponses({});
                
                // Clear all responses from suspendData (keep other suspend data like language, attempts)
                SetSuspendData((prev) => {
                  const { responses, ...restSuspendData } = prev;
                  return restSuspendData;
                });
                
                // Clear suspendDataAPI responses
                setSuspendDataAPI((prev) => {
                  const { responses, ...restSuspendDataAPI } = prev;
                  return restSuspendDataAPI;
                });
                
                // Reset all assessment state
                setPage(0);
                setCompleted(false);
                setNextClick(true); // Keep language selection, go back to start page
                setEnabledSubmit(false);
                setViewAnswer(false);
                setTimeLeft(isGraded ? allData?.time_limit_minutes * 60 : undefined);
                setShowTimeoutPopup(false);
                
                // Reset ranking order changed state
                setRankingOrderChanged({});
                
                // Reset attempt_id to 0 (will be set by StartAssessmentAPI when user clicks Start)
                setAttempt_id(0);
                
                // Clear API call tracking
                apiCallRef.current.clear();
              }
            }}
            selectedLang={selectedLang}
            onRestart={async () => {
              // First, stop the timer and reset startClick to false
              if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
              }
              setstartClick(false);
              
              // Clear all responses from state
              setResponses({});
              
              // Clear all responses from suspendData (keep other suspend data like language, attempts)
              SetSuspendData((prev) => {
                const { responses, ...restSuspendData } = prev;
                return restSuspendData;
              });
              
              // Clear suspendDataAPI responses
              setSuspendDataAPI((prev) => {
                const { responses, ...restSuspendDataAPI } = prev;
                return restSuspendDataAPI;
              });
              
              // Reset all assessment state
              setPage(0);
              setCompleted(false);
              setNextClick(true); // Keep language selection, go back to start page
              setEnabledSubmit(false);
              setViewAnswer(false);
              setTimeLeft(isGraded ? allData?.time_limit_minutes * 60 : undefined);
              setShowTimeoutPopup(false);
              
              // Reset ranking order changed state
              setRankingOrderChanged({});
              
              // Reset attempt_id to 0 (will be set by StartAssessmentAPI)
              setAttempt_id(0);
              
              // Clear API call tracking
              apiCallRef.current.clear();
              
              // Call StartAssessmentAPI to start fresh assessment (this will set startClick to true and restart timer)
              // This will also increment attemptCount and update attemptMeta with the new attempt number
              const success = await StartAssessmentAPI();
              
              if (!success) {
                // If max attempts reached, StartAssessmentAPI will set maxAttemptsReached state
                // and the MaxAttemptsReached component will be shown
                console.log('Restart failed - max attempts may have been reached');
              }
            }}
          />
        )}
        {!loadingUserData && assessmentNotFound && (
          <AssessmentNotFound selectedLang={selectedLang} />
        )}
        {maxAttemptsReached && (
          <MaxAttemptsReached 
            get={get} 
            selectedLang={selectedLang} 
            message={maxAttemptsMessage} 
          />
        )}
        {assessmentInactive && (
          <AssessmentInactive 
            get={get} 
            selectedLang={selectedLang} 
            message={inactiveAssessmentMessage} 
          />
        )}
        {showTimeoutPopup && isGraded && (
          <TimeoutPopup get={get} selectedLang={selectedLang} />
        )}
      </div>
    </div>
  );
};

export default AssessmentPage;
