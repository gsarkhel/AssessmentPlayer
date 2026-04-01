import React from "react";

export default function TrueFalseTemplate({
  option,
  selectedFlag,
  toggleSelection,
  viewAnswerClick,
  getOptionId,
  i
}) {
  const optionId = getOptionId(option);

  return (
    <div 
      className={`true-false-option ${selectedFlag ? 'selected' : ''} ${viewAnswerClick ? 'view-mode' : ''}`}
      onClick={() => toggleSelection(option)}
    >
      <div className="true-false-radio-button">
        <input
          type="radio"
          id={optionId}
          name="true-false-options"
          checked={selectedFlag}
          disabled={viewAnswerClick}
          onChange={() => toggleSelection(option)}
        />
        <label htmlFor={optionId} className="true-false-radio-label">
          <span className="true-false-radio-custom"></span>
          <span className="true-false-option-text">{option.label}</span>
        </label>
      </div>
    </div>
  );
}
