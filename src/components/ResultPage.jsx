import React from "react";
import useContent from "../hooks/useContent";
import BGLeft from "../assets/Bg_left.png";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const ResultPage = ({ 
  allData, 
  timeLeft, 
  isGraded, 
  attemptMeta, 
  setViewAnswer,
  selectedLang = "en",
  showViewAnswerButton = true,
  onRestart
}) => {
  const { get, isRTL, dir, currentLanguage } = useContent(selectedLang);
  
  const formatTime = (secs) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    const seconds = secs % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const formatTimeInMinutes = (secs) => {
    const minutes = Math.floor(secs / 60);
    return minutes;
  };

  const formatTimeInMinutesAndSeconds = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs - minutes * 60;
    return `${minutes}m ${seconds}s`;
  };

  // Determine pass/fail status
  const finalStatus = attemptMeta?.finalStatus;
  const statusStr = typeof finalStatus === 'string' ? finalStatus : (typeof attemptMeta?.status === 'string' ? attemptMeta.status : null);
  const isPass = statusStr === 'pass';
  const failedMessage =
    get("resultPage.youHaveFailed") || "You did not pass.";
  const passedMessage =
    get("resultPage.youHavePassed") || "Congratulations, you passed!";
  
  // Calculate score - prioritize total_score from submit response, then finalScore, then score
  const totalScore = attemptMeta?.total_score;
  const score = totalScore !== null && totalScore !== undefined 
    ? totalScore 
    : (attemptMeta?.finalScore ?? attemptMeta?.score);
  const numScore = typeof score === 'number' ? score : (typeof score === 'string' ? parseFloat(score) : null);
  const displayScore = numScore !== null && !isNaN(numScore) ? `${numScore}%` : "...";
  
  // Calculate chart color based on score and passing score
  const passingScore = typeof allData?.pass_score_percentage === 'number' 
    ? allData.pass_score_percentage 
    : (typeof allData?.pass_score_percentage === 'string' ? parseFloat(allData.pass_score_percentage) : 70);
  const halfPassingScore = passingScore * 0.5;
  
  let chartColor = "#00847E"; // Default green (pass)
  if (numScore !== null && !isNaN(numScore)) {
    if (numScore < halfPassingScore) {
      chartColor = "#DC3545"; // Red - below 50% of passing score
    } else if (numScore < passingScore) {
      chartColor = "#E66300"; // Orange - below passing score but >= 50% of passing score
    } else {
      chartColor = "#28A745"; // Green - pass
    }
  }
  
  // Prepare data for donut chart
  const chartData = [
    { name: "Score", value: numScore !== null && !isNaN(numScore) ? numScore : 0 },
    { name: "Remaining", value: numScore !== null && !isNaN(numScore) ? Math.max(0, 100 - numScore) : 100 }
  ];
  
  // Calculate time taken from timeLeft prop
  // Time Taken = Total Time - Time Left
  const totalTimeSeconds = allData?.time_limit_minutes ? allData.time_limit_minutes * 60 : 0;
  const timeLeftSeconds = typeof timeLeft === 'number' ? timeLeft : (typeof timeLeft === 'string' ? parseInt(timeLeft, 10) : 0);
  const timeTakenSeconds = Math.max(0, totalTimeSeconds - timeLeftSeconds);
  const timeTakenMinutes = formatTimeInMinutes(timeTakenSeconds);
  const timeTakenFormatted = formatTimeInMinutesAndSeconds(timeTakenSeconds);
  console.log(timeLeft, "timeTakenSeconds", timeTakenSeconds);
  // Calculate attempts left (for fail state)
  // Prioritize additional_attempts data from API response if available
  const additionalAttempts = allData?.additional_attempts;
  const totalAttemptsAllowed = additionalAttempts?.total_attempts_allowed;
  const lastAttemptNumber = additionalAttempts?.last_attempt_number;
  
  // Use total_attempts_allowed from additional_attempts if available, otherwise fall back to original attempt_limit
  const attemptLimit = (totalAttemptsAllowed !== null && totalAttemptsAllowed !== undefined)
    ? (typeof totalAttemptsAllowed === 'number' ? totalAttemptsAllowed : parseInt(totalAttemptsAllowed, 10))
    : (typeof allData?.attempt_limit === 'number' ? allData.attempt_limit : (typeof allData?.attempt_limit === 'string' ? parseInt(allData.attempt_limit, 10) : null));
  
  // Calculate current attempt number:
  // When showing results, we're showing results for the attempt that just completed
  // Priority 1: Use last_attempt_number + 1 from API (represents the current attempt that just reached result screen)
  // Priority 2: Use attemptMeta.attempts (fallback if last_attempt_number not available)
  // Formula: total_attempts_allowed - (last_attempt_number + 1) = attempts left
  // Example: total_attempts_allowed = 9, last_attempt_number = 8 → current attempt = 9 → attempts left = 9 - 9 = 0
  let currentAttemptNumber = null;
  
  // Prioritize lastAttemptNumber from API since it's the most accurate source
  // lastAttemptNumber represents completed attempts, so we add 1 to get the current attempt
  // If lastAttemptNumber is 8, that means 8 attempts completed, current attempt = 9
  if (lastAttemptNumber !== null && lastAttemptNumber !== undefined) {
    const lastAttempt = typeof lastAttemptNumber === 'number' ? lastAttemptNumber : parseInt(lastAttemptNumber, 10);
    // Use lastAttemptNumber + 1 because it represents the attempt that just reached result screen
    // If lastAttemptNumber is 8, current attempt = 9, so attempts left = total - 9
    currentAttemptNumber = lastAttempt + 1;
  } else if (attemptMeta?.attempts !== null && attemptMeta?.attempts !== undefined) {
    // Fallback: Use attemptMeta.attempts if lastAttemptNumber is not available
    currentAttemptNumber = typeof attemptMeta.attempts === 'number' ? attemptMeta.attempts : parseInt(attemptMeta.attempts, 10);
  }
  
  // Calculate attempts left: total_attempts_allowed - (last_attempt_number + 1)
  // IMPORTANT: Only calculate if we have both attemptLimit and currentAttemptNumber
  let attemptsLeft = null;
  if (attemptLimit !== null && attemptLimit !== undefined && currentAttemptNumber !== null && currentAttemptNumber !== undefined) {
    const attemptsLeftRaw = attemptLimit - currentAttemptNumber;
    attemptsLeft = Math.max(0, attemptsLeftRaw);
    console.log('Attempts calculation:', {
      attemptLimit,
      currentAttemptNumber,
      attemptsLeftRaw,
      attemptsLeft,
      totalAttemptsAllowed,
      lastAttemptNumber,
      attemptMetaAttempts: attemptMeta?.attempts
    });
  } else {
    console.warn('Cannot calculate attempts left - missing data:', {
      attemptLimit,
      currentAttemptNumber,
      totalAttemptsAllowed,
      lastAttemptNumber,
      attemptMeta: attemptMeta?.attempts
    });
  }

  return (
    <div
      className=""
      style={{
        boxSizing: "border-box",
        minHeight: "100%",
        width: "100%",
        position: "absolute",
        background: "#fff",
      }}
      dir={dir}
    >
      {/* Background Image - Left Side */}
      <img
        src={BGLeft}
        alt=""
        style={{
          boxSizing: "border-box",
          position: "absolute",
          width: "935px",
          height: "964px",
          background: "#E8E8E9",
          boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
          zIndex: 0,
          pointerEvents: "none",
          userSelect: "none"
        }}
        draggable={false}
      />

      {/* Main Content - Layout: Left (background image only), Right (all content) */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          top: "0px",
          width: "100%",
          height: "100%",
          position: "absolute",
          zIndex: 1,
        }}
        className="resultPageContentWrapper"
      >
        {/* Left Panel - Background Image Only (935px width) */}
        <div
          style={{
            width: "935px",
            height: "100%",
            position: "relative",
            flex: "none",
          }}
        >
          {/* Background image is already positioned absolutely above */}
        </div>

        {/* Right Panel - All Content */}
        <div
          style={{
            width: "calc(100% - 935px)",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "40px",
            position: "relative",
            gap: "32px",
            overflowY: "auto",
          }}
        >
          {/* Non-Graded Assessment - Centered Completion Message */}
          {!isGraded && (
            <div
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontFamily: "ROBOTO_R",
                    fontSize: "1.125rem",
                    margin: 0,
                    color: "rgb(108, 117, 125)",
                    lineHeight: "1.6",
                  }}
                >
                  {get("resultPage.congratulations") ||
                    "Assessment Completed successfully."}
                </p>
              </div>
            </div>
          )}

          {/* Graded Assessment - All Content on Right */}
          {isGraded && statusStr ? (
            <>
              {/* Status Message at Top */}
              <div
                title={isPass ? passedMessage : failedMessage}
                style={{
                  fontFamily: "Tahoma",
                  fontStyle: "normal",
                  fontWeight: 700,
                  fontSize: "36px",
                  lineHeight: "44px",
                  textAlign: "center",
                  color: isPass ? "#00847E" : "#E66300",
                  width: "100%",
                  marginTop: "20px",
                }}
              >
                {isPass ? passedMessage : failedMessage}
              </div>

              {/* Large Donut Chart - Outside Box, Centered */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  maxWidth: "400px",
                  height: "400px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "20px 0",
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={100}
                      outerRadius={160}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                    >
                      <Cell key="cell-0" fill={chartColor} />
                      <Cell key="cell-1" fill="#E8E8E9" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {/* Score value in center of donut */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    fontFamily: "Tahoma",
                    fontStyle: "normal",
                    fontWeight: 700,
                    fontSize: "48px",
                    lineHeight: "76px",
                    color: chartColor,
                    textAlign: "center",
                  }}
                >
                  {displayScore}
                </div>
              </div>

              {/* Background Box for Attempts and Time Taken */}
              <div
                style={{
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "24px",
                  padding: "32px 40px",
                  width: "100%",
                  maxWidth: "500px",
                  background: "#FFFFFF",
                  border: "1px solid #E8E8E9",
                  borderRadius: "16px",
                  boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.1)",
                }}
              >
                {/* Attempts Left (only for fail state) */}
                {!isPass && attemptsLeft !== null && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                    }}
                  >
                    <div
                      title={get("resultPage.attemptsLeft")}
                      style={{
                        fontFamily: "Tahoma",
                        fontStyle: "normal",
                        fontWeight: 400,
                        fontSize: "20px",
                        lineHeight: "24px",
                        color: "#000000",
                        textAlign: "center",
                      }}
                    >
                      {get("resultPage.attemptsLeft")}
                    </div>
                    <div
                      title={String(attemptsLeft)}
                      style={{
                        fontFamily: "Tahoma",
                        fontStyle: "normal",
                        fontWeight: 700,
                        fontSize: "28px",
                        lineHeight: "34px",
                        color: "#000000",
                        textAlign: "center",
                      }}
                    >
                      {attemptsLeft}
                    </div>
                  </div>
                )}

                {/* Time Taken */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "8px",
                    width: "100%",
                  }}
                >
                  <div
                    title={get("resultPage.timeTaken") || get("resultPage.timeTakenMin") || "Time Taken"}
                    style={{
                      fontFamily: "Tahoma",
                      fontStyle: "normal",
                      fontWeight: 400,
                      fontSize: "20px",
                      lineHeight: "24px",
                      color: "#000000",
                      textAlign: "center",
                    }}
                  >
                    {get("resultPage.timeTaken") || get("resultPage.timeTakenMin") || "Time Taken"}
                  </div>
                  <div
                    title={timeTakenFormatted}
                    style={{
                      fontFamily: "Tahoma",
                      fontStyle: "normal",
                      fontWeight: 700,
                      fontSize: "28px",
                      lineHeight: "34px",
                      color: "#000000",
                      textAlign: "center",
                    }}
                  >
                    {timeTakenFormatted}
                  </div>
                </div>
              </div>

              {/* Button at bottom - Outside Box */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                  marginTop: "auto",
                  paddingTop: "20px",
                }}
              >
                {isPass ? (
                  <button
                    onClick={() => {
                      if (window.top && window.top !== window) {
                        try {
                          window.top.postMessage({ type: 'closeAssessment' }, '*');
                          if (window.top !== window.self) {
                            window.top.close();
                          }
                        } catch (e) {
                          console.error('Error closing parent window:', e);
                        }
                      } else if (window.parent && window.parent !== window) {
                        try {
                          window.parent.postMessage({ type: 'closeAssessment' }, '*');
                        } catch (e) {
                          console.error('Error sending close message to parent:', e);
                        }
                      } else if (window.opener) {
                        try {
                          window.close();
                        } catch (e) {
                          console.error('Error closing window:', e);
                        }
                      }
                    }}
                    style={{
                      fontFamily: "Tahoma",
                      letterSpacing: "0.5px",
                      backgroundColor: "#2C2C2C",
                      color: "white",
                      border: "1px solid #2C2C2C",
                      borderRadius: "8px",
                      padding: "12px 24px",
                      fontSize: "16px",
                      cursor: "pointer",
                      minWidth: "150px",
                      transition: "all 0.3s ease",
                      boxShadow: "0px 2px 9px rgba(0,0,0,0.04)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = "#1a1a1a";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "#2C2C2C";
                    }}
                  >
                    {get("resultPage.closeTest") || "Close"}
                  </button>
                ) : (
                  // Show retake button if attempts are left (attemptsLeft > 0) or if there's no attempt limit (unlimited attempts)
                  // Show close button if max attempts reached (attemptsLeft === 0 when attemptLimit is set)
                  attemptLimit === null || (attemptsLeft !== null && attemptsLeft > 0) ? (
                    <button
                      onClick={async () => {
                        if (onRestart) {
                          await onRestart();
                        } else if (setViewAnswer && showViewAnswerButton) {
                          setViewAnswer(true);
                        }
                      }}
                      style={{
                        fontFamily: "Tahoma",
                        letterSpacing: "0.5px",
                        backgroundColor: "#2C2C2C",
                        color: "white",
                        border: "1px solid #2C2C2C",
                        borderRadius: "8px",
                        padding: "12px 24px",
                        fontSize: "16px",
                        cursor: "pointer",
                        minWidth: "150px",
                        transition: "all 0.3s ease",
                        boxShadow: "0px 2px 9px rgba(0,0,0,0.04)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "#1a1a1a";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "#2C2C2C";
                      }}
                    >
                      {get("resultPage.restartTest") || "Retake Test"}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (window.top && window.top !== window) {
                          try {
                            window.top.postMessage({ type: 'closeAssessment' }, '*');
                            if (window.top !== window.self) {
                              window.top.close();
                            }
                          } catch (e) {
                            console.error('Error closing parent window:', e);
                          }
                        } else if (window.parent && window.parent !== window) {
                          try {
                            window.parent.postMessage({ type: 'closeAssessment' }, '*');
                          } catch (e) {
                            console.error('Error sending close message to parent:', e);
                          }
                        } else if (window.opener) {
                          try {
                            window.close();
                          } catch (e) {
                            console.error('Error closing window:', e);
                          }
                        }
                      }}
                      style={{
                        fontFamily: "Tahoma",
                        letterSpacing: "0.5px",
                        backgroundColor: "#2C2C2C",
                        color: "white",
                        border: "1px solid #2C2C2C",
                        borderRadius: "8px",
                        padding: "12px 24px",
                        fontSize: "16px",
                        cursor: "pointer",
                        minWidth: "150px",
                        transition: "all 0.3s ease",
                        boxShadow: "0px 2px 9px rgba(0,0,0,0.04)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "#1a1a1a";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "#2C2C2C";
                      }}
                    >
                      {get("resultPage.closeTest") || "Close"}
                    </button>
                  )
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
