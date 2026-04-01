import React, { useState, useEffect } from "react";

export default function FillInTheBlank({ questionText, options, onAnswer, viewAnswerClick, userAnswer, correctAnswer = null, questionType = "FillInTheBlank" }) {
  // Split the question text by blanks (___)
  const BLANK_REGEX = /_{3,}/g;
  const parts = questionText.split(BLANK_REGEX);
  const blankCount = (questionText.match(BLANK_REGEX) || []).length;

  // Determine initial values for each blank
  function getInitialValues() {
    if (!userAnswer) return Array(blankCount).fill("");
    if (Array.isArray(userAnswer)) return userAnswer;
    if (typeof userAnswer === "object" && userAnswer.values) return userAnswer.values;
    return Array(blankCount).fill("");
  }

  const [selectedValues, setSelectedValues] = useState(getInitialValues());

  useEffect(() => {
    // Call onAnswer with all selected options (as array of option objects or values)
    if (selectedValues.every(val => val !== "")) {
      // Map selected values to option objects if possible
      const answerObjs = selectedValues.map(val => {
        return options?.choices?.find(opt => String(opt.value) === String(val) || String(opt.label) === String(val)) || val;
      });
      onAnswer(answerObjs);
    }
  }, [selectedValues]);

  // Handler for dropdown change
  const handleChange = (idx, value) => {
    setSelectedValues(prev => {
      const updated = [...prev];
      updated[idx] = value;
      return updated;
    });
  };

  // Check if user's answer is incorrect
  const isUserAnswerIncorrect = () => {
    if (!viewAnswerClick || !userAnswer || !correctAnswer) return false;
    
    try {
      if (Array.isArray(userAnswer)) {
        return JSON.stringify(userAnswer) !== JSON.stringify(correctAnswer);
      }
      return String(userAnswer) !== String(correctAnswer);
    } catch (e) {
      return false;
    }
  };

  // Replace dropdown with option list per blank
  return (
    <div style={{ margin: "20px 0" }}>
      <div style={{ fontWeight: "bold", marginBottom: 8 }}>Fill in the blanks:</div>
      <div style={{ lineHeight: 2 }}>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < blankCount && (
              <span style={{ display: "inline-block", margin: "0 8px" }}>
                {options?.choices?.map((option, j) => {
                  const isMultiple = options?.multiple;
                  const checked = isMultiple
                    ? Array.isArray(selectedValues[i]) && selectedValues[i].includes(option.value || option.label)
                    : selectedValues[i] === (option.value || option.label);
                  return (
                    <label key={option.value || option.label || j} style={{ marginRight: 12 }}>
                      <input
                        type={isMultiple ? "checkbox" : "radio"}
                        name={`blank-${i}`}
                        value={option.value || option.label}
                        disabled={!!viewAnswerClick}
                        checked={checked}
                        style={{
                          ...(isUserAnswerIncorrect() && checked && { 
                            accentColor: "#dc3545",
                            outline: "2px solid #dc3545",
                            outlineOffset: "2px"
                          })
                        }}
                        onChange={(e) => {
                          const value = option.value || option.label;
                          if (isMultiple) {
                            setSelectedValues((prev) => {
                              const updated = [...prev];
                              const arr = Array.isArray(updated[i]) ? [...updated[i]] : [];
                              if (e.target.checked) {
                                arr.push(value);
                              } else {
                                const idx = arr.indexOf(value);
                                if (idx > -1) arr.splice(idx, 1);
                              }
                              updated[i] = arr;
                              return updated;
                            });
                          } else {
                            handleChange(i, value);
                          }
                        }}
                      />
                      <span style={{ marginLeft: 4 }}>{option.label}</span>
                    </label>
                  );
                })}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
} 