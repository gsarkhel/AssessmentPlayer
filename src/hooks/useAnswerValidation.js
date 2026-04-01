import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for validating answers and enabling/disabling submit button
 * Handles validation logic for different question types
 * 
 * @param {number} page - Current page/question index
 * @param {Object} allData - Full assessment data
 * @param {Object} suspendData - Suspend data with responses
 * @param {Object} rankingOrderChanged - Tracking for ranking question changes
 * @param {boolean} startClick - Whether assessment has started
 * @param {boolean} nextClick - Whether language has been selected
 * @returns {Object} Validation state and functions
 */
export const useAnswerValidation = (
  page,
  allData,
  suspendData,
  rankingOrderChanged,
  startClick,
  nextClick
) => {
  const [enabledSubmit, setEnabledSubmit] = useState(false);

  /**
   * Validates answer for Matching question type
   * @param {Object} answer - User's answer
   * @param {Object} question - Question object
   * @returns {boolean} Whether answer is valid
   */
  const validateMatchingAnswer = useCallback((answer, question) => {
    if (!answer || typeof answer !== 'object') {
      return false;
    }

    // Get expected number of dropdowns
    let expectedCount = 0;
    if (question?.answer) {
      if (typeof question.answer === 'object' && !Array.isArray(question.answer)) {
        expectedCount = Object.keys(question.answer).length;
      } else if (Array.isArray(question.answer)) {
        expectedCount = question.answer.length;
      }
    }

    // Fallback: count from options.choices
    if (expectedCount === 0 && question?.options?.choices) {
      const columnTypes = question.options?.columnTypes || question.options?.column_types || {};
      const textColumns = Object.entries(columnTypes)
        .filter(([_, type]) => String(type).toLowerCase() === 'text')
        .map(([col]) => col);
      const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
      
      const imageChoices = question.options.choices.filter(choice => 
        (choice.media_url || choice.image || choice.video)
      );
      
      if (imageChoices.length > 0) {
        expectedCount = imageChoices.length;
      } else if (primaryTextColumn) {
        const textPrompts = question.options.choices.filter(choice =>
          primaryTextColumn && choice.column === primaryTextColumn && 
          typeof choice.label === 'string' && choice.label.trim().length > 0
        );
        expectedCount = textPrompts.length;
      }
    }

    // Check if answer has the new format with selections and isValid
    if ('selections' in answer && 'isValid' in answer) {
      if (answer.selections) {
        const isValid = answer.isValid === true;
        if (isValid && Object.keys(answer.selections).length === 0) {
          return false;
        }
        return isValid;
      }
      return false;
    } else if ('selections' in answer) {
      const selections = answer.selections || {};
      const selectionsValues = Object.values(selections);
      const filledValues = selectionsValues.filter(value => 
        value !== '' && value !== null && value !== undefined && 
        value !== 'null' && value !== 'undefined'
      );
      const totalSelections = selectionsValues.length;
      const filledCount = filledValues.length;
      const allValuesFilled = totalSelections > 0 && filledCount === totalSelections;
      const countMatches = expectedCount > 0 ? filledCount === expectedCount : true;
      return allValuesFilled && countMatches;
    } else {
      // Old format: direct selections object
      const answerKeys = Object.keys(answer);
      const answerValues = Object.values(answer);
      const filledValues = answerValues.filter(value => 
        value !== '' && value !== null && value !== undefined && 
        value !== 'null' && value !== 'undefined'
      );
      const allValuesFilled = answerKeys.length > 0 && filledValues.length === answerKeys.length;
      const countMatches = expectedCount > 0 ? filledValues.length === expectedCount : true;
      return allValuesFilled && countMatches;
    }
  }, []);

  /**
   * Validates answer based on question type
   * @param {*} answer - User's answer
   * @param {Object} question - Question object
   * @returns {boolean} Whether answer is valid
   */
  const validateAnswer = useCallback((answer, question) => {
    if (!question) return false;

    switch (question.type) {
      case "Ranking":
        if (answer && typeof answer === 'object' && Object.keys(answer).length > 0) {
          return answer.orderChanged === true || rankingOrderChanged[page] || false;
        }
        return false;

      case "Matching":
        return validateMatchingAnswer(answer, question);

      case "MultipleChoice":
        if (Array.isArray(answer)) {
          return answer.length > 0;
        } else if (answer !== null && answer !== undefined) {
          return answer !== '' && 
                 !(typeof answer === 'object' && Object.keys(answer).length === 0);
        }
        return false;

      case "SingleChoice":
      case "TrueFalse":
        return answer !== null && 
               answer !== undefined && 
               answer !== '' &&
               !(typeof answer === 'object' && Object.keys(answer).length === 0);

      default:
        return true;
    }
  }, [page, rankingOrderChanged, validateMatchingAnswer]);

  /**
   * Handles answer submission and validation
   * @param {*} answer - User's answer
   */
  const handleAnswer = useCallback((answer) => {
    const currentQuestion = allData?.questions?.[page];
    
    if (answer !== undefined && answer !== null) {
      const isValid = validateAnswer(answer, currentQuestion);
      setEnabledSubmit(isValid);
    } else {
      // If answer is null/undefined, disable button for certain question types
      if (currentQuestion?.type === "Matching" || 
          currentQuestion?.type === "SingleChoice" || 
          currentQuestion?.type === "TrueFalse" ||
          currentQuestion?.type === "MultipleChoice") {
        setEnabledSubmit(false);
      }
    }
  }, [page, allData?.questions, validateAnswer]);

  // Reset enabledSubmit when page changes
  useEffect(() => {
    if (!startClick || !nextClick) return;
    
    const currentQuestion = allData?.questions?.[page];
    const savedAnswer = suspendData?.responses?.[page];
    
    if (savedAnswer !== undefined && savedAnswer !== null) {
      const isValid = validateAnswer(savedAnswer, currentQuestion);
      setEnabledSubmit(isValid);
    } else {
      // No saved answer - disable for certain question types
      if (currentQuestion?.type === "Ranking" ||
          currentQuestion?.type === "Matching" || 
          currentQuestion?.type === "SingleChoice" || 
          currentQuestion?.type === "TrueFalse" ||
          currentQuestion?.type === "MultipleChoice") {
        setEnabledSubmit(false);
      }
    }
  }, [page, startClick, nextClick, allData?.questions, suspendData?.responses, validateAnswer]);

  return {
    enabledSubmit,
    setEnabledSubmit,
    handleAnswer,
    validateAnswer,
  };
};

export default useAnswerValidation;


















