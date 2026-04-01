import React from 'react';
import '../SingleChoice.css';

const SideMediaSingleChoiceTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, getMediaUrl, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);
console.log(option, 'SideMediaSingleChoiceTemplate - isCorrect:', option.is_correct, isCorrect);
  return (

    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={
        `radio-option side-media-radio-option ` +
        (selectedFlag ? "selected " : "") +
        (viewAnswerClick && isIncorrect
          ? "view-mode incorrect-answer "
          : isCorrect
          ? "view-mode correct-answer "
          : "")
      }
      disabled={viewAnswerClick}
    >
      <div className="option-content">
        <div className="side-media">
          {/* Handle new side_media_url format */}
          {option.side_media_url && (
            option.side_media_type === 'video' ? (
              <video 
                src={getMediaUrl(option.side_media_url)} 
              />
            ) : (
              <img 
                src={getMediaUrl(option.side_media_url)} 
                alt="" 
              />
            )
          )}
          {/* Handle legacy side media properties */}
          {option.sideImage && (
            <img 
              src={option.sideImage} 
              alt="" 
            />
          )}
          {option.sideVideo && (
            <video 
              src={option.sideVideo} 
            />
          )}
        </div>
        <span className="option-text">{option?.label}</span>
        <div className="radio-icon-container">
          <div className={`radio-icon ${selectedFlag ? "selected" : "unselected"}`}>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SideMediaSingleChoiceTemplate;
