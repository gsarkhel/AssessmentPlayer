import React from 'react';

/**
 * Component for question navigation (Next button)
 * @param {Object} props
 * @param {Function} props.get - Content translation function
 * @param {boolean} props.enabledSubmit - Whether submit button is enabled
 * @param {boolean} props.viewAnswer - Whether in view answer mode
 * @param {Function} props.onNext - Next button click handler
 */
const QuestionNavigation = ({ get, enabledSubmit, viewAnswer, onNext }) => {
  return (
    // <div className="w-full flex justify-center mt-6" style={{marginTop: '10px'}}>
    //   <button
    //     className="next flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-3 min-w-[120px] transition disabled:bg-gray-400 disabled:cursor-not-allowed"
    //     disabled={!enabledSubmit || viewAnswer}
    //     onClick={onNext}
    //   >
    //     <span className="mr-2">{get('buttons.next')}</span>
    //   </button>
    // </div>
      <div
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        // padding: "12px",
        // gap: "8px",
        width: "200px",
        height: "40px",
        position: "absolute",
        bottom: "24px",
        left: "24px",
        // top: "756px",
        // transform: "translateX(-50%)",
        // background: "#003158",
        // border: "1px solid #2C2C2C",
        // borderRadius: "8px",
        // boxSizing: "border-box",
        // flex: "none",
        // order: 1,
        // flexGrow: 0,
      }}
    >
      <button
        onClick={onNext}
        disabled={!enabledSubmit || viewAnswer}

        style={{
          background: "#003158",
          color: "white",
          border: "none",
          borderRadius: "6px",
          // padding: "0.7rem 1.2rem",
          height: "40px",
          fontSize: "0.85rem",
          fontFamily: "ROBOTO_M",
          fontWeight: "600",
         

          // cursor: attemptsExhausted ? "not-allowed" : "pointer",
          // boxShadow: attemptsExhausted
          //   ? "none"
          //   : "0 4px 16px rgba(54, 133, 192, 0.3)",
          transition: "all 0.3s ease",
          width: "100%",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          // gap: "0.375rem",
          letterSpacing: "0.025em",
        }}
        // onMouseEnter={(e) => {
        //   if (!attemptsExhausted) {
        //     e.target.style.transform = "translateY(-2px)";
        //     e.target.style.boxShadow =
        //       "0 8px 24px rgba(54, 133, 192, 0.4)";
        //   }
        // }}
        // onMouseLeave={(e) => {
        //   if (!attemptsExhausted) {
        //     e.target.style.transform = "translateY(0)";
        //     e.target.style.boxShadow =
        //       "0 4px 16px rgba(54, 133, 192, 0.3)";
        //   }
        // }}
      >
        {/* <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg> */}
        {get("buttons.next")}
      </button>
    </div>
  );
};

export default QuestionNavigation;


















