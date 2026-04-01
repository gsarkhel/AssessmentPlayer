import React from 'react';
import '../MultipleChoice.css';

const EmptyBoxTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);
  
  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`option image-text-option ${selectedFlag ? "selected" : ""} ${viewAnswerClick ? "view-mode" : ""} ${isIncorrect ? "incorrect-answer" : ""} ${isCorrect ? "correct-answer" : ""}`}
      disabled={viewAnswerClick}
    >
      {/* Top Section - Empty Box Area */}
      <div className="image-section">
        {/* Empty box placeholder */}
        <div className="empty-box-placeholder">
          <div className="flex items-center justify-center h-full text-gray-300">
            <div className="text-center">
              <div className="text-2xl mb-1">📄</div>
              <div className="text-xs">No Image</div>
            </div>
          </div>
        </div>
        
        {/* Tick Icon - Top Right Corner - Positioned absolutely within image-section */}
        <div className={`tick-icon ${selectedFlag ? "selected" : "unselected"}`}>
          {selectedFlag && (
            <i className="fas fa-check"></i>
          )}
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

export default EmptyBoxTemplate;
