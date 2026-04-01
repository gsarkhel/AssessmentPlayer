import React, { useState, useEffect } from "react";
import SingleChoiceTemplateManager from "./templates/SingleChoiceTemplateManager";
import SingleChoiceContainerManager from "./templates/SingleChoiceContainerManager";
import { shuffleOptions } from "../utils/shuffleOptions";
import { getMediaStreamUrl } from "../config/env";

import "./SingleChoice.css";

export default function SingleChoice({ 
  options, 
  onAnswer, 
  viewAnswerClick, 
  userAnswer,
  questionTitle = "Check Your Understanding",
  questionText,
  instructionText = "Click Submit to verify your answer.",
  noteText = "Note: It may be necessary to scroll down to view all options before clicking Submit.",
  hasSideImage = false,
  onSubmit,
  submitButtonText = "Submit",
  showSubmitButton = true,
  correctAnswer = null,
  questionType = "SingleChoice",
  shuffleAnswerOptions = false, // Add shuffleAnswerOptions prop
}) {
  // Initialize from stored answer when available
  const [selectedOption, setSelectedOption] = useState(userAnswer ?? null);

  // Helper to attach a stable, unique id to each choice based on its original index
  const withChoiceIds = (choices = []) =>
    choices.map((opt, idx) => {
      // Preserve existing id if already present to keep stability across renders
      if (opt && Object.prototype.hasOwnProperty.call(opt, "__choiceId")) {
        return opt;
      }
      return {
        ...opt,
        __choiceId: idx,
      };
    });

  // State for shuffled options
  const [shuffledChoices, setShuffledChoices] = useState(() => {
    if (options?.choices) {
      const choicesWithIds = withChoiceIds(options.choices);
      // Only shuffle if shuffleAnswerOptions is explicitly true or 1 (respects the flag)
      // When shuffleAnswerOptions is 0, false, or undefined, don't shuffle
      if (shuffleAnswerOptions === true || shuffleAnswerOptions === 1) {
        return shuffleOptions(choicesWithIds, questionType, shuffleAnswerOptions);
      }
      // Return original options with ids in original order when shuffle is disabled
      return choicesWithIds;
    }
    // Return empty array when no options
    return [];
  });

  // Keep local state in sync when toggling into view mode or when userAnswer changes
  useEffect(() => {
    if (viewAnswerClick) {
      setSelectedOption(userAnswer ?? null);
    }
  }, [viewAnswerClick, userAnswer]);

  // Shuffle options when component mounts or when options change
  useEffect(() => {
    if (options?.choices && !viewAnswerClick) {
      const choicesWithIds = withChoiceIds(options.choices);
      // Only shuffle if shuffleAnswerOptions is explicitly true or 1 (respects the flag)
      // When shuffleAnswerOptions is 0, false, or undefined, don't shuffle
      if (shuffleAnswerOptions === true || shuffleAnswerOptions === 1) {
        setShuffledChoices(shuffleOptions(choicesWithIds, questionType, shuffleAnswerOptions));
      } else {
        // Explicitly set to original order when shuffle is disabled
        setShuffledChoices(choicesWithIds);
      }
    } else if (viewAnswerClick && options?.choices) {
      // In view mode, always use original order
      setShuffledChoices(withChoiceIds(options.choices));
    }
  }, [options?.choices, questionType, viewAnswerClick, shuffleAnswerOptions]);

  // Only call onAnswer when selectedOption changes and it's different from userAnswer
  useEffect(() => {
    if (selectedOption !== null && selectedOption !== userAnswer) {
      onAnswer(selectedOption);
    }
  }, [selectedOption, onAnswer, userAnswer]);

  const handleOptionSelect = (option) => {
    if (viewAnswerClick) return; // Disable interaction in view mode
    setSelectedOption(option);
  };

  const handleSubmit = () => {
    if (selectedOption && onSubmit) {
      onSubmit(selectedOption);
    }
  };

  // Helper to get unique id for an option
  const getOptionId = (option) => {
    if (!option) return null;
    // Prefer internal stable id so identical labels/values don't collide
    if (Object.prototype.hasOwnProperty.call(option, "__choiceId")) {
      return `choice_${option.__choiceId}`;
    }
    return option.value != null ? String(option.value) : String(option.label);
  };

  const isOptionSelected = (option) => {
    if (!selectedOption || !option) return false;
    return getOptionId(selectedOption) === getOptionId(option);
  };

  // Check if an option is correct
  const isOptionCorrect = (option) => {
    // For single choice questions, check if the option is marked as correct
    if (questionType === "SingleChoice" || questionType === "TrueFalse") {
      const result = option.is_correct === true;
      // Debug logging for True/False questions
      if (questionType === "TrueFalse") {
        console.log(`SingleChoice - isOptionCorrect for "${option.label}":`, {
          option_is_correct: option.is_correct,
          result,
          correctAnswer,
          viewAnswerClick
        });
      }
      return result;
    }
    
    // For other question types, compare with correctAnswer
    if (!correctAnswer || !viewAnswerClick) return false;
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.some(ans => 
        String(ans) === String(option.value || option.label)
      );
    }
    
    return String(correctAnswer) === String(option.value || option.label);
  };

  // Check if user's selected answer is incorrect
  const isUserAnswerIncorrect = (option) => {
    if (!viewAnswerClick || !userAnswer) return false;
    
    const isSelected = isOptionSelected(option);
    const isCorrect = isOptionCorrect(option);
    
    // Show red outline if user selected this option but it's incorrect
    return isSelected && !isCorrect;
  };

  // Check if option should show correct answer styling (always show correct answers in view mode)
  const shouldShowCorrectAnswer = (option) => {
    if (!viewAnswerClick) return false;
    
    const isCorrect = isOptionCorrect(option);
    
    // Debug logging for True/False questions
    if (questionType === "TrueFalse") {
      console.log(`SingleChoice - Option "${option.label}":`, {
        option,
        isCorrect,
        option_is_correct: option.is_correct,
        correctAnswer,
        viewAnswerClick
      });
    }
    
    // Always show correct answers with green border in view answer mode
    // This ensures that even unselected correct answers get green borders
    return isCorrect;
  };

  // Helper to get media URL
  const getMediaUrl = (mediaName) => {
    return getMediaStreamUrl(mediaName);
  };

  // Check if this is a True/False question
  const isTrueFalseQuestion = () => {
    if (!shuffledChoices || shuffledChoices.length !== 2) return false;
    const labels = shuffledChoices.map(choice => choice.label?.toLowerCase().trim());
    return labels.includes('true') && labels.includes('false');
  };

  // Render option using template system
  const renderOption = (option, i) => {
    const selectedFlag = isOptionSelected(option);
    const optionIsCorrect = isOptionCorrect(option);
    const isIncorrect = isUserAnswerIncorrect(option);
    const shouldShowCorrect = shouldShowCorrectAnswer(option);
    
    // Debug logging for troubleshooting
    console.log(`SingleChoice - renderOption for "${option.label}":`, {
      option,
      selectedFlag,
      optionIsCorrect,
      isIncorrect,
      shouldShowCorrect,
      viewAnswerClick,
      questionType,
      option_is_correct: option.is_correct
    });
    
    return (
      <SingleChoiceTemplateManager
        key={getOptionId(option) + "_" + i}
        option={option}
        selectedFlag={selectedFlag}
        toggleSelection={handleOptionSelect}
        viewAnswerClick={viewAnswerClick}
        getOptionId={getOptionId}
        getMediaUrl={getMediaUrl}
        i={i}
        isCorrect={shouldShowCorrect}
        isIncorrect={isIncorrect}
        allOptions={shuffledChoices}
      />
    );
  };

  return (
    <div className="single-choice-container">
      {/* Question Header */}
     

      {/* Options */}
      <div className={`options-container ${isTrueFalseQuestion() ? 'true-false-list-container' : ''}`}>
        <SingleChoiceContainerManager options={options} questionType="SingleChoice" hasSideImage={hasSideImage}>
          {shuffledChoices.map((option, i) => {
            // Ensure option.value exists
            if (!option?.value) {
              option.value = option.label;
            }
            return renderOption(option, i);
          })}
        </SingleChoiceContainerManager>
      </div>

      {/* Submit Button */}
      {/* {showSubmitButton && !viewAnswerClick && (
        <div className="submit-section">
          <button
            className={`submit-button ${selectedOption ? 'enabled' : 'disabled'}`}
            onClick={handleSubmit}
            disabled={!selectedOption}
          >
            {submitButtonText}
          </button>
        </div>
      )} */}
    </div>
  );
}