import React, { useRef, useState } from "react";
import Logo from "../assets/wabtec_logo_white.png";
import useContent from "../hooks/useContent";

/**
 * Header - Styled according to Frame 1.
 *
 * - Fixed size: width 1829px, height 94px, position absolute, top: 0, left: 0
 * - Flex row, center-aligned, padded (12px 40px), gap 10px
 * - Background: #D70010, box-shadow
 */
export default function Header(props) {
  const {
    title,
    subtitle,
    started,
    selectedLang = "en",
    timeLeft,
    isGraded = true,
    hideTitle = false,
    hideTimer = false,
  } = props;
  const { get } = useContent(selectedLang);
  const titleRef = useRef(null);
  const [isTruncated] = useState(false); // no resize checking

  const formatTime = (secs) => {
    const safeSecs = Number.isFinite(secs) ? secs : 0;
    const min = Math.floor(safeSecs / 60);
    const sec = String(safeSecs % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };

  const showTimer = Boolean(started && isGraded && typeof timeLeft === "number" && !hideTimer);
  const isRTL = selectedLang === 'ar';

  // Inline styles matching Frame 1/auto-layout prompt
  const headerStyle = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 40px",
    gap: "10px",
    position: "absolute",
    width: "1829px",
    height: "94px",
    left: "0px",
    top: "0px",
    background: "#D70010",
    boxShadow: "0px 2px 4px 2px rgba(0, 0, 0, 0.1)",
    zIndex: 10,
    boxSizing: "border-box",
    direction: isRTL ? 'rtl' : 'ltr',
  };

  const logoContainerStyle = {
    display: "flex",
    alignItems: "center",
    marginRight: isRTL ? "0px" : "22px",
    marginLeft: isRTL ? "22px" : "0px",
    height: "100%",
    flexShrink: 0,
  };
  const infoStyle = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
    maxWidth: showTimer ? (isRTL ? "calc(1829px - 40px - 64px - 22px - 298px - 40px - 10px)" : "calc(1829px - 40px - 64px - 22px - 298px - 40px - 10px)") : (isRTL ? "calc(1829px - 40px - 64px - 22px - 40px)" : "calc(1829px - 40px - 64px - 22px - 40px)"), // Account for logo, timer (if shown), padding, gaps, and RTL spacing
    color: "#fff",
    fontWeight: 700,
    fontSize: "24px",
    lineHeight: "30px",
    overflow: "hidden",
  };
  const assessmentTitleStyle = {
    fontWeight: 700,
    color: "#fff",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "100%",
    fontSize: "28px",
    lineHeight: "32px",
    letterSpacing: "0.5px",
    cursor: "default",
  };
  const assessmentSubtitleStyle = {
    fontWeight: 500,
    color: "#fff",
    opacity: 0.8,
    fontSize: "18px",
    letterSpacing: "0.2px",
    marginTop: "3px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "100%",
  };
  const timerWrapperStyle = {
    display: "flex",
    flexDirection: "row",
    justifyContent: isRTL ? "flex-start" : "flex-end",
    left: isRTL ? "24px" : "auto",
    right: isRTL ? "auto" : "24px",
    alignItems: "center",
    padding: "6px 16px",
    width: "298px",
    maxWidth: "298px",
    minWidth: "200px",
    height: "50px",
    flex: "none",
    flexShrink: 0,
    flexGrow: 0,
    background: "transparent",
    marginLeft: isRTL ? "0px" : "auto",
    marginRight: isRTL ? "0px" : "0px",
    overflow: "hidden",
    boxSizing: "border-box",
  };
  const timerTextStyle = {
    display: "flex",
    alignItems: "center",
    color: "#fff",
    fontWeight: 500,
    fontSize: "25px",
    whiteSpace: "nowrap",
    textAlign: isRTL ? 'right' : 'left',
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "100%",
  };
  const counterLabelStyle = {
    fontWeight: 500,
    fontSize: "14px",
    color: "#fff",
  };
  const counterValueStyle = {
    fontWeight: 700,
    fontSize: "20px",
    color: "#fff",
  };

  return (
    <div style={headerStyle} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="logo_container" style={logoContainerStyle}>
        <img src={Logo} alt="Wabtec Corporation" style={{ height: "64px", width: "auto", maxHeight: "64px" }} />
      </div>
      <div className="assessment_info" style={infoStyle}>
        {!hideTitle && (
          <>
            {title && (
              <div
                className="assessment_title"
                ref={titleRef}
                title={title}
                style={assessmentTitleStyle}
              >
                {title}
              </div>
            )}
            {subtitle && (
              <div 
                className="assessment_subtitle" 
                style={assessmentSubtitleStyle}
                title={subtitle}
              >
                {subtitle}
              </div>
            )}
            {!title && !subtitle && (
              <div className="assessment_title" style={assessmentTitleStyle}>Assessment</div>
            )}
          </>
        )}
      </div>
      {showTimer && (
        <div
          className="page_counter_warpper"
          aria-label={get("labels.timeRemaining")}
          style={timerWrapperStyle}
        >
          <span className="timer-text" style={timerTextStyle}>
            {get("labels.timeRemaining")} {formatTime(timeLeft)}
          </span>
        </div>
      )}
    </div>
  );
}
