import React from "react";
import { stripHtml } from "../utils";
import useContent from "../hooks/useContent";
import { LazyImage, LazyVideo } from "./LazyLoader";
import { getMediaStreamUrl } from "../config/env";
import "./LazyLoader.css";

export default function StartPage({
  assessment,
  currentAttempt = 0,
  selectedLang,
  onClicked,
  startApiError = "",
}) {
  const { get, dir } = useContent(selectedLang);

  const assessmentTitleText = stripHtml(assessment?.title);
  const descriptionHtml =
    typeof assessment?.description === "string"
      ? assessment.description
      : "";
  const isGradedAssessment = Boolean(assessment?.is_graded);
  
  // Get effective attempt limit: prioritize total_attempts_allowed from additional_attempts
  const additionalAttempts = assessment?.additional_attempts;
  const totalAttemptsAllowed = additionalAttempts?.total_attempts_allowed;
  const lastAttemptNumber = additionalAttempts?.last_attempt_number;
  const originalAttemptLimit =
    typeof assessment?.attempt_limit === "number"
      ? assessment?.attempt_limit
      : Number(assessment?.attempt_limit);
  
  // Use total_attempts_allowed if available, otherwise fall back to original attempt_limit
  const attemptLimit = (totalAttemptsAllowed !== null && totalAttemptsAllowed !== undefined)
    ? (typeof totalAttemptsAllowed === 'number' ? totalAttemptsAllowed : Number(totalAttemptsAllowed))
    : originalAttemptLimit;
  
  // Check if attempts are exhausted using last_attempt_number from API response
  // If last_attempt_number >= total_attempts_allowed, no attempts are left
  const hasValidAttemptLimit =
    Number.isFinite(attemptLimit) && attemptLimit >= 0;
  
  // Check if last_attempt_number is available and equals or exceeds total_attempts_allowed
  const lastAttemptNum = (lastAttemptNumber !== null && lastAttemptNumber !== undefined)
    ? (typeof lastAttemptNumber === 'number' ? lastAttemptNumber : Number(lastAttemptNumber))
    : null;
  
  // Check attempts exhaustion using last_attempt_number from API
  // This applies to all assessments when additional_attempts data is available
  const attemptsExhaustedByLastAttempt = hasValidAttemptLimit && 
    lastAttemptNum !== null && 
    Number.isFinite(lastAttemptNum) &&
    lastAttemptNum >= attemptLimit;
  
  // Fallback to currentAttempt check if last_attempt_number is not available
  // Only check for graded assessments in fallback case
  const attemptsExhaustedByCurrentAttempt = isGradedAssessment && 
    hasValidAttemptLimit && 
    lastAttemptNum === null &&
    currentAttempt >= attemptLimit;
  
  const attemptsExhausted = attemptsExhaustedByLastAttempt || attemptsExhaustedByCurrentAttempt;
  const hasIntroMediaUrl = Boolean(assessment?.intro_media_url);
  const isVideoMedia = assessment?.intro_media_type === "video";
  const isImageMedia = assessment?.intro_media_type === "image";
  const shouldShowMedia = isVideoMedia || (isImageMedia && hasIntroMediaUrl);
  const introMediaSrc = hasIntroMediaUrl
    ? getMediaStreamUrl(assessment.intro_media_url)
    : "/sample.mp4";

  // Helper for RTL layout, which was referenced but not defined:
  const isRTL = dir === "rtl";
  // introScreenText was referenced but not defined; define fallback:
  const introScreenText = "";

  // For image, if no video/image, show "Place holder"
  // function MediaArea() {
  //   if (!shouldShowMedia) {
  //     return (
  //       <div
  //         style={{
  //           width: "100%",
  //           height: "260px",
  //           display: "flex",
  //           alignItems: "center",
  //           justifyContent: "center",
  //           color: "#94949c",
  //           fontSize: "14px",
  //           fontFamily: "ROBOTO_M",
  //           background: "#fff",
  //           borderRadius: "8px",
  //           minHeight: "150px",
  //         }}
  //       >
  //         Place holder
  //       </div>
  //     );
  //   }
  //   if (isVideoMedia) {
  //     return (
  //       <LazyVideo
  //         className="startPageVideoContainer"
  //         debug={false}
  //         src={introMediaSrc}
  //         controls
  //         enableSeekProtection={false}
  //         style={{
  //           width: "100%",
  //           borderRadius: "8px",
  //           minHeight: "150px",
  //         }}
  //         placeholder={
  //           <div
  //             style={{
  //               width: "100%",
  //               height: "100%",
  //               display: "flex",
  //               alignItems: "center",
  //               justifyContent: "center",
  //               color: "#94949c",
  //               fontSize: "14px",
  //             }}
  //           >
  //             Loading video...
  //           </div>
  //         }
  //         errorPlaceholder={
  //           <div
  //             style={{
  //               width: "100%",
  //               height: "100%",
  //               display: "flex",
  //               alignItems: "center",
  //               justifyContent: "center",
  //               color: "#db2f2f",
  //               fontSize: "14px",
  //             }}
  //           >
  //             Failed to load video
  //           </div>
  //         }
  //       >
  //         {get("messages.videoNotSupported")}
  //       </LazyVideo>
  //     );
  //   }
  //   if (isImageMedia && hasIntroMediaUrl) {
  //     return (
  //       <LazyImage
  //         className="startPageImageContainer"
  //         style={{
  //           width: "100%",
  //           height: "260px",
  //           objectFit: "contain",
  //           display: "block",
  //           borderRadius: "8px",
  //           background: "#fafbfc",
  //         }}
  //         src={`https://lms.mediantlabs.com/api/media/stream/${assessment.intro_media_url}`}
  //         alt={assessment?.title || get("messages.assessmentIntroImage")}
  //         placeholder={
  //           <div
  //             style={{
  //               width: "100%",
  //               height: "100%",
  //               display: "flex",
  //               alignItems: "center",
  //               justifyContent: "center",
  //               color: "#94949c",
  //               fontSize: "14px",
  //             }}
  //           >
  //             Loading image...
  //           </div>
  //         }
  //         errorPlaceholder={
  //           <div
  //             style={{
  //               width: "100%",
  //               height: "100%",
  //               display: "flex",
  //               alignItems: "center",
  //               justifyContent: "center",
  //               color: "#db2f2f",
  //               fontSize: "14px",
  //             }}
  //           >
  //             Failed to load image
  //           </div>
  //         }
  //       />
  //     );
  //   }
  //   return null;
  // }

  return (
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
        // left: "37.13px",
        // top: "94px",
        background: "#FFFFFF",
        boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
        // overflow: "hidden"
      }}
      dir={dir}
    >
      {/* Corporate Header */}
      <div
        style={{
          // Frame 8
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          padding: "0px 24px",
          width: "1755px",
          height: "90px",
          background: "#F4F4F4",
          flex: "none",
          order: 0,
          alignSelf: "stretch",
          flexGrow: 0,
        }}
      >
        <div>
          <div
            style={{
              // width: "337px",
              height: "46px",
              fontFamily: "Arial",
              fontStyle: "normal",
              fontWeight: 700,
              fontSize: "30px",
              lineHeight: "46px",
              textAlign: "center",
              color: "#000000",
              flex: "none",
              order: 0,
              flexGrow: 0,
            }}
          >
            {assessmentTitleText || get("titles.assessmentTitle")}
          </div>
          {introScreenText && (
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
              }}
            >
              {introScreenText}
            </p>
          )}
        </div>
      </div>

      {/* Main Content - Corporate Layout */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          // padding: "24px",
        top:"114px",
        //  marginTop: "20px",
          width: "1755px",
          height: "850px",
          flex: "none",
          order: 1,
          position:"absolute",
          alignSelf: "stretch",
          flexGrow: 1,
        }}
        className="startPageContentWrapper"
      >
        <div
          className="subWrapper"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "flex-start",
            padding: "24px",
            // gap: "80px",
            width: "1707px",
            height: "722px",
            position:"absolute",
            flex: "none",
            order: 0,
            alignSelf: "stretch",
            flexGrow: 1,
          }}
        >
          {/* Left Column - Assessment Info */}
          <div
            style={{
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              padding: "24px",
              gap: "16px",
              width: "810px",
              height: "722px",
              border: "1px solid #CFD0D1",
              borderRadius: "16px",
              flex: "none",
              order: 1,
              flexGrow: 0,
              position: "absolute",
            }}
          >
            {/* Intro / Description (assessment title removed on Start screen) */}
           { 
           descriptionHtml &&   <div
              style={{
               
                overflow:"auto",
                height: "350px",
              }}
            >
             <div
               className="discriptionHeader"
               style={{
                 width: "577.11px",
                 height: "29px",
                 fontFamily: "Tahoma",
                 fontStyle: "normal",
                 marginBottom:"20px",
                 fontWeight: 700,
                //  fontSize: "24px",
                 lineHeight: "29px",
                 color: "#000000",
                 flex: "none",
                 order: 0,
                 flexGrow: 0,
               }}
             >Description </div>
              {/* </div> */}
              <div
                style={{
                  width: "762px",
                  height: "120px",
                  fontFamily: "Tahoma",
                  fontStyle: "normal",
                  fontWeight: 400,
                  // fontSize: "20px",
                  // lineHeight: "24px",
                  color: "#000000",
                  flex: "none",
                  order: 1,
                  alignSelf: "stretch",
                  flexGrow: 0,
                  paddingRight: isRTL ? 0 : "0.25rem",
                  paddingLeft: isRTL ? "0.25rem" : 0,
                }}
              >
                {/* Render description as HTML so formatting (bold/italic/lists) is preserved */}
                {descriptionHtml ? (
                  <div
                    className="startPageRichText"
                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                  />
                ) : null}
              </div>
            </div>
}

            {/* Compact Assessment Details */}
           { assessment?.is_graded && <div
              style={{
                position:"absolute",
                top:descriptionHtml ? "413px" : "24px",
               
              }}
            >
               <div
                 className="discriptionHeader"
                 style={{
                   width: "577.11px",
                   height: "29px",
                   fontFamily: "Tahoma",
                   fontStyle: "normal",
                   marginBottom: "20px",
                   fontWeight: 700,
                  //  fontSize: "24px",
                   lineHeight: "29px",
                   color: "#000000",
                   flex: "none",
                   order: 0,
                   flexGrow: 0,
                 }}
               >
                 {get("labels.assessmentInfo")}
               </div>
               <div
                 style={{
                   display: "flex",
                   flexDirection: "row",
                   flexWrap: "nowrap",
                   alignItems: "stretch",
                   alignContent: "flex-start",
                   padding: 0,
                   gap: "40px",
                   width: "762px",
                   height: "240px",
                   flex: "none",
                   order: 1,
                   alignSelf: "stretch",
                   flexGrow: 0,
                 }}
               >
                 {[
                   ...(assessment?.is_graded
                     ? [
                         {
                           label: get("labels.passScore"),
                           value: `${assessment?.pass_score_percentage}%`,
                           color: "#059669",
                         },
                        {
                          label: get("labels.attempts"),
                          value: `${lastAttemptNum !== null && Number.isFinite(lastAttemptNum) ? lastAttemptNum : currentAttempt}/${attemptLimit}`,
                          color: "#d97706",
                        },
                         {
                           label: get("labels.timeLimit"),
                           value: `${assessment?.time_limit_minutes}m`,
                           color: "#3685c0",
                         },
                       ]
                     : []),
                 ].map((item, idx) => (
                   <div
                     key={idx}
                     style={{
                       boxSizing: "border-box",
                       display: "flex",
                       flexDirection: "column",
                       alignItems: "center",
                       justifyContent: "center",
                       width: "219.33px",
                       height: "100%",
                       background: "#FFFFFF",
                       border: "1px solid #CFD0D1",
                       borderRadius: "16px",
                       flex: "none",
                       padding: "0",
                       flexGrow: 1,
                     }}
                   >
                     {/* Ensure consistent height for label and value */}
                     <div
                       style={{
                         display: "flex",
                         flexDirection: "column",
                         alignItems: "center",
                         justifyContent: "center",
                         height: "75px",
                         marginBottom: "5px",
                         width: "100%",
                       }}
                     >
                       <span
                         title={item.label}
                         style={{
                           fontFamily: "Tahoma",
                           color: "#475569",
                           fontWeight: 600,
                           fontSize: "20px",
                           textAlign: "center",
                           lineHeight: "24px",
                         }}
                       >
                         {item.label}
                       </span>
                     </div>
                     <div
                       style={{
                         display: "flex",
                         alignItems: "center",
                         justifyContent: "center",
                         height: "33px",
                         width: "100%",
                       }}
                     >
                       <span
                         title={item.value}
                         style={{
                           fontFamily: "Tahoma",
                           color: item.color,
                           fontWeight: 700,
                           fontSize: "20px",
                           textAlign: "center",
                           lineHeight: "24px",
                         }}
                       >
                         {item.value}
                       </span>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
}
          </div>
           

          {/* Right Column - Media (50% width) */}
          {shouldShowMedia && (
            <div
              style={{
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                padding: "24px",
                gap: "16px",
                width: "810px",
                height: "722px",
                border: "1px solid #CFD0D1",
                borderRadius: "16px",
                flex: "none",
                order: 1,
                flexGrow: 0,
                position: "fixed",
                left: dir === "rtl" ? "57px" : "897px",
                // top: "138px",
              }}
              className="startPageMedia"
            >
              <div
                style={{
                  width: "100%",
                  flex: "1",
                  // borderRadius: "10px",
                  // overflow: "hidden",
                  border: "1px solid #e2e8f0",
                  background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
                  // padding: "0.75rem",
                  pointerEvents: "auto",
                  minHeight: 0,
                }}
              >
                <div className="startPageMediaFrame">
                  {isVideoMedia && (
                    <LazyVideo
                      className="startPageVideoContainer"
                      debug={true}
                      src={introMediaSrc}
                      controls
                      enableSeekProtection={false}
                      placeholder={
                        <div className="flex items-center justify-center h-full text-gray-500">
                          <div className="text-center">
                            <div className="text-4xl mb-2">🎥</div>
                            <div className="text-sm">
                              {get("messages.loadingVideo") ||
                                "Loading video..."}
                            </div>
                          </div>
                        </div>
                      }
                      errorPlaceholder={
                        <div className="flex items-center justify-center h-full text-red-500">
                          <div className="text-center">
                            <div className="text-4xl mb-2">❌</div>
                            <div className="text-sm">
                              {get("messages.videoLoadError") ||
                                "Failed to load video"}
                            </div>
                          </div>
                        </div>
                      }
                    >
                      {get("messages.videoNotSupported")}
                    </LazyVideo>
                  )}

                  {isImageMedia && hasIntroMediaUrl && (
                    <LazyImage
                      className="startPageImageContainer"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        borderRadius: "6px",
                      }}
                      src={getMediaStreamUrl(assessment.intro_media_url)}
                      alt={assessment?.title || get("messages.assessmentIntroImage")}
                      placeholder={
                        <div className="flex items-center justify-center h-full text-gray-500">
                          <div className="text-center">
                            <div className="text-4xl mb-2">🖼️</div>
                            <div className="text-sm">
                              {get("messages.loadingImage") ||
                                "Loading image..."}
                            </div>
                          </div>
                        </div>
                      }
                      errorPlaceholder={
                        <div className="flex items-center justify-center h-full text-red-500">
                          <div className="text-center">
                            <div className="text-4xl mb-2">❌</div>
                            <div className="text-sm">
                              {get("messages.imageLoadError") ||
                                "Failed to load image"}
                            </div>
                          </div>
                        </div>
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
       {/* Action Section */}
       {assessment && Object.keys(assessment).length > 0 && (
       <div
         style={{
           display: "flex",
           flexDirection: "row",
           justifyContent: "flex-start",
           alignItems: "center",
           gap: "12px",
           position: "absolute",
           left: "24px",
           bottom: "24px",
         }}
       >
              <button
                onClick={onClicked}
                disabled={attemptsExhausted}
                style={{
                  background: "#003158",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  width: attemptsExhausted ? "280px" : "200px",

                  height: "40px",
                  fontSize: "0.85rem",
                  fontFamily: "ROBOTO_M",
                  cursor: attemptsExhausted ? "not-allowed" : "pointer",
                  boxShadow: attemptsExhausted
                    ? "none"
                    : "0 4px 16px rgba(54, 133, 192, 0.3)",
                  transition: "all 0.3s ease",
                  // width: "100%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  letterSpacing: "0.025em",
                }}
                onMouseEnter={(e) => {
                  if (!attemptsExhausted) {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow =
                      "0 8px 24px rgba(54, 133, 192, 0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!attemptsExhausted) {
                    e.target.style.transform = "translateY(0)";
                    e.target.style.boxShadow =
                      "0 4px 16px rgba(54, 133, 192, 0.3)";
                  }
                }}
              >
                {attemptsExhausted
                  ? get("messages.noAttemptsLeft")
                  : get("buttons.start")}
              </button>
              {/* Error message in same row as start button */}
              {startApiError && (
                <div
                  style={{
                    color: "#dc2626",
                    fontSize: "0.875rem",
                    fontFamily: "ROBOTO_R",
                    textAlign: dir === "rtl" ? "right" : "left",
                    padding: "0 4px",
                    lineHeight: "1.25rem",
                     maxWidth: "1200px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {startApiError}
                </div>
              )}
       </div>
       )}
      </div>
    </div>
  );
}
