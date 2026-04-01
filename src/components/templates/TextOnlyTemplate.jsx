import React from 'react';
import '../MultipleChoice.css';

const TextOnlyTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`option text-only-option ${selectedFlag ? "selected" : ""} ${viewAnswerClick ? "view-mode" : ""} ${isIncorrect ? "incorrect-answer" : ""} ${isCorrect ? "correct-answer" : ""}`}
      disabled={viewAnswerClick}
    >
      <div className="option-content">
        <div className={`tick-icon ${selectedFlag ? "selected" : "unselected"}`}>
          <i className={`fas fa-check ${selectedFlag ? "selected" : "unselected"}`}></i>
        </div>
        <span className="option-text">{option?.label}</span>
      </div>
    </div>
  );
};

export default TextOnlyTemplate;
