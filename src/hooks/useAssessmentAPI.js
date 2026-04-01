import { useState, useRef } from 'react';
import { ASSESSMENTS, ATTEMPTS } from '../config/env';

/**
 * Custom hook for managing assessment API calls
 * Handles starting assessment, submitting responses, and fetching assessment data
 * 
 * @param {string} assessmentID - The assessment ID
 * @param {Object} userData - User data object with user and student properties
 * @param {boolean} isGraded - Whether the assessment is graded
 * @param {Object} allData - Full assessment data object
 * @param {number} timeLeft - Remaining time in seconds
 * @param {string} selectedLang - Selected language code
 * @param {number} attemptCount - Current attempt count
 * @returns {Object} API functions and state
 */
export const useAssessmentAPI = (
  assessmentID,
  userData,
  isGraded,
  allData,
  timeLeft,
  selectedLang,
  attemptCount
) => {
  const APIBASEURL = ASSESSMENTS;
  const [attempt_id, setAttempt_id] = useState(0);
  const [assessmentNotFound, setAssessmentNotFound] = useState(false);
  const [maxAttemptsReached, setMaxAttemptsReached] = useState(false);
  const [maxAttemptsMessage, setMaxAttemptsMessage] = useState("");
  const [assessmentInactive, setAssessmentInactive] = useState(false);
  const [inactiveAssessmentMessage, setInactiveAssessmentMessage] = useState("");
  const [isGradedState, setIsGradedState] = useState(true);
  const apiCallRef = useRef(new Set()); // Track API calls to prevent duplicates

  /**
   * Fetches assessment data from API
   * @param {Function} get - Content translation function
   * @returns {Promise<Object>} Assessment data
   */
  const callAssessmentDataAPI = async (get) => {
    console.log("AssessmentID =", assessmentID, "userData =", userData);
    
    const learnerId = userData?.student || "";
    const learnerName = userData?.user || "";
    const params = new URLSearchParams({
      learner_id: learnerId, // learnerId,
      learner_name: learnerName,
    });
    
    const apiURL =
      APIBASEURL + "/" +
      assessmentID +
      "/details" +
      (params.toString() ? `?${params.toString()}` : "");

    const token = localStorage.getItem("_tk");
    
    try {
      const res = await fetch(apiURL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const qdata = await res.json();
        console.log('API response:', qdata);
        
        if (qdata && qdata.data) {
          console.log('API data questions:', qdata.data.questions);
          console.log('API data languages:', qdata.data.languages);
          console.log('API data assessment_banks:', qdata.data.assessment_banks);
          
          // Check if questions or languages are empty/missing
          const hasQuestions = qdata.data.questions && qdata.data.questions.length > 0;
          const hasLanguages = qdata.data.languages && qdata.data.languages.length > 0;
          
          if (!hasQuestions || !hasLanguages) {
            console.warn('API returned incomplete data:', {
              hasQuestions,
              hasLanguages,
              questionsCount: qdata.data.questions?.length || 0,
              languagesCount: qdata.data.languages?.length || 0
            });
          }
          
          // Check assessment status
          const rawStatus = qdata.data.status ?? qdata.data.assessment_status ?? qdata.data.is_active;
          let isAssessmentActive = true;
          if (typeof rawStatus === "string") {
            isAssessmentActive = rawStatus.toLowerCase() === "active";
          } else if (typeof rawStatus === "boolean") {
            isAssessmentActive = rawStatus;
          }

          const defaultInactiveMessageKey = 'messages.assessmentInactive';
          const defaultInactiveMessageTranslation = get ? get(defaultInactiveMessageKey) : null;
          const fallbackInactiveMessage = (defaultInactiveMessageTranslation && defaultInactiveMessageTranslation !== defaultInactiveMessageKey)
            ? defaultInactiveMessageTranslation
            : "This assessment is currently inactive and cannot be accessed.";

          if (!isAssessmentActive) {
            setAssessmentInactive(true);
            setInactiveAssessmentMessage(
              qdata.data.inactive_message ||
              fallbackInactiveMessage
            );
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

          setAllData(qdata.data);
          setIsGradedState(qdata.data.is_graded !== undefined ? qdata.data.is_graded : true);
          setAssessmentNotFound(false);
          
          return qdata.data;
        } else {
          console.error('Assessment not found - API returned no data');
          setAssessmentNotFound(true);
          return { id: null };
        }
      } else if (res.status === 404) {
        console.error('Assessment not found - 404 error');
        setAssessmentNotFound(true);
        return { id: null };
      } else {
        console.error('API call failed with status:', res.status, res.statusText);
        setAssessmentNotFound(true);
        return { id: null };
      }
    } catch (error) {
      console.error("Failed to fetch assessment data:", error);
      setAssessmentNotFound(true);
      return { id: null };
    }
  };

  /**
   * Starts a new assessment attempt
   * @param {Function} setAttemptCount - Function to update attempt count
   * @param {Function} setAttemptMeta - Function to update attempt metadata
   * @param {Function} SetSuspendData - Function to update suspend data
   * @param {Function} setstartClick - Function to enable/disable start click
   * @returns {Promise<number|null>} Attempt ID or null
   */
  const StartAssessmentAPI = async (
    setAttemptCount,
    setAttemptMeta,
    SetSuspendData,
    setstartClick
  ) => {
    const assessmentIdToUse = allData?.id || assessmentID;
    const apiURL = APIBASEURL + "/" + assessmentIdToUse + "/start";
    const token = localStorage.getItem("_tk");
    
    const nextAttemptNumber = attemptCount + 1;
    const stringData = {
      assessment_id: allData?.id,
      language: selectedLang,
      user: userData.student,
      student_id: userData.user,
      attempt: nextAttemptNumber,
      totalTime: isGraded ? parseInt(allData?.time_limit_minutes) : 0,
      totalAttempt: 1,
      passingScore: parseInt(allData?.pass_score_percentage),
    };

    console.log("StartAssessmentAPI request payload:", stringData);
    
    try {
      const res = await fetch(apiURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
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
      
      const responseMessage = tempdata?.message || tempdata?.data?.message || tempdata?.error?.message || "";
      
      if (responseMessage && responseMessage.toLowerCase().includes("maximum number of attempts")) {
        console.log("Maximum attempts reached - preventing assessment start");
        setMaxAttemptsReached(true);
        setMaxAttemptsMessage(responseMessage);
        setstartClick(false);
        return null;
      }
      
      if (res.ok) {
        console.log("Attempt ID from API:", tempdata?.data?.attempt_id);
        if (tempdata?.data?.attempt_id) {
          setAttempt_id(tempdata?.data?.attempt_id);
          console.log("Attempt ID set to:", tempdata?.data?.attempt_id);
          setMaxAttemptsReached(false);
          setMaxAttemptsMessage("");
          
          // Increment attempt count
          setAttemptCount((prevCount) => {
            const newCount = prevCount + 1;
            console.log(`Incrementing attempt count: ${prevCount} -> ${newCount}`);
            
            setAttemptMeta((prev) => ({
              attempts: typeof newCount === 'number' ? newCount : 1,
              lastAttemptDate: new Date().toISOString(),
              score: typeof prev?.score === 'number' ? prev.score : undefined,
              status: typeof prev?.status === 'string' ? prev.status : undefined,
              finalScore: typeof prev?.finalScore === 'number' ? prev.finalScore : undefined,
              finalStatus: typeof prev?.finalStatus === 'string' ? prev.finalStatus : undefined
            }));
            
            SetSuspendData((prev) => ({
              ...prev,
              attempts: newCount,
              lastAttemptDate: new Date().toISOString()
            }));
            
            return newCount;
          });
          
          setstartClick(true);
          return tempdata?.data?.attempt_id;
        } else {
          console.error("No attempt_id in API response");
          return null;
        }
      } else {
        console.error("StartAssessmentAPI failed:", res.status, res.statusText);
        if (responseMessage && responseMessage.toLowerCase().includes("maximum number of attempts")) {
          setMaxAttemptsReached(true);
          setMaxAttemptsMessage(responseMessage);
          setstartClick(false);
        }
        return null;
      }
    } catch (error) {
      console.error("Failed to send assessment data:", error);
      return null;
    }
  };

  /**
   * Submits assessment completion
   * @param {number|null} score - Final score (null for non-graded)
   * @param {string|null} status - Final status (null for non-graded)
   * @param {Function} setAttemptMeta - Function to update attempt metadata
   * @returns {Promise<void>}
   */
  const submitAssessmentAPI = async (score, status, setAttemptMeta) => {
    if (!attempt_id) {
      console.error("Cannot submit assessment: No attempt_id available");
      return;
    }

    const assessmentIdToUse = allData?.id || assessmentID;
    const apiURL = APIBASEURL + "/" + assessmentIdToUse + "/submit";
    const token = localStorage.getItem("_tk");
    
    const totalTimeTaken = isGraded ? Math.max(0, (allData?.time_limit_minutes * 60) - (timeLeft || 0)) : 0;
    
    const requestData = {
      attempt_id: attempt_id,
      student_id: userData.user,
      user: userData.student,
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
        
        setAttemptMeta(prev => ({
          attempts: typeof prev?.attempts === 'number' ? prev.attempts : (prev?.attempts || 1),
          lastAttemptDate: typeof prev?.lastAttemptDate === 'string' ? prev.lastAttemptDate : new Date().toISOString(),
          score: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
          status: typeof status === 'string' ? status : 'fail',
          finalScore: typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : 0),
          finalStatus: typeof status === 'string' ? status : 'fail',
          totalTime: typeof totalTimeTaken === 'number' ? totalTimeTaken : 0
        }));
      } else {
        console.error("Assessment submission failed:", res.status, res.statusText);
        const errorData = await res.text();
        console.error("Error details:", errorData);
      }
    } catch (error) {
      console.error("Failed to submit assessment:", error);
    }
  };

  /**
   * Stores a response for a question
   * @param {number} page - Current page/question index
   * @param {Object} question - Question object
   * @param {*} selected - User's selected answer
   * @param {Object} responses - All responses object
   * @param {Function} evaluateAnswer - Function to evaluate answer correctness
   * @returns {Promise<void>}
   */
  const storeResponceAPI = async (
    page,
    question,
    selected,
    responses,
    evaluateAnswer
  ) => {
    console.log('storeResponceAPI called with:', {
      attempt_id,
      page,
      question,
      response: responses[page],
      hasAttemptId: !!attempt_id,
      hasQuestion: !!question,
      hasResponse: responses[page] !== undefined
    });
    
    if (!attempt_id || !question || responses[page] === undefined) {
      console.log('storeResponceAPI: Missing required data, skipping call');
      return;
    }
    
    // For Matching questions, skip submission if there are no selections
    if (question?.type === "Matching") {
      const selected = responses[page];
      const selections = selected?.selections || selected;
      
      if (!selections || (typeof selections === 'object' && Object.keys(selections).length === 0)) {
        console.log('storeResponceAPI: Matching question has no selections, skipping call');
        return;
      }
      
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
    
    if (apiCallRef.current.has(callKey)) {
      console.log('storeResponceAPI: Already called for this question/answer combination, skipping');
      return;
    }

    apiCallRef.current.add(callKey);

    const apiURL = `${ATTEMPTS}/${attempt_id}/responses`;
    const token = localStorage.getItem("_tk");

    // Format question options and answers (simplified - full logic in original file)
    // This is a placeholder - the full formatting logic should be extracted to a utility
    const stringData = {
      question_id: question.id,
      question_title: question.title,
      question_type: question.type.toLowerCase().replace(/([A-Z])/g, '_$1').toLowerCase(),
      selected_answer: selected,
      user: userData.student,
      student_id: userData.user,
      is_correct: evaluateAnswer ? evaluateAnswer(question, selected) : false,
      time_taken: isGraded ? Math.max(0, (allData?.time_limit_minutes * 60) - (timeLeft || 0)) : 0,
    };
    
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
        console.error('storeResponceAPI failed:', res.status, res.statusText);
      }
    } catch (error) {
      console.error('storeResponceAPI error:', error);
    }
  };

  // Reset API call tracking
  const resetAPICallTracking = () => {
    apiCallRef.current.clear();
  };

  return {
    attempt_id,
    assessmentNotFound,
    maxAttemptsReached,
    maxAttemptsMessage,
    assessmentInactive,
    inactiveAssessmentMessage,
    isGradedState,
    callAssessmentDataAPI,
    StartAssessmentAPI,
    submitAssessmentAPI,
    storeResponceAPI,
    resetAPICallTracking,
    setAllData: (data) => {
      // This will be handled by the component
    }
  };
};

export default useAssessmentAPI;








