import React, { useState, useEffect } from "react";
import { FaCheck } from "react-icons/fa";
import TemplateManager from "./templates/TemplateManager";
import ContainerManager from "./templates/ContainerManager";
import { shuffleOptions } from "../utils/shuffleOptions";
import { getMediaStreamUrl } from "../config/env";
import "./MultipleChoice.css";

export default function MultipleChoice({
  options,
  onAnswer,
  viewAnswerClick,
  userAnswer,
  multiple = false, // external override
  questionType = "MultipleChoice", // Add questionType prop
  hasSideImage = false, // Add hasSideImage prop
  correctAnswer = null, // Add correctAnswer prop
  shuffleAnswerOptions = false, // Add shuffleAnswerOptions prop
}) {
  // Determine if this question allows multiple selections
  const allowMultiple = multiple || options?.multiple;

  // State for selections
  const [selected, setSelected] = useState(() => {
    if (userAnswer) {
      return allowMultiple ? userAnswer : userAnswer; // userAnswer could be array or object
    }
    return allowMultiple ? [] : null;
  });

  // State for shuffled options
  const [shuffledChoices, setShuffledChoices] = useState(() => {
    if (options?.choices) {
      // Only shuffle if shuffleAnswerOptions is explicitly true, 1, or "1" (respects the flag)
      // When shuffleAnswerOptions is 0, false, undefined, "0", or "false", don't shuffle
      const isExplicitlyFalse = shuffleAnswerOptions === 0 || 
                                shuffleAnswerOptions === false ||
                                shuffleAnswerOptions === "0" ||
                                (shuffleAnswerOptions !== undefined && String(shuffleAnswerOptions).toLowerCase() === "false");
      const isExplicitlyTrue = shuffleAnswerOptions === true || 
                               shuffleAnswerOptions === 1 || 
                               shuffleAnswerOptions === "1" ||
                               (shuffleAnswerOptions !== undefined && String(shuffleAnswerOptions).toLowerCase() === "true");
      const shouldShuffle = !isExplicitlyFalse && isExplicitlyTrue;
      
      console.log('MultipleChoice shuffle check:', {
        shuffleAnswerOptions,
        isExplicitlyFalse,
        isExplicitlyTrue,
        shouldShuffle,
        choicesCount: options.choices.length
      });
      
      if (shouldShuffle) {
        return shuffleOptions(options.choices, questionType, true);
      }
    }
    // Return original options in original order when shuffle is disabled
    return options?.choices || [];
  });

  useEffect(() => {
    console.log("MultipleChoice options", options);
  }, []);

  // Shuffle options when component mounts or when options change
  useEffect(() => {
    if (options?.choices && !viewAnswerClick) {
      // Only shuffle if shuffleAnswerOptions is explicitly true, 1, or "1" (respects the flag)
      // When shuffleAnswerOptions is 0, false, undefined, "0", or "false", don't shuffle
      const isExplicitlyFalse = shuffleAnswerOptions === 0 || 
                                shuffleAnswerOptions === false ||
                                shuffleAnswerOptions === "0" ||
                                (shuffleAnswerOptions !== undefined && String(shuffleAnswerOptions).toLowerCase() === "false");
      const isExplicitlyTrue = shuffleAnswerOptions === true || 
                               shuffleAnswerOptions === 1 || 
                               shuffleAnswerOptions === "1" ||
                               (shuffleAnswerOptions !== undefined && String(shuffleAnswerOptions).toLowerCase() === "true");
      const shouldShuffle = !isExplicitlyFalse && isExplicitlyTrue;
      
      if (shouldShuffle) {
        setShuffledChoices(shuffleOptions(options.choices, questionType, true));
      } else {
        // Explicitly set to original order when shuffle is disabled
        setShuffledChoices(options.choices);
      }
    } else if (viewAnswerClick && options?.choices) {
      // In view mode, always use original order
      setShuffledChoices(options.choices);
    }
  }, [options?.choices, questionType, viewAnswerClick, shuffleAnswerOptions]);



  useEffect(() => {
    if (selected == null) return;

    // Normalize answer sent to parent
    const answerPayload = allowMultiple ? selected : selected; // same var but semantics differ
    onAnswer(answerPayload);
  }, [selected]);

  // Helper to get unique id for an option
  const getOptionId = (option) =>
    option.value != null ? String(option.value) : String(option.label);

  // Helper to get media URL
  const getMediaUrl = (mediaName) => {
    return getMediaStreamUrl(mediaName);
  };



  const toggleSelection = (option) => {
    if (viewAnswerClick) return;
    if (allowMultiple) {
      setSelected((prev) => {
        const id = getOptionId(option);
        const exists = Array.isArray(prev) && prev.some((opt) => getOptionId(opt) === id);
        if (exists) {
          return prev.filter((opt) => getOptionId(opt) !== id);
        } else {
          return [...prev, option];
        }
      });
    } else {
      setSelected(option);
    }
  };

  const isOptionSelected = (option) => {
    if (allowMultiple) {
      return (
        Array.isArray(selected) && selected.some((opt) => getOptionId(opt) === getOptionId(option))
      );
    }
    return selected && getOptionId(selected) === getOptionId(option);
  };

  // Check if an option is correct
  const isOptionCorrect = (option) => {
    // For multiple choice questions, check if the option is marked as correct
    if (questionType === "MultipleChoice" || questionType === "TrueFalse") {
      const result = option.is_correct === true;
      // Debug logging for True/False questions
      if (questionType === "TrueFalse") {
        console.log(`MultipleChoice - isOptionCorrect for "${option.label}":`, {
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
      console.log(`MultipleChoice - Option "${option.label}":`, {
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

  // Render option using template system
  const renderOption = (option, i) => {
    const selectedFlag = isOptionSelected(option);
    const isCorrect = isOptionCorrect(option);
    const isIncorrect = isUserAnswerIncorrect(option);
    const shouldShowCorrect = shouldShowCorrectAnswer(option);
    
    // Debug logging for troubleshooting
    console.log(`MultipleChoice - renderOption for "${option.label}":`, {
      option,
      selectedFlag,
      isCorrect,
      isIncorrect,
      shouldShowCorrect,
      viewAnswerClick,
      questionType,
      option_is_correct: option.is_correct
    });
    
    return (
      <TemplateManager
        key={getOptionId(option) + "_" + i}
        option={option}
        selectedFlag={selectedFlag}
        toggleSelection={toggleSelection}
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
    <ContainerManager options={options} questionType={questionType} hasSideImage={hasSideImage}>
      {shuffledChoices.map((option, i) => {
        // Ensure option.value exists
        if (!option?.value) {
          option.value = option.label;
        }
        return renderOption(option, i);
      })}
    </ContainerManager>
  );
}
