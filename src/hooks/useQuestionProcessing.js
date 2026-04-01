import { useCallback } from 'react';
import { shuffleQuestions } from '../utils/shuffleOptions';

/**
 * Custom hook for processing questions by language
 * Handles language filtering and question shuffling
 * 
 * @returns {Function} Function to process questions by language
 */
export const useQuestionProcessing = () => {
  /**
   * Processes questions by selected language
   * Filters questions by language and applies shuffling if needed
   * 
   * @param {Object} allData - Full assessment data
   * @param {string} selectedLang - Selected language code
   * @returns {Array} Processed questions array
   */
  const processQuestionsByLanguage = useCallback((allData, selectedLang) => {
    // Build question list for the chosen language
    let questionsByLang = (allData?.questions || [])
      .map((q) => {
        // 1️⃣ Exact language match on the root question
        if (q.language === selectedLang) {
          return q;
        }

        // 2️⃣ Try to find a matching translation inside `translations`
        if (Array.isArray(q.translations)) {
          const translated = q.translations.find(
            (t) => t.language === selectedLang
          );
          if (translated) {
            return {
              // Keep original question metadata first
              ...q,
              // Then override with translated fields
              ...translated,
              // Ensure we keep the translations array for later use
              translations: q.translations,
              // Guarantee the language property reflects the selection
              language: selectedLang,
            };
          }
        }

        // 3️⃣ No match for this question → exclude from list
        return null;
      })
      .filter(Boolean);

    // Shuffle questions if question_bank_shuffle is explicitly 1 or true
    const shouldShuffle = allData?.question_bank_shuffle === 1 || allData?.question_bank_shuffle === true;
    if (shouldShuffle) {
      console.log('Shuffling questions because question_bank_shuffle is:', allData?.question_bank_shuffle);
      questionsByLang = shuffleQuestions(questionsByLang);
    } else {
      console.log('NOT shuffling questions because question_bank_shuffle is:', allData?.question_bank_shuffle);
    }

    return questionsByLang;
  }, []);

  return {
    processQuestionsByLanguage,
  };
};

export default useQuestionProcessing;


















