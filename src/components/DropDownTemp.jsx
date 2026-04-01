import React, { useState, useEffect } from "react";
import CustomDropdown from "./CustomDropdown";
import "./CustomDropdown.css";

export default function DropDownTemp({ options, onAnswer, viewAnswerClick, userAnswer, correctAnswer = null, questionType = "Dropdown" }) {
  const [selectedValue, setSelectedValue] = useState(() => {
    if (userAnswer) {
      return String(userAnswer.value ?? userAnswer.label ?? userAnswer);
    }
    return "";
  });

  // Keep local state in sync when switching to view mode
  useEffect(() => {
    if (viewAnswerClick && userAnswer) {
      setSelectedValue(String(userAnswer.value ?? userAnswer.label ?? userAnswer));
    }
  }, [viewAnswerClick, userAnswer]);

  useEffect(() => {
    if (selectedValue !== "") {
      const selectedOption = options?.choices?.find(
        (opt) => String(opt.value) === selectedValue || String(opt.label) === selectedValue
      );
      if (selectedOption) onAnswer(selectedOption);
    }
  }, [selectedValue]);

  // Check if user's answer is incorrect
  const isUserAnswerIncorrect = () => {
    if (!viewAnswerClick || !userAnswer || !correctAnswer) return false;
    
    try {
      const userAnswerValue = String(userAnswer.value ?? userAnswer.label ?? userAnswer);
      const correctAnswerValue = String(correctAnswer);
      return userAnswerValue !== correctAnswerValue;
    } catch (e) {
      return false;
    }
  };

  // Convert options to dropdown format
  const dropdownOptions = options?.choices?.map((option, i) => {
    const optValue = option.value != null ? String(option.value) : String(option.label);
    return {
      value: optValue,
      label: option.label
    };
  }) || [];

  return (
    <div style={{ margin: "20px 0" }}>
      <label htmlFor="dropdown-temp-select" style={{ fontWeight: "bold", marginRight: 8 }}>
        Select an option:
      </label>
      <CustomDropdown
        id="dropdown-temp-select"
        value={selectedValue}
        onChange={setSelectedValue}
        options={dropdownOptions}
        placeholder="-- Select an option --"
        disabled={viewAnswerClick}
        isIncorrect={isUserAnswerIncorrect()}
        style={{ 
          padding: "8px 12px", 
          borderRadius: 6, 
          minWidth: 180, 
          cursor: viewAnswerClick ? "default" : "pointer"
        }}
      />
    </div>
  );
}
