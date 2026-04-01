import React, { useState, useEffect, useMemo } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import SequencingTemplateManager from "./templates/SequencingTemplateManager";
import { shuffleOptions } from "../utils/shuffleOptions";
import { getMediaStreamUrl } from "../config/env";

// Helper function to get media URL
const getMediaUrl = (mediaName) => {
  return getMediaStreamUrl(mediaName);
};

export default function Sequencing({ options, onAnswer, viewAnswerClick, userAnswer, language = "en", correctAnswer = null, questionType = "Ranking", shuffleAnswerOptions = false }) {
  // Debug: Log the options being received
  console.log('Sequencing options:', options);
  console.log('Sequencing options.choices:', options?.choices);
  
  // State for image popup
  const [selectedImage, setSelectedImage] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  
  // Store the initial shuffled order for Ranking questions
  const [initialShuffledOrder, setInitialShuffledOrder] = useState(null);
  
  // Convert userAnswer from object format to array format for display
  const convertUserAnswerToArray = (userAnswerObj, choices) => {
    if (!userAnswerObj || typeof userAnswerObj !== 'object') return choices;
    
    // Handle new sequence format: {item: position} or old format: {position: item}
    const isNewFormat = Object.values(userAnswerObj).some(val => typeof val === 'number');
    
    if (isNewFormat) {
      // New format: {venus: 1, mercury: 2, earth: 3, mars: 4}
      const answerArray = [];
      Object.keys(userAnswerObj).forEach(itemKey => {
        const position = userAnswerObj[itemKey];
        const choice = choices.find(c => 
          c.value === itemKey || c.label === itemKey || c.id === itemKey
        );
        if (choice) {
          answerArray[position - 1] = choice;
        }
      });
      
      // Fill any missing positions with original choices
      return answerArray.map((item, index) => item || choices[index]).filter(Boolean);
    } else {
      // Old format: {1: "health", 2: "relationships"}
      const answerArray = [];
      Object.keys(userAnswerObj).forEach(rank => {
        const value = userAnswerObj[rank];
        const choice = choices.find(c => c.value === value);
        if (choice) {
          answerArray[parseInt(rank) - 1] = choice;
        }
      });
      
      // Fill any missing positions with original choices
      return answerArray.map((item, index) => item || choices[index]).filter(Boolean);
    }
  };

  // Track if user has manually reordered items
  const [hasUserReordered, setHasUserReordered] = useState(false);

  // Helper function to extract sequence from choices or answer
  const extractSequence = (source, isAnswer = false) => {
    if (!source) return null;
    
    try {
      // If source is an array of choice objects
      if (Array.isArray(source)) {
        return source.map(item => {
          const value = item.value || item.label || item.id;
          return String(value).toLowerCase().trim();
        });
      }
      
      // If source is an object (answer format: {1: "health", 2: "relationships"})
      if (typeof source === 'object' && !Array.isArray(source)) {
        const validEntries = Object.entries(source)
          .filter(([key, val]) => {
            // Filter out non-numeric keys and the orderChanged flag
            if (key === 'orderChanged') return false;
            if (isAnswer) {
              const numKey = parseInt(key);
              return !isNaN(numKey) && numKey > 0 && val;
            }
            return val;
          });
        
        if (validEntries.length > 0) {
          if (isAnswer) {
            // Sort by numeric key for answer format
            return validEntries
              .sort(([keyA], [keyB]) => parseInt(keyA) - parseInt(keyB))
              .map(([, val]) => String(val).toLowerCase().trim());
          } else {
            // For choices, just map values
            return validEntries.map(([, val]) => {
              const value = val.value || val.label || val.id || val;
              return String(value).toLowerCase().trim();
            });
          }
        }
      }
    } catch (e) {
      console.error('Error extracting sequence:', e);
    }
    
    return null;
  };

  // Helper function to check if two sequences match
  const doSequencesMatch = (sequence1, sequence2) => {
    if (!sequence1 || !sequence2 || sequence1.length !== sequence2.length) {
      return false;
    }
    
    // Check if sequences match exactly
    const matches = sequence1.every((item, index) => item === sequence2[index]);
    
    if (matches) {
      console.log('Sequences match:', {
        sequence1: sequence1,
        sequence2: sequence2
      });
    }
    
    return matches;
  };

  // Helper function to shuffle until it doesn't match correct answer
  // Primary requirement: displayed order should NEVER match the correct answer sequence
  const shuffleUntilDifferent = (sourceList, correctSequence, originalSequence, maxAttempts = 100) => {
    if (!sourceList || sourceList.length === 0) {
      return sourceList;
    }
    
    // If no correct answer to compare against, just shuffle normally
    if (!correctSequence || correctSequence.length === 0) {
      console.log('No correct sequence to compare against, shuffling normally');
      return shuffleOptions(sourceList, questionType, shuffleAnswerOptions, true);
    }
    
    // If only 1 item, can't shuffle differently
    if (sourceList.length <= 1) {
      return sourceList;
    }
    
    let shuffledList = [...sourceList];
    let attempts = 0;
    
    // Check if original order matches correct answer
    const originalMatchesCorrect = originalSequence && doSequencesMatch(originalSequence, correctSequence);
    
    if (originalMatchesCorrect) {
      console.log('Warning: Original options order matches correct answer. Shuffling is required.');
    }
    
    // Keep shuffling until order is different from correct answer
    // This is the PRIMARY requirement: question_answer and question_options should never be the same
    do {
      shuffledList = shuffleOptions([...sourceList], questionType, shuffleAnswerOptions, true);
      attempts++;
      
      const shuffledSequence = extractSequence(shuffledList);
      
      // PRIMARY CHECK: Must not match correct answer sequence
      const matchesCorrect = doSequencesMatch(shuffledSequence, correctSequence);
      
      if (!matchesCorrect) {
        // If it doesn't match correct answer, we're good
        console.log(`Shuffled order is different from correct answer (attempt ${attempts})`);
        break;
      }
      
      console.log(`Attempt ${attempts}: Shuffled order still matches correct answer, reshuffling...`);
      
      // Safety check to prevent infinite loop
      if (attempts >= maxAttempts) {
        console.warn(`Could not shuffle to a different order from correct answer after ${maxAttempts} attempts. Trying forced different order.`);
        
        // Try different strategies to force a different order
        let forcedDifferent = false;
        
        // Strategy 1: Reverse the order
        if (shuffledList.length > 1) {
          const reversedList = [...sourceList].reverse();
          const reversedSequence = extractSequence(reversedList);
          if (!doSequencesMatch(reversedSequence, correctSequence)) {
            shuffledList = reversedList;
            forcedDifferent = true;
            console.log('Forced different order: Reversed');
          }
        }
        
        // Strategy 2: Swap first and last
        if (!forcedDifferent && shuffledList.length >= 2) {
          const swappedList = [...sourceList];
          [swappedList[0], swappedList[swappedList.length - 1]] = [swappedList[swappedList.length - 1], swappedList[0]];
          const swappedSequence = extractSequence(swappedList);
          if (!doSequencesMatch(swappedSequence, correctSequence)) {
            shuffledList = swappedList;
            forcedDifferent = true;
            console.log('Forced different order: Swapped first and last');
          }
        }
        
        // Strategy 3: Rotate by one position
        if (!forcedDifferent && shuffledList.length >= 2) {
          const rotatedList = [...sourceList];
          const first = rotatedList.shift();
          rotatedList.push(first);
          const rotatedSequence = extractSequence(rotatedList);
          if (!doSequencesMatch(rotatedSequence, correctSequence)) {
            shuffledList = rotatedList;
            forcedDifferent = true;
            console.log('Forced different order: Rotated by one');
          }
        }
        
        // Strategy 4: Swap adjacent pairs
        if (!forcedDifferent && shuffledList.length >= 2) {
          const swappedPairsList = [...sourceList];
          for (let i = 0; i < swappedPairsList.length - 1; i += 2) {
            [swappedPairsList[i], swappedPairsList[i + 1]] = [swappedPairsList[i + 1], swappedPairsList[i]];
          }
          const swappedPairsSequence = extractSequence(swappedPairsList);
          if (!doSequencesMatch(swappedPairsSequence, correctSequence)) {
            shuffledList = swappedPairsList;
            forcedDifferent = true;
            console.log('Forced different order: Swapped adjacent pairs');
          }
        }
        
        if (!forcedDifferent) {
          console.error('CRITICAL: Could not create a different order even with forced strategies!');
        }
        
        break;
      }
    } while (attempts < maxAttempts);
    
    // Final verification that we don't match correct answer
    const finalSequence = extractSequence(shuffledList);
    const stillMatches = doSequencesMatch(finalSequence, correctSequence);
    
    if (stillMatches) {
      console.error('CRITICAL: Shuffled order still matches correct answer after all attempts!', {
        shuffled: finalSequence,
        correct: correctSequence,
        shuffledList: shuffledList.map(o => o.label || o.value || o.id)
      });
      // As a last resort, if it still matches, at least ensure it's different from original
      // by doing a simple swap
      if (shuffledList.length >= 2) {
        const lastResort = [...shuffledList];
        [lastResort[0], lastResort[1]] = [lastResort[1], lastResort[0]];
        shuffledList = lastResort;
        console.warn('Last resort: Swapped first two items to ensure different order');
      }
    } else {
      console.log(`Successfully shuffled Ranking options (attempts: ${attempts}):`, {
        original: sourceList.map(o => o.label || o.value || o.id),
        shuffled: shuffledList.map(o => o.label || o.value || o.id),
        correctSequence: correctSequence,
        originalSequence: originalSequence,
        finalSequence: finalSequence,
        matchesCorrect: false
      });
    }
    
    return shuffledList;
  };

  // Only initialize from options.choices once
  const [items, setItems] = useState(() => {
    // For Ranking questions, always shuffle options (force shuffle)
    let sourceList = viewAnswerClick && userAnswer ? 
      convertUserAnswerToArray(userAnswer, options?.choices) : 
      options?.choices;
    
    // If not in view mode and we have choices, shuffle them for Ranking questions
    if (!viewAnswerClick && questionType === "Ranking" && sourceList && sourceList.length > 0) {
      // Extract correct answer sequence
      const correctSequence = extractSequence(correctAnswer, true);
      
      // Extract original sequence from options.choices
      const originalSequence = extractSequence(options?.choices);
      
      console.log('=== SHUFFLE DEBUG ===');
      console.log('Correct answer prop:', correctAnswer);
      console.log('Correct sequence extracted:', correctSequence);
      console.log('Original choices:', options?.choices);
      console.log('Original sequence extracted:', originalSequence);
      console.log('Source list before shuffle:', sourceList.map((item, idx) => ({
        index: idx,
        value: item.value,
        label: item.label,
        id: item.id
      })));
      
      // Shuffle until it doesn't match the correct answer or original order
      sourceList = shuffleUntilDifferent(sourceList, correctSequence, originalSequence);
      
      // Store the initial shuffled order
      const initialOrder = sourceList.map((item, idx) => item.value || item.label || item.id || String(idx + 1));
      setInitialShuffledOrder(initialOrder);
      
      // Verify the final order doesn't match correct answer
      const finalSequence = extractSequence(sourceList);
      const stillMatches = correctSequence && doSequencesMatch(finalSequence, correctSequence);
      
      console.log('Final shuffled order:', initialOrder);
      console.log('Final sequence:', finalSequence);
      console.log('Still matches correct answer?', stillMatches);
      console.log('=== END SHUFFLE DEBUG ===');
      
      if (stillMatches) {
        console.error('CRITICAL ERROR: Shuffled order still matches correct answer after shuffle!');
      }
    }
    
    console.log('Initial sourceList:', sourceList);
    
    if (!sourceList || sourceList.length === 0) {
      console.warn('No choices available for sequencing');
      return [];
    }
    
    return sourceList.map((item, idx) => {
      console.log('Processing item:', item, 'at index:', idx);
      return { 
        ...item, 
        id: String(item.id ?? idx),
        originalIndex: idx,
        // Ensure each item has a value property
        value: item.value || item.label || item.id || String(idx + 1)
      };
    });
  });

  // Stable signature of choices to avoid infinite loops when parent passes new object refs
  const choicesSignature = useMemo(() => {
    try {
      return JSON.stringify((options?.choices || []).map(c => ({
        id: c?.id,
        label: c?.label,
        value: c?.value,
        media_url: c?.media_url,
        column: c?.column
      })));
    } catch (e) {
      return String((options?.choices || []).length);
    }
  }, [options?.choices]);

  // Stable signature of userAnswer that's only reactive in view mode
  const userAnswerSignature = useMemo(() => {
    if (!viewAnswerClick || !userAnswer) return 'off';
    try { return JSON.stringify(userAnswer); } catch { return 'on'; }
  }, [viewAnswerClick, userAnswer]);

  // Update items when toggling viewAnswerClick or when userAnswer/options change
  useEffect(() => {
    console.log(userAnswer,'---------userAnswer', viewAnswerClick);
    // Only update items if user hasn't manually reordered them
    if (!hasUserReordered) {
      if (viewAnswerClick && userAnswer) {
        const convertedAnswer = convertUserAnswerToArray(userAnswer, options?.choices);
        setItems(convertedAnswer.map((item, idx) => ({ 
          ...item, 
          id: String(item.id ?? idx),
          originalIndex: idx,
          value: item.value || item.label || item.id || String(idx + 1)
        })));
      } else if (!viewAnswerClick && options?.choices?.length) {
        // For Ranking questions, ensure shuffled order doesn't match correct answer or original order
        let processedChoices = options.choices;
        
        if (questionType === "Ranking") {
          // Extract correct answer sequence
          const correctSequence = extractSequence(correctAnswer, true);
          
          // Extract original sequence from options.choices
          const originalSequence = extractSequence(options?.choices);
          
          // Shuffle until it doesn't match the correct answer or original order
          processedChoices = shuffleUntilDifferent(options.choices, correctSequence, originalSequence);
          
          // Store the initial shuffled order
          const initialOrder = processedChoices.map((item, idx) => item.value || item.label || item.id || String(idx + 1));
          setInitialShuffledOrder(initialOrder);
          console.log('Updated shuffled order for Ranking:', initialOrder);
        }
        
        setItems(processedChoices.map((item, idx) => ({ 
          ...item, 
          id: String(item.id ?? idx),
          originalIndex: idx,
          value: item.value || item.label || item.id || String(idx + 1)
        })));
      }
    }
  }, [viewAnswerClick, userAnswerSignature, hasUserReordered, choicesSignature, correctAnswer, questionType]);

  // Send initial answer when component first loads
  useEffect(() => {
    if (items.length > 0 && !viewAnswerClick && !hasUserReordered && (!userAnswer || Object.keys(userAnswer || {}).length === 0)) {
      // Store the sequence/order, not the option data
      const initialAnswer = {};
      items.forEach((item, index) => {
        // Store the position/rank (1, 2, 3, 4) for each item
        initialAnswer[item.value || item.label || item.id || String(index + 1)] = index + 1;
      });
      
      // For Ranking questions, mark that user has attempted (hasValidAnswer = true)
      // This allows the next button to be enabled even if order hasn't changed
      if (questionType === "Ranking") {
        initialAnswer.orderChanged = false;
        initialAnswer.hasValidAnswer = true; // Mark that we have a valid answer to enable next button
      }
      
      console.log('Sending initial sequence answer:', initialAnswer);
      console.log('Initial items order:', items.map((item, idx) => ({
        index: idx,
        value: item.value,
        label: item.label,
        id: item.id
      })));
      onAnswer?.(initialAnswer);
    }
  }, [items, viewAnswerClick, hasUserReordered, onAnswer, userAnswer, questionType]);

  // Check if user's answer is incorrect
  const isUserAnswerIncorrect = () => {
    if (!viewAnswerClick || !userAnswer || !correctAnswer) return false;
    
    try {
      const userAnswerStr = JSON.stringify(userAnswer);
      const correctAnswerStr = JSON.stringify(correctAnswer);
      return userAnswerStr !== correctAnswerStr;
    } catch (e) {
      return false;
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return; // Only disable if no destination

    const reordered = Array.from(items);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    setItems(reordered);
    
    // Mark that user has manually reordered items
    setHasUserReordered(true);

    // Store the sequence/order that the user has arranged
    // The answer should be an object with item as key and position as value
    const sequenceAnswer = {};
    reordered.forEach((item, index) => {
      // Use item.value if available, otherwise fall back to item.label or item.id
      const itemKey = item.value || item.label || item.id || String(index + 1);
      // Store the position/rank (1, 2, 3, 4) for each item
      sequenceAnswer[itemKey] = index + 1;
    });

    // For Ranking questions, check if order has changed from initial shuffled order
    if (questionType === "Ranking" && initialShuffledOrder) {
      const currentOrder = reordered.map((item, idx) => item.value || item.label || item.id || String(idx + 1));
      const orderChanged = currentOrder.some((item, index) => item !== initialShuffledOrder[index]);
      
      console.log('Ranking order check:', {
        initial: initialShuffledOrder,
        current: currentOrder,
        changed: orderChanged
      });
      
      // Add orderChanged flag to the answer
      sequenceAnswer.orderChanged = orderChanged;
    }
    
    // Always mark that user has attempted/answered the question
    // This enables the next button regardless of whether order changed
    sequenceAnswer.hasValidAnswer = true;

    console.log('Generated sequence answer:', sequenceAnswer);
    console.log('Reordered items:', reordered);

    // Return the sequence to the parent
    onAnswer?.(sequenceAnswer);
  };

  // Handle image click to open popup
  const handleImageClick = (item) => {
    const imageUrl = item.media_url ? getMediaUrl(item.media_url) : 
                    item.image ? item.image : null;
    
    if (imageUrl) {
      setSelectedImage({
        url: imageUrl,
        label: item.label,
        type: item.media_type || 'image'
      });
      setShowPopup(true);
    }
  };

  // Handle popup close
  const handleClosePopup = () => {
    setShowPopup(false);
    setSelectedImage(null);
  };

  // Handle escape key to close popup
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        handleClosePopup();
      }
    };

    if (showPopup) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [showPopup]);

  // Render option using template manager
  const renderOption = (item, index, provided, snapshot) => {
    return (
      <SequencingTemplateManager
        item={item}
        index={index}
        provided={provided}
        snapshot={snapshot}
        viewAnswerClick={viewAnswerClick}
        language={language}
        onImageClick={handleImageClick}
        isIncorrect={isUserAnswerIncorrect()}
        allOptions={items}
      />
    );
  };

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="droppable" direction="vertical">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`sequencing-droppable-container ${viewAnswerClick ? 'view-answer-mode' : ''}`}
              style={{ 
                borderRadius: 6,
                position: 'relative',
                overflow: 'visible',
                width: '100%'
              }}
            >
              {items.filter(item => item && item.label).length > 0 ? (
                items.filter(item => item && item.label).map((item, index) => {
                  // Ensure unique draggable ID
                  const uniqueId = item.id ? String(item.id) : `item-${index}-${item.value || item.label || index}`;
                  return (
                    <Draggable
                      key={uniqueId}
                      draggableId={uniqueId}
                      index={index}
                      isDragDisabled={viewAnswerClick}
                    >
                      {(provided, snapshot) => renderOption(item, index, provided, snapshot)}
                    </Draggable>
                  );
                })
              ) : (
                <div style={{ 
                  padding: "20px", 
                  textAlign: "center", 
                  color: "#666",
                  fontStyle: "italic" 
                }}>
                  No options available for ranking
                </div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Image Popup Modal */}
      {showPopup && selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
          onClick={handleClosePopup}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "20px",
              maxWidth: "90vw",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={handleClosePopup}
              style={{
                position: "absolute",
                top: "15px",
                right: "20px",
                background: "none",
                border: "none",
                fontSize: "32px",
                cursor: "pointer",
                color: "#333",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                fontWeight: "bold",
                zIndex: 1001,
                transition: "color 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.target.style.color = "#000";
              }}
              onMouseLeave={(e) => {
                e.target.style.color = "#333";
              }}
            >
              ×
            </button>

            {/* Image Title */}
            <h3 style={{
              margin: "0 0 15px 0",
              fontSize: "18px",
              fontWeight: "500",
              color: "#333",
              textAlign: "center"
            }}>
              {selectedImage.label}
            </h3>

            {/* Image Content */}
            <div style={{
              maxWidth: "100%",
              maxHeight: "70vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              {selectedImage.type === 'video' ? (
                <video
                  src={selectedImage.url}
                  controls
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    borderRadius: "8px"
                  }}
                />
              ) : (
                <img
                  src={selectedImage.url}
                  alt={selectedImage.label}
                  style={{
                    maxWidth: "80%",
                    maxHeight: "80%",
                    objectFit: "contain",
                    borderRadius: "8px"
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
