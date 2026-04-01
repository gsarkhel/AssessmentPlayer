import React from "react";
import { FaInfo, FaChevronLeft } from "react-icons/fa";
import MultipleChoice from "./MultipleChoice";
import SingleChoice from "./SingleChoice";
import MatchingTemp from "./MatchingTemp";
import Sequencing from "./Sequencing";
import SatisfactionScale from "./SatisfactionScale";
import FillInTheBlank from "./FillInTheBlank";
import useContent from "../hooks/useContent";
import { getMediaStreamUrl } from "../config/env";

const ViewResponses = ({ 
  allData, 
  responses, 
  setViewAnswer, 
  selectedLang,
  isGraded = true
}) => {
  const { get } = useContent(selectedLang);
  const subquestionNote = {
    TrueFalse: "(True or False)",
    MultipleChoice: "(Select all that apply)",
    SingleChoice: "(Select one that apply)",
    Ranking: "(Rearrange to achieve perfect order)",
    Matching: "(Choose an item and assign)",
    LikertScale: "(Give feedback on this)",
    "FillInTheBlank": "Select one that apply"
  };

  const stripHtml = (html) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const getMainPreviewUrl = (mediaName) => {
    return getMediaStreamUrl(mediaName);
  };

  // Helper function to check if media_url exists and is not empty
  const hasMedia = (mediaUrl) => {
    return (
      typeof mediaUrl === "string" &&
      mediaUrl.trim().length > 0 &&
      !["null", "undefined"].includes(mediaUrl.trim().toLowerCase())
    );
  };

  const renderOptions = (index) => {
    switch (allData?.questions?.[index]?.type) {
      case "MultipleChoice":
        return (
          <MultipleChoice
            key={index}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            viewAnswerClick={true}
            multiple={allData?.questions?.[index]?.options?.multiple}
            userAnswer={responses?.[index]}
            hasSideImage={hasMedia(allData?.questions?.[index]?.media_url)}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      case "SingleChoice":
        return (
          <SingleChoice
            key={index}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            questionTitle="Check Your Understanding"
            questionText={allData?.questions?.[index]?.questionText || allData?.questions?.[index]?.title}
            instructionText="(True or False)"
            noteText="Select the correct answer and click Submit."
            hasSideImage={allData?.questions?.[index]?.options?.choices?.some(
              (choice) => hasMedia(choice.side_media_url)
            )}
            showSubmitButton={false}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      case "TrueFalse":
        return (
          <MultipleChoice
            key={index}
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            questionType="TrueFalse"
            hasSideImage={hasMedia(allData?.questions?.[index]?.media_url)}
            correctAnswer={allData?.questions?.[index]?.answer}
          />
        );
      case "Ranking":
        return (
          <Sequencing
            key={index}
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            language={selectedLang}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      case "Matching":
        return (
          <MatchingTemp
            key={index}
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            options={allData?.questions?.[index]?.options}
            column={allData?.questions?.[index]?.column}
            onAnswer={() => {}} // No-op for view mode
            selectedLang={selectedLang}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      case "LikertScale":
        return (
          <SatisfactionScale
            key={index}
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      case "FillInTheBlank":
        return (
          <MultipleChoice
            key={index}
            options={allData?.questions?.[index]?.options}
            onAnswer={() => {}} // No-op for view mode
            viewAnswerClick={true}
            userAnswer={responses?.[index]}
            hasSideImage={hasMedia(allData?.questions?.[index]?.media_url)}
            correctAnswer={allData?.questions?.[index]?.answer}
            questionType={allData?.questions?.[index]?.type}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ overflowY: "auto", height: "78%", paddingBottom: "80px" }}>
      {/* Back Button - Bottom Right */}
      <div style={{ 
        position: "fixed", 
        bottom: "18px", 
        right: "24px", 
        zIndex: 1000 
      }}>
        <button
          onClick={() => setViewAnswer(false)}
          style={{
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "500",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)"
          }}
        >
          <FaChevronLeft size={12} />
          {get('navigation.backToResults')}
        </button>
      </div>
             {allData?.questions?.map((item, index) => (
         <div key={index} className="player_wrapper" style={{ marginBottom: "24px" }}>
           {/* Question Text - Full Width */}
           <div style={{ marginBottom: "20px", width: "100%" }}>
             <div className="questioonTitle">
               <span className="questionMain">
                 {typeof item.title === 'string'
                   ? stripHtml(item.title)
                   : item.title}
               </span>
               <span className="titleNote">
                 {subquestionNote[item.type]}
               </span>
             </div>
           </div>

           {/* Options and Media - Side by Side */}
           <div style={{ 
             display: "flex", 
             height: "calc(100% - 100px)", 
             gap: window.innerWidth <= 768 ? "16px" : "24px", 
             alignItems: "flex-start",
             flexDirection: window.innerWidth <= 768 ? "column" : "row"
           }}>
            {/* Left Panel - Options */}
            <div style={{ 
              flex: window.innerWidth <= 768 ? "1" : (hasMedia(item.media_url) ? "0 0 65%" : "1"), 
              display: "flex", 
              flexDirection: "column", 
              maxWidth: window.innerWidth <= 768 ? "100%" : (hasMedia(item.media_url) ? "65%" : "100%"),
               overflow: "hidden",
               width: window.innerWidth <= 768 ? "100%" : "auto"
             }}>


               {/* Question Options */}
               <div style={{ marginBottom: "16px" }}>
                 {/* <div style={{ 
                   fontWeight: "600", 
                   color: "#495057",
                   marginBottom: "12px",
                   fontSize: "14px"
                 }}>
                   {get('messages.availableOptions')}
                 </div> */}
                 {renderOptions(index)}
               </div>
             </div>
             
            {/* Right Panel - Media */}
            {hasMedia(item.media_url) && (
               <div style={{ 
                 flex: window.innerWidth <= 768 ? "1" : "0 0 30%", 
                 display: "flex", 
                 alignItems: "flex-start", 
                 justifyContent: "center", 
                 maxWidth: window.innerWidth <= 768 ? "100%" : "35%",
                 width: window.innerWidth <= 768 ? "100%" : "auto"
               }}>
                 <div className="media-container" style={{ 
                   width: "100%", 
                   height: window.innerWidth <= 768 ? "300px" : "350px",
                   display: "flex", 
                   alignItems: "center", 
                   justifyContent: "center",
                   position: "relative"
                 }}>
                   {item.media_type === 'image' && (
                     <img
                       src={getMainPreviewUrl(item.media_url)}
                       alt={item.title}
                       style={{ 
                         width: '100%', 
                         height: '100%', 
                         objectFit: 'cover',
                        //  borderRadius: '12px' 
                       }}
                     />
                   )}
                   {item.media_type === 'video' && (
                     <div style={{ position: "relative", width: "100%", height: "100%" }}>
                       <video
                         src={getMainPreviewUrl(item.media_url)}
                         style={{ 
                           width: '100%', 
                           height: '100%', 
                           objectFit: 'cover',
                          //  borderRadius: '12px' 
                         }}
                       >
                         {get('messages.videoNotSupported')}
                       </video>
                       <div style={{
                         position: "absolute",
                         top: "50%",
                         left: "50%",
                         transform: "translate(-50%, -50%)",
                         width: "80px",
                         height: "80px",
                         backgroundColor: "rgba(0,0,0,0.6)",
                        //  borderRadius: "50%",
                         display: "flex",
                         alignItems: "center",
                         justifyContent: "center",
                         cursor: "pointer"
                       }}>
                         <div style={{
                           width: "0",
                           height: "0",
                           borderLeft: "20px solid white",
                           borderTop: "12px solid transparent",
                           borderBottom: "12px solid transparent",
                           marginLeft: "4px"
                         }}></div>
                       </div>
                     </div>
                   )}
                 </div>
               </div>
             )}
           </div>

           {/* Question Divider */}
           {index < allData.questions.length - 1 && (
             <div style={{ 
               borderBottom: "2px solid #e9ecef", 
               margin: "24px 0",
               opacity: 0.5
             }}></div>
           )}
         </div>
       ))}
    </div>
  );
};

export default ViewResponses;