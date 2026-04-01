import React from 'react';
import '../SingleChoice.css';

const TextOnlySingleChoiceTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);

  const finalClassName = 
    `radio-option text-only-radio-option ` +
    (selectedFlag ? "selected " : "") +
    (viewAnswerClick && isIncorrect
      ? "view-mode incorrect-answer "
      : isCorrect
      ? "view-mode correct-answer "
      : "");

  // Debug logging to show the final className
  console.log(`TextOnlySingleChoiceTemplate - "${option.label}":`, {
    isCorrect,
    isIncorrect,
    viewAnswerClick,
    selectedFlag,
    finalClassName: finalClassName.trim()
  });

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={finalClassName}
      disabled={viewAnswerClick}
    >
      <div className="radio-button-container">
        <div className="radio-icon-container">
          <div className={`radio-icon ${selectedFlag ? "selected" : "unselected"}`}>
          </div>
        </div>
        <span className="radio-text">{option?.label}</span>
      </div>
    </div>
  );
};

export default TextOnlySingleChoiceTemplate;
