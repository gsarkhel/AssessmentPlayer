import React from 'react';
import '../SingleChoice.css';

const ImageTextSingleChoiceTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, getMediaUrl, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);
  
  // Debug logging to verify ImageTextSingleChoiceTemplate is being used
  console.log('ImageTextSingleChoiceTemplate - Rendering option:', option.label, 'media_url:', option.media_url);

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`radio-option image-text-radio-option `+
             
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
      
      {/* Bottom Section - Text Label */}
      <div className="text-section">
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

export default ImageTextSingleChoiceTemplate;
