/**
 * Utility functions for evaluating answers
 * Handles answer evaluation logic for different question types
 */

/**
 * Evaluates if a user's answer is correct for a given question
 * @param {Object} question - Question object with type, options, and answer
 * @param {*} userAnswer - User's selected answer
 * @param {Object} allData - Full assessment data (for Matching questions)
 * @returns {boolean} Whether the answer is correct
 */
export const evaluateAnswer = (question, userAnswer, allData = {}) => {
  if (!question || userAnswer == null) return false;

  switch (question.type) {
    case "MultipleChoice":
    case "TrueFalse":
    case "SingleChoice": {
      const { choices = [], multiple: allowMulti } = question.options || {};
      let answersArr = [];
      if (Array.isArray(userAnswer)) {
        answersArr = userAnswer;
      } else if (typeof userAnswer === "object") {
        answersArr = [userAnswer];
      }
      const correctChoices = choices.filter((c) => c.is_correct);
      if (allowMulti) {
        if (answersArr.length !== correctChoices.length) return false;
        return correctChoices.every((c) =>
          answersArr.some((a) => String(a.value ?? a.label) === String(c.value ?? c.label))
        );
      }
      return answersArr.some((a) => a?.is_correct);
    }

    case "LikertScale": {
      return String(Number(userAnswer) + 1) === String(question.answer);
    }

    case "Ranking": {
      try {
        let userAnswerArray = [];
        let correctAnswerArray = [];
        
        // Handle userAnswer
        if (userAnswer && typeof userAnswer === 'object' && !Array.isArray(userAnswer)) {
          const { orderChanged, ...rankingObj } = userAnswer;
          const validEntries = Object.entries(rankingObj)
            .filter(([, pos]) => typeof pos === 'number' && pos > 0);
          
          if (validEntries.length > 0) {
            userAnswerArray = validEntries
              .sort(([, posA], [, posB]) => posA - posB)
              .map(([item]) => String(item));
          }
        } else if (Array.isArray(userAnswer)) {
          userAnswerArray = userAnswer.map(item => String(item.label || item.value || item));
        } else {
          return false;
        }
        
        // Handle question.answer
        if (question.answer && typeof question.answer === 'object' && !Array.isArray(question.answer)) {
          const validEntries = Object.entries(question.answer)
            .filter(([, pos]) => typeof pos === 'number' && pos > 0);
          
          if (validEntries.length > 0) {
            correctAnswerArray = validEntries
              .sort(([, posA], [, posB]) => posA - posB)
              .map(([item]) => String(item));
          }
        } else if (Array.isArray(question.answer)) {
          correctAnswerArray = question.answer.map(ans => String(ans));
        } else {
          return false;
        }
        
        if (userAnswerArray.length !== correctAnswerArray.length) {
          return false;
        }
        
        return userAnswerArray.every((item, index) => 
          String(item).toLowerCase() === String(correctAnswerArray[index]).toLowerCase()
        );
      } catch (e) {
        console.error('Error evaluating Ranking answer:', e);
        return false;
      }
    }

    case "Matching": {
      try {
        const userSelections = userAnswer?.selections || userAnswer;
        
        if (!userSelections || (typeof userSelections === 'object' && Object.keys(userSelections).length === 0)) {
          return false;
        }
        
        const choices = question?.options?.choices || [];
        if (!choices || choices.length === 0) {
          return false;
        }
        
        // Check if question.answer is in column-based format (array of column letters like ["A", "A", "B", ...])
        // This format indicates which column each option belongs to
        if (Array.isArray(question.answer) && 
            question.answer.length > 0 && 
            typeof question.answer[0] === 'string' &&
            /^[A-Z]$/i.test(question.answer[0])) {
          
          // Column-based format: convert user answer to column letters and compare
          // question.answer is an array where each index corresponds to question_options[index]
          // and the value is the column letter (A or B) that option belongs to
          
          // Get all question options as a flat array of strings (matching question_options format)
          // This matches how question_options is built in storeResponceAPI
          const questionOptionsFlat = (question?.options?.choices || choices).map(choice => 
            String(choice.label || choice.value || '').trim()
          );
          
          // Also keep the choices array for reference
          const questionOptions = question?.options?.choices || choices;
          
          // Build user answer in column format
          // Initialize array with same length as question.answer, filled with null
          const userAnswerColumns = new Array(question.answer.length).fill(null);
          
          // Check if user answer is in {left, right} pairs format
          let userPairs = [];
          if (Array.isArray(userSelections) && userSelections.length > 0 && 
              typeof userSelections[0] === 'object' && userSelections[0] !== null &&
              'left' in userSelections[0] && 'right' in userSelections[0]) {
            // User answer is already in {left, right} pairs format
            userPairs = userSelections;
          } else if (typeof userSelections === 'object' && !Array.isArray(userSelections)) {
            // User answer is in dropdown format (image_X or text_X keys)
            const isDropdownFormat = Object.keys(userSelections).some(key => 
              key.startsWith('image_') || key.startsWith('text_')
            );
            
            if (isDropdownFormat) {
              // Convert dropdown format to {left, right} pairs
              const sortedKeys = Object.keys(userSelections).sort((a, b) => {
                const numA = parseInt(a.replace(/[^0-9]/g, '')) || 0;
                const numB = parseInt(b.replace(/[^0-9]/g, '')) || 0;
                return numA - numB;
              });
              
              const rawImageChoices = choices.filter(choice => 
                (choice.media_url || choice.image || choice.video)
              );
              const isImageMode = rawImageChoices.length > 0;
              
              const shuffleAnswerOptions = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                         allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
              
              let imageChoices = rawImageChoices;
              if (!shuffleAnswerOptions && rawImageChoices.length > 0) {
                // Order images based on question options order
                imageChoices = rawImageChoices.sort((a, b) => {
                  const indexA = questionOptions.findIndex(opt => 
                    String(opt.label || opt.value || '').trim() === String(a.label || a.value || '').trim()
                  );
                  const indexB = questionOptions.findIndex(opt => 
                    String(opt.label || opt.value || '').trim() === String(b.label || b.value || '').trim()
                  );
                  return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
                });
              }
              
              const columnTypes = question?.options?.columnTypes || question?.options?.column_types || {};
              const textColumns = Object.entries(columnTypes)
                .filter(([_, type]) => String(type).toLowerCase() === 'text')
                .map(([col]) => col);
              
              let primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
              if (!primaryTextColumn && !isImageMode) {
                const allColumns = [...new Set(choices.map(c => c.column).filter(Boolean))];
                const textOnlyColumns = allColumns.filter(col => {
                  const colChoices = choices.filter(c => c.column === col);
                  return colChoices.some(c => typeof c.label === 'string' && c.label.trim().length > 0 && !c.media_url && !c.image && !c.video);
                });
                primaryTextColumn = textOnlyColumns.includes('A') ? 'A' : (textOnlyColumns[0] || 'A');
              }
              
              // Get Column B choices for value-to-label conversion
              const columnBChoices = choices.filter(choice => choice.column === 'B');
              
              userPairs = sortedKeys.map(key => {
                const rightValueOrLabel = userSelections[key];
                if (!rightValueOrLabel || rightValueOrLabel === '' || rightValueOrLabel === null || rightValueOrLabel === undefined) {
                  return null;
                }
                
                // Convert value to label if needed
                let rightLabel = rightValueOrLabel;
                const matchingChoice = columnBChoices.find(choice => 
                  String(choice.value || '').toLowerCase() === String(rightValueOrLabel).toLowerCase() ||
                  String(choice.label || '').toLowerCase() === String(rightValueOrLabel).toLowerCase()
                );
                if (matchingChoice) {
                  rightLabel = matchingChoice.label || matchingChoice.value || rightValueOrLabel;
                }
                
                let leftValue = null;
                
                if (key.startsWith('image_')) {
                  const imageIndex = parseInt(key.replace('image_', ''));
                  if (imageChoices[imageIndex]) {
                    leftValue = imageChoices[imageIndex].label || imageChoices[imageIndex].value || '';
                  }
                } else if (key.startsWith('text_')) {
                  const textIndex = parseInt(key.replace('text_', ''));
                  let rawTextPrompts = [];
                  if (primaryTextColumn) {
                    rawTextPrompts = choices.filter(choice => {
                      const matchesColumn = choice.column === primaryTextColumn;
                      const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                      const noMedia = !choice.media_url && !choice.image && !choice.video;
                      return matchesColumn && hasTextLabel && noMedia;
                    });
                  } else {
                    rawTextPrompts = choices.filter(choice => {
                      const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                      const noMedia = !choice.media_url && !choice.image && !choice.video;
                      return hasTextLabel && noMedia;
                    }).sort((a, b) => {
                      const colA = a.column || 'Z';
                      const colB = b.column || 'Z';
                      return colA.localeCompare(colB);
                    });
                  }
                  
                  let textPrompts = rawTextPrompts;
                  if (!shuffleAnswerOptions && textPrompts.length > 0) {
                    // Order prompts based on question options order
                    textPrompts = rawTextPrompts.sort((a, b) => {
                      const indexA = questionOptions.findIndex(opt => 
                        String(opt.label || opt.value || '').trim() === String(a.label || a.value || '').trim()
                      );
                      const indexB = questionOptions.findIndex(opt => 
                        String(opt.label || opt.value || '').trim() === String(b.label || b.value || '').trim()
                      );
                      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
                    });
                  }
                  
                  if (textPrompts[textIndex]) {
                    leftValue = textPrompts[textIndex].label || textPrompts[textIndex].value || '';
                  }
                }
                
                if (leftValue) {
                  return {
                    left: String(leftValue),
                    right: String(rightLabel)
                  };
                }
                
                return null;
              }).filter(item => item !== null);
            }
          }
          
          // Convert user pairs to column format
          // For each user pair, find the index of "left" and "right" in questionOptionsFlat
          // and set the corresponding column letter in userAnswerColumns
          userPairs.forEach(pair => {
            const leftLabel = String(pair.left || '').trim().toLowerCase();
            const rightLabel = String(pair.right || '').trim().toLowerCase();
            
            // Find index of left item in questionOptionsFlat (flat array of strings)
            const leftIndex = questionOptionsFlat.findIndex(optionLabel => {
              return String(optionLabel || '').trim().toLowerCase() === leftLabel;
            });
            
            // Find index of right item in questionOptionsFlat (flat array of strings)
            const rightIndex = questionOptionsFlat.findIndex(optionLabel => {
              return String(optionLabel || '').trim().toLowerCase() === rightLabel;
            });
            
            // Set column letters at the found indices
            if (leftIndex >= 0 && leftIndex < userAnswerColumns.length) {
              userAnswerColumns[leftIndex] = 'A';
            } else if (leftIndex === -1) {
              console.warn('Matching validation (column format): Left item not found in questionOptions', {
                leftLabel,
                questionOptionsFlat
              });
            }
            
            if (rightIndex >= 0 && rightIndex < userAnswerColumns.length) {
              userAnswerColumns[rightIndex] = 'B';
            } else if (rightIndex === -1) {
              console.warn('Matching validation (column format): Right item not found in questionOptions', {
                rightLabel,
                questionOptionsFlat
              });
            }
          });
          
          // Compare arrays element by element
          if (userAnswerColumns.length !== question.answer.length) {
            console.log('Matching validation (column format): Length mismatch', {
              userLength: userAnswerColumns.length,
              correctLength: question.answer.length
            });
            return false;
          }
          
          // Check if all required items are matched (no null values where answer expects a column)
          const hasAllMatches = userAnswerColumns.every((col, index) => {
            const correctCol = String(question.answer[index] || '').toUpperCase();
            // If answer expects a column (A or B), user must have provided it
            if (correctCol === 'A' || correctCol === 'B') {
              return col !== null;
            }
            return true; // If answer doesn't specify a column, ignore
          });
          
          if (!hasAllMatches) {
            console.log('Matching validation (column format): Not all items matched', {
              userAnswerColumns,
              correctAnswer: question.answer
            });
            return false;
          }
          
          const isCorrect = userAnswerColumns.every((col, index) => {
            const correctCol = String(question.answer[index] || '').toUpperCase();
            const userCol = col ? String(col).toUpperCase() : null;
            // Only compare if both have values
            if (correctCol === 'A' || correctCol === 'B') {
              return userCol === correctCol;
            }
            // If answer doesn't specify a column, consider it correct (shouldn't happen, but safety check)
            return true;
          });
          
          // Log detailed information for debugging
          const unmatchedIndices = [];
          userAnswerColumns.forEach((col, index) => {
            const correctCol = String(question.answer[index] || '').toUpperCase();
            if ((correctCol === 'A' || correctCol === 'B') && col === null) {
              unmatchedIndices.push({
                index,
                expectedColumn: correctCol,
                optionLabel: questionOptionsFlat[index] || 'unknown'
              });
            }
          });
          
          if (unmatchedIndices.length > 0) {
            console.warn('Matching validation (column format): Unmatched items', {
              unmatchedIndices,
              userPairs,
              questionOptionsFlat
            });
          }
          
          console.log('Matching validation (column format):', {
            userAnswerColumns,
            correctAnswer: question.answer,
            isCorrect,
            userPairsCount: userPairs.length,
            questionOptionsCount: questionOptionsFlat.length
          });
          
          return isCorrect;
        }
        
        // Check if question.answer is in {left, right} format
        if (Array.isArray(question.answer) && 
            question.answer.length > 0 && 
            typeof question.answer[0] === 'object' && 
            question.answer[0] !== null &&
            'left' in question.answer[0] && 
            'right' in question.answer[0]) {
          
          // Format user answer to {left, right} pairs
          const rawImageChoices = choices.filter(choice => 
            (choice.media_url || choice.image || choice.video)
          );
          const isImageMode = rawImageChoices.length > 0;
          
          const shuffleAnswerOptions = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                     allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
          
          let imageChoices = rawImageChoices;
          if (!shuffleAnswerOptions && question.answer && Array.isArray(question.answer) && question.answer.length > 0) {
            if (typeof question.answer[0] === 'object' && question.answer[0] !== null && 'left' in question.answer[0]) {
              const orderedImages = [];
              question.answer.forEach(pair => {
                const leftValue = String(pair.left || '').trim();
                const matchingImage = rawImageChoices.find(img => 
                  String(img.label || img.value || '').trim() === leftValue
                );
                if (matchingImage && !orderedImages.includes(matchingImage)) {
                  orderedImages.push(matchingImage);
                }
              });
              rawImageChoices.forEach(img => {
                if (!orderedImages.includes(img)) {
                  orderedImages.push(img);
                }
              });
              imageChoices = orderedImages;
            }
          }
          
          const columnTypes = question?.options?.columnTypes || question?.options?.column_types || {};
          const textColumns = Object.entries(columnTypes)
            .filter(([_, type]) => String(type).toLowerCase() === 'text')
            .map(([col]) => col);
          
          let primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
          if (!primaryTextColumn && !isImageMode) {
            const allColumns = [...new Set(choices.map(c => c.column).filter(Boolean))];
            const textOnlyColumns = allColumns.filter(col => {
              const colChoices = choices.filter(c => c.column === col);
              return colChoices.some(c => typeof c.label === 'string' && c.label.trim().length > 0 && !c.media_url && !c.image && !c.video);
            });
            primaryTextColumn = textOnlyColumns.includes('A') ? 'A' : (textOnlyColumns[0] || 'A');
          }
          
          const isDropdownFormat = Object.keys(userSelections).some(key => 
            key.startsWith('image_') || key.startsWith('text_')
          );
          
          if (isDropdownFormat) {
            // Format user selections to {left, right} pairs
            const sortedKeys = Object.keys(userSelections).sort((a, b) => {
              const numA = parseInt(a.replace(/[^0-9]/g, '')) || 0;
              const numB = parseInt(b.replace(/[^0-9]/g, '')) || 0;
              return numA - numB;
            });
            
            // Get Column B choices for value-to-label conversion
            const columnBChoices = choices.filter(choice => {
              // If primaryTextColumn is 'A', then Column B is the other column
              if (primaryTextColumn === 'A') {
                return choice.column === 'B';
              }
              // If primaryTextColumn is 'B', then Column A is the other column (but we need Column B)
              if (primaryTextColumn === 'B') {
                return choice.column === 'B';
              }
              // Fallback: filter by column 'B' or items without column that are not in primaryTextColumn
              return choice.column === 'B';
            });
            
            const userPairs = sortedKeys.map(key => {
              const rightValueOrLabel = userSelections[key];
              if (!rightValueOrLabel || rightValueOrLabel === '' || rightValueOrLabel === null || rightValueOrLabel === undefined) {
                return null;
              }
              
              // Convert value to label if needed (userAnswer stores values, correctAnswer uses labels)
              let rightLabel = rightValueOrLabel;
              const matchingChoice = columnBChoices.find(choice => 
                String(choice.value || '').toLowerCase() === String(rightValueOrLabel).toLowerCase() ||
                String(choice.label || '').toLowerCase() === String(rightValueOrLabel).toLowerCase()
              );
              if (matchingChoice) {
                rightLabel = matchingChoice.label || matchingChoice.value || rightValueOrLabel;
              }
              
              let leftValue = null;
              
              if (key.startsWith('image_')) {
                const imageIndex = parseInt(key.replace('image_', ''));
                if (imageChoices[imageIndex]) {
                  leftValue = imageChoices[imageIndex].label || imageChoices[imageIndex].value || '';
                }
              } else if (key.startsWith('text_')) {
                const textIndex = parseInt(key.replace('text_', ''));
                let rawTextPrompts = [];
                if (primaryTextColumn) {
                  rawTextPrompts = choices.filter(choice => {
                    const matchesColumn = choice.column === primaryTextColumn;
                    const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                    const noMedia = !choice.media_url && !choice.image && !choice.video;
                    return matchesColumn && hasTextLabel && noMedia;
                  });
                } else {
                  rawTextPrompts = choices.filter(choice => {
                    const hasTextLabel = typeof choice.label === 'string' && choice.label.trim().length > 0;
                    const noMedia = !choice.media_url && !choice.image && !choice.video;
                    return hasTextLabel && noMedia;
                  }).sort((a, b) => {
                    const colA = a.column || 'Z';
                    const colB = b.column || 'Z';
                    return colA.localeCompare(colB);
                  });
                }
                
                let textPrompts = rawTextPrompts;
                if (!shuffleAnswerOptions && question.answer && Array.isArray(question.answer) && question.answer.length > 0) {
                  if (typeof question.answer[0] === 'object' && question.answer[0] !== null && 'left' in question.answer[0]) {
                    const orderedPrompts = [];
                    question.answer.forEach(pair => {
                      const leftValue = String(pair.left || '').trim();
                      const matchingPrompt = rawTextPrompts.find(prompt => 
                        String(prompt.label || prompt.value || '').trim() === leftValue
                      );
                      if (matchingPrompt && !orderedPrompts.includes(matchingPrompt)) {
                        orderedPrompts.push(matchingPrompt);
                      }
                    });
                    rawTextPrompts.forEach(prompt => {
                      if (!orderedPrompts.includes(prompt)) {
                        orderedPrompts.push(prompt);
                      }
                    });
                    textPrompts = orderedPrompts;
                  }
                }
                
                if (textPrompts[textIndex]) {
                  leftValue = textPrompts[textIndex].label || textPrompts[textIndex].value || '';
                }
              }
              
              if (leftValue) {
                return {
                  left: String(leftValue),
                  right: String(rightLabel)
                };
              }
              
              return null;
            }).filter(item => item !== null);
            
            // Compare pairs as sets (order-independent, case-insensitive)
            const normalizePair = (pair) => {
              const left = String(pair.left || '').trim().toLowerCase();
              const right = String(pair.right || '').trim().toLowerCase();
              return `${left}::${right}`;
            };
            
            const correctPairs = new Set(question.answer.map(normalizePair));
            const selectedPairs = new Set(userPairs.map(normalizePair));
            
            if (correctPairs.size !== selectedPairs.size) {
              return false;
            }
            
            return Array.from(selectedPairs).every(pair => correctPairs.has(pair));
          } else {
            // Legacy format: compare JSON strings
            const ua = JSON.stringify(userAnswer);
            const qa = JSON.stringify(question.answer);
            return ua === qa;
          }
        } else {
          // Legacy format: compare JSON strings
          try {
            const ua = JSON.stringify(userAnswer);
            const qa = JSON.stringify(question.answer);
            return ua === qa;
          } catch (e) {
            return false;
          }
        }
      } catch (e) {
        console.error('Error evaluating Matching answer:', e);
        return false;
      }
    }

    case "FillInTheBlank": {
      try {
        if (!userAnswer || !question.answer) {
          return false;
        }
        
        // Handle userAnswer - could be array of objects or array of values
        let userAnswerArray = [];
        if (Array.isArray(userAnswer)) {
          userAnswerArray = userAnswer.map(item => {
            if (typeof item === 'object' && item !== null) {
              return String(item.value || item.label || '').trim().toLowerCase();
            }
            return String(item).trim().toLowerCase();
          });
        } else if (typeof userAnswer === 'object' && userAnswer !== null && userAnswer.values) {
          userAnswerArray = userAnswer.values.map(val => String(val).trim().toLowerCase());
        } else {
          userAnswerArray = [String(userAnswer).trim().toLowerCase()];
        }
        
        // Handle correctAnswer - should be array of values
        let correctAnswerArray = [];
        if (Array.isArray(question.answer)) {
          correctAnswerArray = question.answer.map(ans => String(ans).trim().toLowerCase());
        } else {
          correctAnswerArray = [String(question.answer).trim().toLowerCase()];
        }
        
        if (userAnswerArray.length !== correctAnswerArray.length) {
          return false;
        }
        
        return userAnswerArray.every((item, index) => 
          item === correctAnswerArray[index]
        );
      } catch (e) {
        console.error('Error evaluating FillInTheBlank answer:', e);
        return false;
      }
    }

    default:
      return false;
  }
};

/**
 * Calculates score for all questions
 * @param {Object} allData - Full assessment data with questions
 * @param {Object} responses - User responses object
 * @returns {number} Score percentage (0-100)
 */
export const calculateScore = (allData, responses) => {
  const totalQuestions = allData?.questions?.length || 0;
  let correctCount = 0;

  console.log('calculateScore: Calculating score for', totalQuestions, 'questions');
  
  (allData?.questions || []).forEach((q, i) => {
    const userAns = responses[i];
    const isCorrect = evaluateAnswer(q, userAns, allData);
    if (isCorrect) {
      correctCount += 1;
      console.log(`Question ${i + 1} (${q.type}): CORRECT`);
    } else {
      console.log(`Question ${i + 1} (${q.type}): INCORRECT`, {
        userAnswer: userAns,
        correctAnswer: q.answer
      });
    }
  });

  const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  const rounded = Math.round(percentage);
  
  console.log('calculateScore: Final score calculation', {
    correctCount,
    totalQuestions,
    percentage,
    rounded
  });
  
  return rounded;
};


