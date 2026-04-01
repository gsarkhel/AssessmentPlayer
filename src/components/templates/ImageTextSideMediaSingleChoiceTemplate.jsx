import React from 'react';
import '../SingleChoice.css';

const ImageTextSideMediaSingleChoiceTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, getMediaUrl, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);
  console.log(option, 'ImageTextSideMediaSingleChoiceTemplate - isCorrect:', option.is_correct, isCorrect);

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`radio-option image-text-side-media-radio-option `+      
       (selectedFlag ? "selected " : "") +
        (viewAnswerClick && isIncorrect
          ? "view-mode incorrect-answer "
          : isCorrect
          ? "view-mode correct-answer "
          : "")
      }  disabled={viewAnswerClick}
    >
      {/* Top Section - Visual/Image Area */}
      <div className="image-section">
        {/* Handle new media_url format */}
        {option.media_url && (
          option.media_type === 'video' ? (
            <video 
              src={getMediaUrl(option.media_url)} 
            />
          ) : (
            <img 
              src={getMediaUrl(option.media_url)} 
              alt="" 
            />
          )
        )}
        {/* Handle legacy image/video properties */}
        {option.image && (
          <img 
            src={option.image} 
            alt="" 
          />
        )}
        {option.video && (
          <video 
            src={option.video} 
          />
        )}
        {/* Radio Icon - Top Right Corner */}
        <div className={`radio-icon ${selectedFlag ? "selected" : "unselected"}`}>
        </div>
      </div>
      
      {/* Bottom Section - Text Label with Side Media */}
      <div className="text-section">
        {/* Side Media */}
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
        {/* Text Label */}
        <span 
          className="option-text truncate-text" 
          title={option?.label}
        >
          {option?.label}
        </span>
      </div>
    </div>
  );
};

export default ImageTextSideMediaSingleChoiceTemplate;
