import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import "./DropdownMatchingTemplate.css";
import "./CustomDropdown.css";
import useContent from "../hooks/useContent";
import { shuffleOptions } from "../utils/shuffleOptions";
import { getMediaStreamUrl } from "../config/env";

// Helper function to get media URL
const getMediaUrl = (mediaName) => {
  return getMediaStreamUrl(mediaName);
};

// Custom Dropdown Component for better mobile handling
const CustomDropdown = ({ 
  value, 
  onChange, 
  options, 
  placeholder, 
  disabled = false,
  className = "",
  onOpenChange = null,
  isIncorrect = false,
  isCorrect = false,
  selectedLang = "en",
  dropdownIndex = null,
  totalDropdowns = 0,
  isImageMode = false
}) => {
  const { get } = useContent(selectedLang);
  // Use localized placeholder if none provided
  const displayPlaceholder = placeholder || get('labels.selectOption');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dropdownOptionsRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState('bottom');
  const [dropdownMaxHeight, setDropdownMaxHeight] = useState(null);
  
  // Calculate position immediately when opening
  const calculatePosition = useCallback(() => {
    if (!dropdownRef.current || typeof window === 'undefined') return;

    const rect = dropdownRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
    
    // Check if there's side media by looking for media-panel in parent
    let hasSideMedia = false;
    if (dropdownRef.current) {
      const questionLayout = dropdownRef.current.closest('.question-layout');
      if (questionLayout) {
        const mediaPanel = questionLayout.querySelector('.media-panel');
        hasSideMedia = !!mediaPanel;
      }
    }
    
    // Calculate estimated height based on number of options
    const optionCount = options?.length || 0;
    const optionHeight = 40; // Base height per option
    const hasImageOptions = options?.some(opt => !!(opt.media_url || opt.image || opt.video)) || false;
    const actualOptionHeight = hasImageOptions ? 60 : optionHeight;
    const estimatedOptionsHeight = Math.min(
      optionCount * actualOptionHeight + 10, // Add padding
      viewportHeight * 0.6 // Max 60% of viewport
    );
    
    // Try to measure actual height if available
    const measuredOptionsHeight = dropdownOptionsRef.current?.offsetHeight || 0;
    const optionsHeight = measuredOptionsHeight > 0 ? measuredOptionsHeight : estimatedOptionsHeight;
    
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const margin = 12; // Safety margin

    // Special logic for image mode with side media: if more than 2 options, first 2 open bottom, rest open top
    let forceTopForBottomDropdowns = false;
    if (isImageMode && hasSideMedia && totalDropdowns > 2) {
      // First 2 dropdowns (index 0 and 1) open bottom, rest (index >= 2) open top
      forceTopForBottomDropdowns = dropdownIndex !== null && dropdownIndex >= 2;
    } else {
      // Original logic: force top position if this is the 4th+ dropdown (index >= 3) when there are 4+ total dropdowns
      forceTopForBottomDropdowns = totalDropdowns >= 4 && dropdownIndex !== null && dropdownIndex >= 3;
    }
    
    const needsTop = forceTopForBottomDropdowns || spaceBelow < (optionsHeight + margin) || (spaceAbove > spaceBelow && spaceBelow < optionsHeight * 1.2);
    const chosenPosition = needsTop ? 'top' : 'bottom';
    setDropdownPosition(chosenPosition);

    const availableSpace = (needsTop ? spaceAbove : spaceBelow) - margin;
    const safeHeight = Math.min(
      availableSpace > 100 ? availableSpace : optionsHeight,
      optionsHeight
    );
    setDropdownMaxHeight(Math.max(120, safeHeight));
  }, [options, dropdownIndex, totalDropdowns, isImageMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !dropdownRef.current || typeof window === 'undefined') {
      return;
    }

    // Initial calculation with estimated height
    calculatePosition();

    // Recalculate after a short delay to get actual measurements
    const timeoutId = setTimeout(() => {
      calculatePosition();
    }, 10);

    // Also recalculate after next frame to ensure DOM is fully rendered
    const rafId = window.requestAnimationFrame(() => {
      setTimeout(calculatePosition, 0);
    });

    window.addEventListener('resize', calculatePosition);
    window.addEventListener('scroll', calculatePosition, true);

    return () => {
      clearTimeout(timeoutId);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [isOpen, calculatePosition]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleToggle = () => {
    if (!disabled) {
      const newOpenState = !isOpen;
      setIsOpen(newOpenState);
      if (onOpenChange) {
        onOpenChange(newOpenState);
      }
    }
  };

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={`custom-dropdown ${className}`} ref={dropdownRef}>
      <div 
        className={`custom-dropdown-trigger ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''} ${isIncorrect ? 'incorrect-answer' : ''} ${isCorrect ? 'correct-answer' : ''}`}
        onClick={handleToggle}
      >
        <span className="custom-dropdown-value">
          {selectedOption ? (
            <>
              {selectedOption.media_url || selectedOption.image || selectedOption.video ? (
                <span className="custom-dropdown-value-content">
                  <span className="custom-dropdown-value-image">
                    {selectedOption.media_url && (
                      selectedOption.media_type === 'video' ? (
                        <video 
                          src={getMediaUrl(selectedOption.media_url)} 
                          alt={selectedOption.label}
                          className="dropdown-value-media"
                        />
                      ) : (
                        <img 
                          src={getMediaUrl(selectedOption.media_url)} 
                          alt={selectedOption.label}
                          className="dropdown-value-media"
                        />
                      )
                    )}
                    {selectedOption.image && (
                      <img 
                        src={selectedOption.image} 
                        alt={selectedOption.label}
                        className="dropdown-value-media"
                      />
                    )}
                    {selectedOption.video && (
                      <video 
                        src={selectedOption.video} 
                        alt={selectedOption.label}
                        className="dropdown-value-media"
                      />
                    )}
                  </span>
                  <span className="custom-dropdown-value-text">{selectedOption.label}</span>
                </span>
              ) : (
                selectedOption.label
              )}
            </>
          ) : (
            displayPlaceholder
          )}
        </span>
        <div className={`custom-dropdown-arrow ${dropdownPosition === 'top' ? 'arrow-up' : ''}`}>▼</div>
      </div>
      
      {isOpen && (
        <div 
          className={`custom-dropdown-options ${dropdownPosition}`}
          style={{ 
            zIndex: 999999, // Ensure extremely high z-index
            maxHeight: dropdownMaxHeight ? `${dropdownMaxHeight}px` : undefined
          }}
          ref={dropdownOptionsRef}
        >
          {options.map((option) => {
            const hasImage = !!(option.media_url || option.image || option.video);
            return (
            <div
              key={option.value}
                className={`custom-dropdown-option ${option.value === value ? 'selected' : ''} ${hasImage ? 'has-image' : ''}`}
              onClick={() => handleSelect(option.value)}
                title={option.label} // Show full text on hover
              >
                {hasImage && (
                  <div className="custom-dropdown-option-image">
                    {option.media_url && (
                      option.media_type === 'video' ? (
                        <video 
                          src={getMediaUrl(option.media_url)} 
                          alt={option.label}
                          className="dropdown-option-media"
                        />
                      ) : (
                        <img 
                          src={getMediaUrl(option.media_url)} 
                          alt={option.label}
                          className="dropdown-option-media"
                        />
                      )
                    )}
                    {option.image && (
                      <img 
                        src={option.image} 
                        alt={option.label}
                        className="dropdown-option-media"
                      />
                    )}
                    {option.video && (
                      <video 
                        src={option.video} 
                        alt={option.label}
                        className="dropdown-option-media"
                      />
                    )}
                  </div>
                )}
                <span className="custom-dropdown-option-text">{option.label}</span>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default function DropdownMatchingTemplate({ 
  options = { choices: [] }, 
  onAnswer, 
  viewAnswerClick, 
  userAnswer,
  isIncorrect = false,
  dropdownIncorrectFlags = {},
  dropdownCorrectFlags = {},
  selectedLang = "en",
  shuffleAnswerOptions = false,
  correctAnswer = null
}) {
  const { get } = useContent(selectedLang);

  
  // Add error boundary
  if (!options || !options.choices) {
    console.error('DropdownMatchingTemplate: Invalid options prop', options);
    return <div>Error: Invalid question data</div>;
  }

  // State to track if any dropdown is open
  const [openDropdownIndex, setOpenDropdownIndex] = useState(null);

  // Derive columns from options.columnTypes when available, with default fallback to 'text'
  // Memoised so that references stay stable across parent re-renders (e.g. timer ticks)
  const baseColumnTypes = useMemo(
    () => options?.columnTypes || options?.column_types || {},
    [options?.columnTypes, options?.column_types]
  );

  // Add default 'text' type for any column that doesn't have a defined type
  const processedColumnTypes = useMemo(() => {
    const cloned = { ...baseColumnTypes };

    // Dynamically detect all columns from choices data
    const detectedColumns = [
      ...new Set(options.choices.map(choice => choice.column).filter(Boolean)),
    ];
    const allColumns = [...new Set([...detectedColumns, "A", "B", "C", "D"])];

    allColumns.forEach((col) => {
      if (!cloned[col]) {
        cloned[col] = "text"; // Default to 'text' if not defined
      }
    });

    return cloned;
  }, [baseColumnTypes, options.choices]);

  const imageColumns = useMemo(
    () =>
      Object.entries(processedColumnTypes)
        .filter(([, type]) => String(type).toLowerCase() === "image")
        .map(([col]) => col),
    [processedColumnTypes]
  );

  const textColumns = useMemo(
    () =>
      Object.entries(processedColumnTypes)
        .filter(([, type]) => String(type).toLowerCase() === "text")
        .map(([col]) => col),
    [processedColumnTypes]
  );

  // Prefer columnTypes to split images vs text; fallback to media detection
  const rawImages = useMemo(
    () =>
      options.choices.filter((choice) => {
        const hasMedia = !!(choice.media_url || choice.image || choice.video);
        if (imageColumns.length > 0) {
          return imageColumns.includes(choice.column) && hasMedia;
        }
        return hasMedia;
      }),
    [options.choices, imageColumns]
  );
  
  // Order images based on answer when shuffle is disabled
  const images = useMemo(() => {
    if (!shuffleAnswerOptions && correctAnswer && Array.isArray(correctAnswer) && correctAnswer.length > 0) {
      // Check if answer is in {left, right} format
      if (typeof correctAnswer[0] === 'object' && correctAnswer[0] !== null && 'left' in correctAnswer[0]) {
        // For image mode, left side is the image label
        const orderedImages = [];
        correctAnswer.forEach(pair => {
          const leftValue = String(pair.left || '').trim();
          const matchingImage = rawImages.find(img => 
            String(img.label || img.value || '').trim() === leftValue
          );
          if (matchingImage && !orderedImages.includes(matchingImage)) {
            orderedImages.push(matchingImage);
          }
        });
        // Add any images not in answer (shouldn't happen, but safety check)
        rawImages.forEach(img => {
          if (!orderedImages.includes(img)) {
            orderedImages.push(img);
          }
        });
        return orderedImages;
      }
    }
    return rawImages;
  }, [rawImages, shuffleAnswerOptions, correctAnswer]);

  // Dropdown options should be labels from the opposite (text) column
  // Support both text-only and image+text options
  // Memoize to avoid reshuffling on every parent re-render (e.g. timer tick)
  const rawDropdownOptions = useMemo(() => {
    return options.choices
      .filter((choice) => {
        const isTextLabel =
          typeof choice.label === "string" && choice.label.trim().length > 0;
        if (textColumns.length > 0) {
          return textColumns.includes(choice.column) && isTextLabel;
        }
        // Fallback: include choices with or without media (for dropdown options with images)
        return isTextLabel;
      })
      .map((choice, index) => ({
        value: choice.value ?? choice.label ?? `text_${index}`,
        label: choice.label ?? `Option ${index + 1}`,
        media_url: choice.media_url || null,
        image: choice.image || null,
        video: choice.video || null,
        media_type: choice.media_type || null,
      }));
  }, [options.choices, textColumns]);

  // Deduplicate dropdown options by label while preserving order
  const deduplicatedDropdownOptions = useMemo(() => {
    const seenLabels = new Set();
    return rawDropdownOptions.filter(opt => {
      const key = String(opt.label).trim().toLowerCase();
      if (seenLabels.has(key)) return false;
      seenLabels.add(key);
      return true;
    });
  }, [rawDropdownOptions]);
  
  // Order/shuffle dropdown options based on shuffleAnswerOptions and answer
  const dropdownOptions = useMemo(() => {
    if (shuffleAnswerOptions && !viewAnswerClick) {
      // Shuffle when enabled
      return shuffleOptions(deduplicatedDropdownOptions, "Matching", shuffleAnswerOptions);
    } else if (!shuffleAnswerOptions && correctAnswer && Array.isArray(correctAnswer) && correctAnswer.length > 0) {
      // Order by answer's right values when shuffle is disabled
      if (typeof correctAnswer[0] === 'object' && correctAnswer[0] !== null && 'right' in correctAnswer[0]) {
        const orderedOptions = [];
        correctAnswer.forEach(pair => {
          const rightValue = String(pair.right || '').trim();
          const matchingOption = deduplicatedDropdownOptions.find(opt => 
            String(opt.label || opt.value || '').trim() === rightValue
          );
          if (matchingOption && !orderedOptions.includes(matchingOption)) {
            orderedOptions.push(matchingOption);
          }
        });
        // Add any options not in answer (shouldn't happen, but safety check)
        deduplicatedDropdownOptions.forEach(opt => {
          if (!orderedOptions.includes(opt)) {
            orderedOptions.push(opt);
          }
        });
        return orderedOptions;
      }
    }
    return deduplicatedDropdownOptions;
  }, [deduplicatedDropdownOptions, shuffleAnswerOptions, viewAnswerClick, correctAnswer]);

  // Support text-only matching (both columns text):
  // Show Column A text items as prompts, and use Column B labels as dropdown options
  const primaryTextColumn = useMemo(
    () => (textColumns.includes("A") ? "A" : textColumns[0] || null),
    [textColumns]
  );

  const secondaryTextColumn = useMemo(
    () => textColumns.find((c) => c !== primaryTextColumn) || null,
    [textColumns, primaryTextColumn]
  );
  
  // Get raw text prompts
  const rawTextPrompts = useMemo(
    () =>
      options.choices.filter(
        (choice) =>
          primaryTextColumn &&
          choice.column === primaryTextColumn &&
          typeof choice.label === "string" &&
          choice.label.trim().length > 0
      ),
    [options.choices, primaryTextColumn]
  );
  
  // Order text prompts based on answer when shuffle is disabled
  const textPrompts = useMemo(() => {
    if (!shuffleAnswerOptions && correctAnswer && Array.isArray(correctAnswer) && correctAnswer.length > 0) {
      // Check if answer is in {left, right} format
      if (typeof correctAnswer[0] === 'object' && correctAnswer[0] !== null && 'left' in correctAnswer[0]) {
        // Order prompts by the order in the answer's left values
        const orderedPrompts = [];
        correctAnswer.forEach(pair => {
          const leftValue = String(pair.left || '').trim();
          const matchingPrompt = rawTextPrompts.find(prompt => 
            String(prompt.label || prompt.value || '').trim() === leftValue
          );
          if (matchingPrompt && !orderedPrompts.includes(matchingPrompt)) {
            orderedPrompts.push(matchingPrompt);
          }
        });
        // Add any prompts not in answer (shouldn't happen, but safety check)
        rawTextPrompts.forEach(prompt => {
          if (!orderedPrompts.includes(prompt)) {
            orderedPrompts.push(prompt);
          }
        });
        return orderedPrompts;
      }
    }
    return rawTextPrompts;
  }, [rawTextPrompts, shuffleAnswerOptions, correctAnswer]);

  const imagesCount = images.length;
  const textPromptCount = textPrompts.length;
  const rawTextDropdownOptions = useMemo(() => {
    return options.choices
      .filter(
        (choice) =>
          (secondaryTextColumn
            ? choice.column === secondaryTextColumn
            : textColumns.includes(choice.column) &&
              choice.column !== primaryTextColumn) &&
          typeof choice.label === "string" &&
          choice.label.trim().length > 0
      )
      .map((choice, index) => ({
        value: choice.value ?? choice.label ?? `text_${index}`,
        label: choice.label ?? `Option ${index + 1}`,
        media_url: choice.media_url || null,
        image: choice.image || null,
        video: choice.video || null,
        media_type: choice.media_type || null,
      }));
  }, [options.choices, secondaryTextColumn, textColumns, primaryTextColumn]);

  const deduplicatedTextDropdownOptions = useMemo(() => {
    const seenLabelsText = new Set();
    return rawTextDropdownOptions.filter(opt => {
      const key = String(opt.label).trim().toLowerCase();
      if (seenLabelsText.has(key)) return false;
      seenLabelsText.add(key);
      return true;
    });
  }, [rawTextDropdownOptions]);
  
  // Order/shuffle text dropdown options based on shuffleAnswerOptions and answer
  const textDropdownOptions = useMemo(() => {
    if (shuffleAnswerOptions && !viewAnswerClick) {
      // Shuffle when enabled
      return shuffleOptions(deduplicatedTextDropdownOptions, "Matching", shuffleAnswerOptions);
    } else if (!shuffleAnswerOptions && correctAnswer && Array.isArray(correctAnswer) && correctAnswer.length > 0) {
      // Order by answer's right values when shuffle is disabled
      if (typeof correctAnswer[0] === 'object' && correctAnswer[0] !== null && 'right' in correctAnswer[0]) {
        const orderedOptions = [];
        correctAnswer.forEach(pair => {
          const rightValue = String(pair.right || '').trim();
          const matchingOption = deduplicatedTextDropdownOptions.find(opt => 
            String(opt.label || opt.value || '').trim() === rightValue
          );
          if (matchingOption && !orderedOptions.includes(matchingOption)) {
            orderedOptions.push(matchingOption);
          }
        });
        // Add any options not in answer (shouldn't happen, but safety check)
        deduplicatedTextDropdownOptions.forEach(opt => {
          if (!orderedOptions.includes(opt)) {
            orderedOptions.push(opt);
          }
        });
        return orderedOptions;
      }
    }
    return deduplicatedTextDropdownOptions;
  }, [deduplicatedTextDropdownOptions, shuffleAnswerOptions, viewAnswerClick, correctAnswer]);

  const isImageMode = images.length > 0;

  // Initialize state for dropdown selections
  const [selections, setSelections] = useState(() => {
    if (viewAnswerClick && userAnswer && typeof userAnswer === "object") {
      // Extract selections if userAnswer is in format { selections: {...}, isValid: boolean }
      // Otherwise use userAnswer directly if it's already a selections object
      if (userAnswer.selections && typeof userAnswer.selections === "object") {
        console.log('DropdownMatchingTemplate: Using userAnswer.selections:', userAnswer.selections);
        return userAnswer.selections;
      }
      // Check if userAnswer is already a selections object (has keys like image_0, text_0, etc.)
      const hasSelectionKeys = Object.keys(userAnswer).some(key => 
        key.startsWith('image_') || key.startsWith('text_')
      );
      if (hasSelectionKeys) {
        console.log('DropdownMatchingTemplate: Using userAnswer directly as selections:', userAnswer);
        return userAnswer;
      }
      console.log('DropdownMatchingTemplate: userAnswer format not recognized, using empty selections. userAnswer:', userAnswer);
    }
    
    // Initialize with empty selections only for the mode that's actually being rendered
    const initialSelections = {};
    
    if (images.length > 0) {
      // Image mode - only set up image selections
      images.forEach((image, index) => {
        initialSelections[`image_${index}`] = '';
      });
    } else {
      // Text mode - only set up text selections
      const columnTypes = options?.columnTypes || options?.column_types || {};
      const textColumns = Object.entries(columnTypes)
        .filter(([_, type]) => String(type).toLowerCase() === 'text')
        .map(([col]) => col);
      const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
      const textPromptsInit = options.choices.filter(choice =>
        primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
      );
      textPromptsInit.forEach((_, index) => {
        initialSelections[`text_${index}`] = '';
      });
    }
    
    return initialSelections;
  });

  // Keep selections in sync when toggling view mode
  useEffect(() => {
    if (viewAnswerClick && userAnswer && typeof userAnswer === "object") {
      // Extract selections if userAnswer is in format { selections: {...}, isValid: boolean }
      // Otherwise use userAnswer directly if it's already a selections object
      if (userAnswer.selections && typeof userAnswer.selections === "object") {
        console.log('DropdownMatchingTemplate useEffect: Using userAnswer.selections:', userAnswer.selections);
        setSelections(userAnswer.selections);
      } else {
        // Check if userAnswer is already a selections object (has keys like image_0, text_0, etc.)
        const hasSelectionKeys = Object.keys(userAnswer).some(key => 
          key.startsWith('image_') || key.startsWith('text_')
        );
        if (hasSelectionKeys) {
          console.log('DropdownMatchingTemplate useEffect: Using userAnswer directly as selections:', userAnswer);
          setSelections(userAnswer);
        } else {
          console.log('DropdownMatchingTemplate useEffect: userAnswer format not recognized. userAnswer:', userAnswer);
        }
      }
    } else if (!viewAnswerClick && !userAnswer) {
      // Reset to initial state when not in view mode and no user answer
      const initialSelections = {};
      
      if (images.length > 0) {
        // Image mode - only set up image selections
        images.forEach((image, index) => {
          initialSelections[`image_${index}`] = '';
        });
      } else {
        // Text mode - only set up text selections
        const columnTypes = options?.columnTypes || options?.column_types || {};
        const textColumns = Object.entries(columnTypes)
          .filter(([_, type]) => String(type).toLowerCase() === 'text')
          .map(([col]) => col);
        const primaryTextColumn = textColumns.includes('A') ? 'A' : (textColumns[0] || null);
        const textPromptsInit = options.choices.filter(choice =>
          primaryTextColumn && choice.column === primaryTextColumn && typeof choice.label === 'string' && choice.label.trim().length > 0
        );
        textPromptsInit.forEach((_, index) => {
          initialSelections[`text_${index}`] = '';
        });
      }
      
      setSelections(initialSelections);
      
      // Send initial answer with validation status (all empty = not valid)
      onAnswer?.({ selections: initialSelections, isValid: false });
    }
  }, [viewAnswerClick, userAnswer, imagesCount, textPromptCount, onAnswer]);

  // Send initial answer only on mount (not on every selection change)
  // Selection changes are handled by handleDropdownChange
  useEffect(() => {
    if (!viewAnswerClick && onAnswer && Object.keys(selections).length > 0) {
      // Check if all relevant dropdowns are filled (only check the ones that are actually rendered)
      let allFilled = false;
      if (isImageMode && images.length > 0) {
        // For image mode, check only image_X selections
        const imageSelections = images.map((_, index) => selections[`image_${index}`]);
        const filledCount = imageSelections.filter(selection => 
          selection && selection !== '' && selection !== null && selection !== undefined
        ).length;
        allFilled = filledCount === images.length;
        console.log(`Initial mount - Image mode: ${filledCount}/${images.length} dropdowns filled, isValid: ${allFilled}`);
      } else if (!isImageMode && textPrompts.length > 0) {
        // For text mode, check only text_X selections
        const textSelections = textPrompts.map((_, index) => selections[`text_${index}`]);
        const filledCount = textSelections.filter(selection => 
          selection && selection !== '' && selection !== null && selection !== undefined
        ).length;
        allFilled = textSelections.length > 0 && filledCount === textPrompts.length;
        console.log(`Initial mount - Text mode: ${filledCount}/${textPrompts.length} dropdowns filled, isValid: ${allFilled}`);
      }

      // Only send initial answer on mount, not on every selection change
      onAnswer({ selections, isValid: allFilled });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount - selection changes are handled by handleDropdownChange

  const handleDropdownChange = (key, value) => {
    if (viewAnswerClick) return; // Disable changes in view answer mode

    const newSelections = {
      ...selections,
      [key]: value
    };
    
    setSelections(newSelections);
    
    // Check if all dropdowns are filled (only check the ones that are actually rendered)
    let allFilled = false;
    if (isImageMode && images.length > 0) {
      // For image mode, check only image_X selections
      const imageSelections = images.map((_, index) => newSelections[`image_${index}`]);
      const filledCount = imageSelections.filter(selection => 
        selection && selection !== '' && selection !== null && selection !== undefined
      ).length;
      allFilled = filledCount === images.length;
      console.log(`[handleDropdownChange] Image mode: ${filledCount}/${images.length} dropdowns filled, isValid: ${allFilled}`);
      console.log(`[handleDropdownChange] Image selections:`, imageSelections);
    } else if (!isImageMode && textPrompts.length > 0) {
      // For text mode, check only text_X selections
      const textSelections = textPrompts.map((_, index) => newSelections[`text_${index}`]);
      const filledCount = textSelections.filter(selection => 
        selection && selection !== '' && selection !== null && selection !== undefined
      ).length;
      allFilled = filledCount === textPrompts.length;
      console.log(`[handleDropdownChange] Text mode: ${filledCount}/${textPrompts.length} dropdowns filled, isValid: ${allFilled}`);
      console.log(`[handleDropdownChange] Text selections:`, textSelections);
      console.log(`[handleDropdownChange] Total textPrompts:`, textPrompts.length);
      console.log(`[handleDropdownChange] newSelections keys:`, Object.keys(newSelections));
    } else {
      console.warn(`[handleDropdownChange] Unknown mode - isImageMode: ${isImageMode}, images.length: ${images.length}, textPrompts.length: ${textPrompts.length}`);
    }
    
    // Always send answer with correct isValid flag
    console.log(`[handleDropdownChange] Sending answer with isValid: ${allFilled}`);
    onAnswer?.({ selections: newSelections, isValid: allFilled });
  };

  const handleDropdownOpenChange = (index, isOpen) => {
    setOpenDropdownIndex(isOpen ? index : null);
  };

  // Use actual images and their labels as dropdown options
  const displayImages = images;
  const displayOptions = dropdownOptions;

  // Optional headers from options; prefer explicit labels, then split from `options.column`, then fallbacks
  const columnHeaderParts = (options?.column || options?.columns || '')
    .split(',')
    .map(s => (typeof s === 'string' ? s.trim() : s))
    .filter(Boolean);
  const leftHeaderLabel = options?.labelLeft || options?.label_left || columnHeaderParts[0] || (primaryTextColumn || imageColumns[0] || 'Left');
  const rightHeaderLabel = options?.labelRight || options?.label_right || columnHeaderParts[1] || (secondaryTextColumn || textColumns[0] || 'Right');

  // Determine if scrolling should be enabled based on column counts
  const shouldEnableScroll = useMemo(() => {
    if (isImageMode) {
      // For image mode, check total image count
      return images.length > 4;
    } else {
      // For text mode, check if either column has more than 4 items
      const columnACount = options.choices.filter(c => c.column === 'A' || c.column === primaryTextColumn).length;
      const columnBCount = options.choices.filter(c => c.column === 'B' || c.column === secondaryTextColumn).length;
      return columnACount > 4 || columnBCount > 4;
    }
  }, [isImageMode, images.length, options.choices, primaryTextColumn, secondaryTextColumn]);

  return (
    <div className={`dropdown-matching-container ${isImageMode ? '' : 'text-mode'} ${shouldEnableScroll ? 'allow-scroll' : ''}`}>

      
      {!isImageMode && (
        <div className="text-matching-header">
          <div className="text-matching-header-left">{leftHeaderLabel}</div>
          <div className="text-matching-header-right">{rightHeaderLabel}</div>
        </div>
      )}
      {isImageMode ? (
        <div className="dropdown-matching-grid">
          {displayImages.map((image, index) => (
            <div key={image.id || `image_${index}`} className="dropdown-matching-card">
              <div className="dropdown-matching-image">
                {image.media_url && (
                  image.media_type === 'video' ? (
                    <video 
                      src={getMediaUrl(image.media_url)} 
                      alt={image.label || `Image ${index + 1}`}
                      className="matching-image"
                    />
                  ) : (
                    <img 
                      src={getMediaUrl(image.media_url)} 
                      alt={image.label || `Image ${index + 1}`}
                      className="matching-image"
                    />
                  )
                )}
                {image.image && (
                  <img 
                    src={image.image} 
                    alt={image.label || `Image ${index + 1}`}
                    className="matching-image"
                  />
                )}
                {image.video && (
                  <video 
                    src={image.video} 
                    alt={image.label || `Image ${index + 1}`}
                    className="matching-image"
                  />
                )}
              </div>
              <div className="dropdown-matching-select">
                <CustomDropdown
                  value={selections[`image_${index}`] || ''}
                  onChange={(value) => handleDropdownChange(`image_${index}`, value)}
                  options={displayOptions}
                  placeholder={get('labels.selectOption')}
                  disabled={viewAnswerClick}
                  className="matching-dropdown"
                  onOpenChange={(isOpen) => handleDropdownOpenChange(`image_${index}`, isOpen)}
                  isIncorrect={dropdownIncorrectFlags[`image_${index}`]}
                  isCorrect={dropdownCorrectFlags[`image_${index}`]}
                  selectedLang={selectedLang}
                  dropdownIndex={index}
                  totalDropdowns={displayImages.length}
                  isImageMode={true}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-rows">
          {textPrompts.map((item, index) => (
            <div 
              key={item.id || `text_row_${index}`} 
              className="text-row"
              style={{ zIndex: openDropdownIndex === `text_${index}` ? 100 : 10 }}
            >
              <div className="text-row-left">{item.label}</div>
              <div className="text-row-right">
                <CustomDropdown
                  value={selections[`text_${index}`] || ''}
                  onChange={(value) => handleDropdownChange(`text_${index}`, value)}
                  options={textDropdownOptions}
                  placeholder={get('labels.selectOption')}
                  disabled={viewAnswerClick}
                  className="matching-dropdown"
                  onOpenChange={(isOpen) => handleDropdownOpenChange(`text_${index}`, isOpen)}
                  isIncorrect={dropdownIncorrectFlags[`text_${index}`]}
                  isCorrect={dropdownCorrectFlags[`text_${index}`]}
                  selectedLang={selectedLang}
                  dropdownIndex={index}
                  totalDropdowns={textPrompts.length}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
