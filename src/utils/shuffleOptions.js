/**
 * Shuffles an array of options while preserving the correct answer mapping
 * @param {Array} options - Array of option objects
 * @param {string} questionType - Type of question (e.g., "TrueFalse", "MultipleChoice", "Ranking")
 * @param {boolean} shouldShuffle - Whether to shuffle options (from shuffle_answer_options flag)
 * @param {boolean} forceShuffle - Force shuffle even if shouldShuffle is false (for Ranking questions)
 * @returns {Array} - Shuffled array of options
 */
export const shuffleOptions = (options, questionType = null, shouldShuffle = false, forceShuffle = false) => {
  if (!options || !Array.isArray(options) || options.length === 0) {
    console.warn('shuffleOptions: Invalid options provided', options);
    return options;
  }

  // Determine if we should shuffle
  // Ranking questions always shuffle (forceShuffle), other types respect shouldShuffle flag
  // TrueFalse should also respect shouldShuffle flag, not always shuffle
  const willShuffle = forceShuffle || shouldShuffle;

  if (!willShuffle) {
    return options;
  }

  // For Ranking questions, ensure the shuffled order is different from original
  if (questionType === "Ranking" || forceShuffle) {
    let shuffledOptions = [...options];
    let attempts = 0;
    const maxAttempts = 10; // Prevent infinite loop
    
    // Keep shuffling until order is different from original
    do {
      // Fisher-Yates shuffle algorithm
      for (let i = shuffledOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
      }
      attempts++;
      
      // Check if order is different
      const isDifferent = shuffledOptions.some((item, index) => {
        const originalItem = options[index];
        return item.value !== originalItem.value || 
               item.label !== originalItem.label ||
               item.id !== originalItem.id;
      });
      
      if (isDifferent || attempts >= maxAttempts) {
        break;
      }
    } while (attempts < maxAttempts);
    
    console.log('shuffleOptions: Shuffled Ranking options', {
      original: options.map(o => o.label || o.value),
      shuffled: shuffledOptions.map(o => o.label || o.value),
      attempts
    });
    
    return shuffledOptions;
  }

  // For True/False questions, we want to shuffle but ensure the correct answer mapping is preserved
  if (questionType === "TrueFalse") {
    // Validate that we have exactly 2 options for True/False
    if (options.length !== 2) {
      console.warn('shuffleOptions: True/False questions should have exactly 2 options', options);
      return options;
    }

    // Validate that we have True and False options
    const labels = options.map(choice => choice.label?.toLowerCase().trim());
    if (!labels.includes('true') || !labels.includes('false')) {
      console.warn('shuffleOptions: True/False questions should have "True" and "False" labels', labels);
      return options;
    }

    // Create a copy of the options to avoid mutating the original
    const shuffledOptions = [...options];
    
    // Fisher-Yates shuffle algorithm
    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
    }
    
    console.log('shuffleOptions: Shuffled True/False options', {
      original: options.map(o => o.label),
      shuffled: shuffledOptions.map(o => o.label)
    });
    
    return shuffledOptions;
  }

  // For other question types with shouldShuffle flag
  if (shouldShuffle) {
    const shuffledOptions = [...options];
    
    // Fisher-Yates shuffle algorithm
    for (let i = shuffledOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
    }
    
    console.log('shuffleOptions: Shuffled options', {
      questionType,
      original: options.map(o => o.label || o.value),
      shuffled: shuffledOptions.map(o => o.label || o.value)
    });
    
    return shuffledOptions;
  }

  // For other question types, return as-is (no shuffling)
  return options;
};

/**
 * Shuffles options and returns both the shuffled options and a mapping to preserve correct answers
 * @param {Array} options - Array of option objects
 * @param {string} questionType - Type of question
 * @param {boolean} shouldShuffle - Whether to shuffle options (from shuffle_answer_options flag)
 * @param {boolean} forceShuffle - Force shuffle even if shouldShuffle is false (for Ranking questions)
 * @returns {Object} - Object containing shuffled options and answer mapping
 */
export const shuffleOptionsWithMapping = (options, questionType = null, shouldShuffle = false, forceShuffle = false) => {
  if (!options || !Array.isArray(options) || options.length === 0) {
    return { shuffledOptions: options, answerMapping: {} };
  }

  const shuffledOptions = shuffleOptions(options, questionType, shouldShuffle, forceShuffle);
  
  // Create a mapping from original position to shuffled position
  const answerMapping = {};
  options.forEach((originalOption, originalIndex) => {
    const shuffledIndex = shuffledOptions.findIndex(
      shuffledOption => 
        shuffledOption.label === originalOption.label && 
        shuffledOption.value === originalOption.value &&
        shuffledOption.id === originalOption.id
    );
    if (shuffledIndex !== -1) {
      answerMapping[originalIndex] = shuffledIndex;
    }
  });
  
  return { shuffledOptions, answerMapping };
};

/**
 * Shuffles an array of questions
 * @param {Array} questions - Array of question objects
 * @returns {Array} - Shuffled array of questions
 */
export const shuffleQuestions = (questions) => {
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return questions;
  }

  const shuffledQuestions = [...questions];
  
  // Fisher-Yates shuffle algorithm
  for (let i = shuffledQuestions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledQuestions[i], shuffledQuestions[j]] = [shuffledQuestions[j], shuffledQuestions[i]];
  }
  
  console.log('shuffleQuestions: Shuffled questions', {
    originalCount: questions.length,
    shuffledCount: shuffledQuestions.length
  });
  
  return shuffledQuestions;
};
