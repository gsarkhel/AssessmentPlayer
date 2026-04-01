import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { BiGridVertical } from "react-icons/bi"; // Icon from react-icons
import DropdownMatchingTemplate from "./DropdownMatchingTemplate";
import "./MatchingQuestions.css";
import { getMediaStreamUrl } from "../config/env";

// Helper function to get media URL
const getMediaUrl = (mediaName) => {
  return getMediaStreamUrl(mediaName);
};

// Helper function to determine option type
const getOptionType = (option) => {
  // Check for media_url property (new format)
  if (option.media_url) {
    return 'image-with-text';
  }
  // Check for legacy image/video properties
  if (option.image || option.video) {
    return 'image-with-text';
  }
  // Check for side media only (text with side image)
  if (option.sideImage || option.sideVideo || option.side_media_url) {
    return 'text-with-side-media';
  }
  return 'text-only';
};

export default function DragMatch({ options = { choices: [] }, onAnswer, viewAnswerClick, userAnswer, column, correctAnswer = null, questionType = "Matching", selectedLang = "en", shuffleAnswerOptions = false }) {
  console.log('MatchingTemp props:', { options, column, viewAnswerClick, userAnswer });
  
  // Add error boundary
  if (!options || !options.choices) {
    console.error('MatchingTemp: Invalid options prop', options);
    return <div>Error: Invalid question data</div>;
  }
  
  // Parse columns from column prop (array) or fallback to default
  const columnNames = Array.isArray(column) && column.length > 0
    ? column
    : ["Column A", "Column B"];

  // Determine layout based on option types - moved to top
  const hasImageWithText = options?.choices?.some(option => 
    getOptionType(option) === 'image-with-text'
  );
  
  const hasTextWithSideMedia = options?.choices?.some(option => 
    getOptionType(option) === 'text-with-side-media'
  );
  
  const hasTextOnly = options?.choices?.some(option => 
    getOptionType(option) === 'text-only'
  );
  
  // Determine question type for layout
  const isImageBasedQuestion = hasImageWithText;
  const isTextWithSideImageQuestion = !hasImageWithText && hasTextWithSideMedia;
  const isTextOnlyQuestion = !hasImageWithText && !hasTextWithSideMedia && hasTextOnly;
  
  // Check if this should use dropdown matching template
  const images = options?.choices?.filter(choice => 
    choice.media_url || choice.image || choice.video
  ) || [];
  
  const dropdownOptions = options?.choices?.filter(choice => 
    !choice.media_url && !choice.image && !choice.video
  ) || [];
  
  // Detect column types if provided to support text-only dropdown mode (A => prompt, B => dropdown)
  const columnTypesFromOptions = options?.columnTypes || options?.column_types || {};
  
  // Add default 'text' type for any column that doesn't have a defined type
  const processedColumnTypes = { ...columnTypesFromOptions };
  
  // Dynamically detect all columns from choices data
  const detectedColumns = [...new Set(options.choices.map(choice => choice.column).filter(Boolean))];
  const allColumns = [...new Set([...detectedColumns, 'A', 'B', 'C', 'D'])]; // Include detected + common identifiers
  
  allColumns.forEach(col => {
    if (!processedColumnTypes[col]) {
      processedColumnTypes[col] = 'text'; // Default to 'text' if not defined
    }
  });
  
  const columnTypeValues = Object.values(processedColumnTypes).map(t => String(t).toLowerCase());
  const isBothTextColumns = columnTypeValues.length >= 2 && columnTypeValues.every(t => t === 'text');
  const isATextBText = (String(processedColumnTypes?.A || '').toLowerCase() === 'text') && (String(processedColumnTypes?.B || '').toLowerCase() === 'text');

  // Use dropdown template for ALL matching types
  const shouldUseDropdownTemplate = true;
  
  console.log('MatchingTemp layout detection:', {
    hasImageWithText,
    hasTextWithSideMedia,
    hasTextOnly,
    isImageBasedQuestion,
    isTextWithSideImageQuestion,
    isTextOnlyQuestion,
    shouldUseDropdownTemplate,
    imagesCount: images.length,
    dropdownOptionsCount: dropdownOptions.length,
    originalColumnTypes: columnTypesFromOptions,
    processedColumnTypes,
    isBothTextColumns,
    choices: options?.choices?.map(choice => ({
      label: choice.label,
      type: getOptionType(choice),
      hasMedia: !!(choice.media_url || choice.image || choice.video)
    }))
  });

  // If this is an image-based question, use the dropdown template

  // Check if user's answer is incorrect
  const isUserAnswerIncorrect = () => {
    if (!viewAnswerClick || !userAnswer || !correctAnswer) return false;
    
    try {
      // Handle new answer format with selections and isValid
      if (userAnswer && userAnswer.selections) {
        const userAnswerStr = JSON.stringify(userAnswer.selections);
        const correctAnswerStr = JSON.stringify(correctAnswer);
        return userAnswerStr !== correctAnswerStr;
      }
      
      // Handle old answer format
      const userAnswerStr = JSON.stringify(userAnswer);
      const correctAnswerStr = JSON.stringify(correctAnswer);
      return userAnswerStr !== correctAnswerStr;
    } catch (e) {
      return false;
    }
  };

  // Get individual dropdown flags for view answer mode
  const getDropdownFlags = () => {
    if (!viewAnswerClick || !userAnswer || !options?.choices) return { incorrect: {}, correct: {} };
    
    try {
      const userSelections = userAnswer.selections || userAnswer;
      const incorrectFlags = {};
      const correctFlags = {};
      
      // Check each dropdown individually against the matchValue from options.choices
      Object.keys(userSelections).forEach(key => {
        const userValue = userSelections[key];
        
        // Find the corresponding choice item to get the matchValue
        let matchValue = null;
        let choiceItem = null;
        
        if (key.startsWith('image_')) {
          // For image mode, find the image choice by index
          const imageIndex = parseInt(key.replace('image_', ''));
          const imageChoices = options.choices.filter(choice => 
            (choice.media_url || choice.image || choice.video)
          );
          if (imageChoices[imageIndex]) {
            choiceItem = imageChoices[imageIndex];
            matchValue = choiceItem.matchValue;
          }
        } else if (key.startsWith('text_')) {
          // For text mode, find the text choice by index
          const textIndex = parseInt(key.replace('text_', ''));
          const textChoices = options.choices.filter(choice => 
            !choice.media_url && !choice.image && !choice.video
          );
          if (textChoices[textIndex]) {
            choiceItem = textChoices[textIndex];
            matchValue = textChoices[textIndex].matchValue;
          }
        }
        
        // Compare user selection with matchValue
        const isIncorrect = userValue !== matchValue;
        const isCorrect = userValue === matchValue;
        
        incorrectFlags[key] = isIncorrect;
        correctFlags[key] = isCorrect;
        
        console.log(`Dropdown ${key}: userValue="${userValue}", matchValue="${matchValue}", incorrect=${isIncorrect}, correct=${isCorrect}`);
        if (choiceItem) {
          console.log(`  Choice item:`, choiceItem);
        }
      });
      
      return { incorrect: incorrectFlags, correct: correctFlags };
    } catch (e) {
      console.error('Error in getDropdownFlags:', e);
      return { incorrect: {}, correct: {} };
    }
  };

  // Handle answer from DropdownMatchingTemplate
  const handleDropdownAnswer = (answer) => {
    // Pass the full answer object with isValid flag to parent
    // This allows AssessmentPage to properly validate that all dropdowns are filled
    if (answer && typeof answer === 'object' && 'selections' in answer && 'isValid' in answer) {
      // New format: { selections: {...}, isValid: boolean }
      onAnswer(answer); // Pass full object with isValid flag
    } else if (answer && typeof answer === 'object' && 'selections' in answer) {
      // Format with selections but no isValid - calculate it
      const selections = answer.selections;
      const allFilled = Object.values(selections).every(value => 
        value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'undefined'
      );
      onAnswer({ selections, isValid: allFilled });
    } else {
      // Old format: direct selections object - calculate isValid
      const allFilled = Object.values(answer || {}).every(value => 
        value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'undefined'
      );
      onAnswer({ selections: answer, isValid: allFilled });
    }
  };
  if (shouldUseDropdownTemplate) {
    console.log('Using DropdownMatchingTemplate for image-based matching');
    console.log('Options choices:', options.choices);
    console.log('Options choices with matchValue:', options.choices.map(c => ({ 
      label: c.label, 
      value: c.value, 
      matchValue: c.matchValue, 
      column: c.column,
      hasMedia: !!(c.media_url || c.image || c.video)
    })));
    
    const dropdownFlags = getDropdownFlags();
    console.log('Dropdown flags:', dropdownFlags);
    console.log('User answer:', userAnswer);
    console.log('Correct answer:', correctAnswer);
    console.log('View answer click:', viewAnswerClick);
    
    return (
      <DropdownMatchingTemplate
        options={options}
        onAnswer={handleDropdownAnswer}
        viewAnswerClick={viewAnswerClick}
        userAnswer={userAnswer}
        isIncorrect={isUserAnswerIncorrect()}
        dropdownIncorrectFlags={dropdownFlags.incorrect}
        dropdownCorrectFlags={dropdownFlags.correct}
        selectedLang={selectedLang}
        shuffleAnswerOptions={shuffleAnswerOptions}
        correctAnswer={correctAnswer}
      />
    );
  }

  // Initialize columns state dynamically
  const initialColumns = {
    unassigned: [],
  };
  columnNames.forEach(col => {
    initialColumns[col] = [];
  });

  // Distribute choices to their correct columns based on their column property
  if (options.choices && options.choices.length > 0) {
    options.choices.forEach(choice => {
      if (choice.column && columnNames.includes(choice.column)) {
        // Item belongs to a specific column
        initialColumns[choice.column].push(choice);
      } else {
        // Item goes to unassigned
        initialColumns.unassigned.push(choice);
      }
    });
  }

  // Initialise columns from userAnswer when in view mode, otherwise use initialColumns
  const [columns, setColumns] = useState(() => {
    if (viewAnswerClick && userAnswer && typeof userAnswer === "object") {
      return userAnswer;
    }
    return initialColumns;
  });

  // Keep columns in sync when toggling view mode
  useEffect(() => {
    if (viewAnswerClick && userAnswer && typeof userAnswer === "object") {
      setColumns(userAnswer);
    } else if (!viewAnswerClick && !userAnswer) {
      // Reset to initial state when not in view mode and no user answer
      setColumns(initialColumns);
    }
  }, [viewAnswerClick, userAnswer, options.choices]);

  useEffect(() => {
    console.log('MatchingTemp options.choices:', options.choices);
    console.log('MatchingTemp columns.unassigned:', columns.unassigned);
    console.log('MatchingTemp columnNames:', columnNames);
    console.log('MatchingTemp current columns state:', columns);
    console.log('MatchingTemp isImageBasedQuestion:', isImageBasedQuestion);
    console.log('MatchingTemp isTextWithSideImageQuestion:', isTextWithSideImageQuestion);
    console.log('MatchingTemp isTextOnlyQuestion:', isTextOnlyQuestion);
  }, [options.choices, columns.unassigned, columnNames, columns, isImageBasedQuestion, isTextWithSideImageQuestion, isTextOnlyQuestion]);

  const onDragEnd = (result) => {
    if (viewAnswerClick) return; // Disable drag in view answer mode

    const { source, destination } = result;
    if (!destination) return;

    // If item is dropped within the same list
    if (source.droppableId === destination.droppableId) {
      const list = Array.from(columns[source.droppableId]);
      const [movedItem] = list.splice(source.index, 1);
      list.splice(destination.index, 0, movedItem);

      const updatedColumns = {
        ...columns,
        [source.droppableId]: list,
      };

      setColumns(updatedColumns);

      // Store the complete column state instead of just a boolean
      onAnswer?.(updatedColumns);
      return;
    }

    // Moving item across lists
    const sourceList = Array.from(columns[source.droppableId]);
    const destList = Array.from(columns[destination.droppableId]);
    const [movedItem] = sourceList.splice(source.index, 1);
    destList.splice(destination.index, 0, movedItem);

    const updatedColumns = {
      ...columns,
      [source.droppableId]: sourceList,
      [destination.droppableId]: destList,
    };

    setColumns(updatedColumns);

    // Store the complete column state
    onAnswer?.(updatedColumns);
  };

  const droppableStyle = {
    // width: "336px",
    height: "220px",
    border: "2px dashed #707070",
    borderRadius: "10px",
    padding: 10,
    background: "#FFFFFF",
    opacity: 1,
    overflowY: "auto", // Allow vertical scrolling
    overflowX: "hidden", // Prevent horizontal overflow
    display: "flex",
    flexDirection: "column",
    gap: "8px", // Consistent spacing between items
  };

  // Responsive drop area style based on screen size
  const getResponsiveDroppableStyle = () => {
    const isMobile = window.innerWidth <= 768;
    const isSmallMobile = window.innerWidth <= 480;
    const isiPadProPortrait = window.innerWidth >= 768 && window.innerWidth <= 1024 && window.matchMedia('(orientation: portrait)').matches;
    
    if (isSmallMobile) {
      return {
        ...droppableStyle,
        width: "100%",
        minWidth: "250px",
        height: "180px",
        padding: "8px",
      };
    } else if (isMobile || isiPadProPortrait) {
      return {
        ...droppableStyle,
        width: "100%",
        minWidth: isiPadProPortrait ? "320px" : "280px",
        height: isiPadProPortrait ? "240px" : "200px",
        padding: "10px",
      };
    }
    
    return droppableStyle;
  };

  // Render draggable item based on template type
  const renderDraggableItem = (item, index) => {
    const dragId = item.value != null ? String(item.value) : String(item.label);
    const optionType = getOptionType(item);

    return (
      <Draggable key={dragId} draggableId={dragId} index={index} isDragDisabled={viewAnswerClick}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            style={{
              // For image-based questions in flex layout, set a fixed width for consistent sizing
              ...(isImageBasedQuestion && provided.draggableProps?.style?.position !== "absolute"
                ? { 
                    width: "200px", // Fixed width for image items in row layout
                    flexShrink: 0, // Prevent shrinking
                    marginBottom: "8px" // Add bottom margin for wrapping
                  }
                : provided.draggableProps?.style?.position === "absolute"
                ? {}
                : { width: getResponsiveDroppableStyle().width || "98%" }),
              background: snapshot.isDragging ? "#e0f0ff" : "#fff",
              ...provided.draggableProps.style,
            }}
          >
            {renderItemByType(item, optionType, provided, snapshot)}
          </div>
        )}
      </Draggable>
    );
  };

  // Render item based on template type
  const renderItemByType = (item, optionType, provided, snapshot) => {
    const dragHandle = (
      <div className="matching-drag-handle">
        <BiGridVertical style={{ width: "100%", height: "100%", color: "#1E1B1C" }} />
      </div>
    );

    switch (optionType) {
      case 'text-with-side-media':
        return (
          <div className={`matching-draggable-item ${snapshot.isDragging ? 'dragging' : ''} ${viewAnswerClick ? 'view-answer-item' : ''}`}>
            {dragHandle}
            <div className="matching-item-content">
              {/* Side Media */}
              <div className="matching-item-side-image">
                {/* Handle new side_media_url format */}
                {item.side_media_url && (
                  item.side_media_type === 'video' ? (
                    <video 
                      src={getMediaUrl(item.side_media_url)} 
                      alt=""
                    />
                  ) : (
                    <img 
                      src={getMediaUrl(item.side_media_url)} 
                      alt="" 
                    />
                  )
                )}
                {/* Handle legacy side media properties */}
                {item.sideImage && (
                  <img 
                    src={item.sideImage} 
                    alt="" 
                  />
                )}
                {item.sideVideo && (
                  <video 
                    src={item.sideVideo} 
                    alt=""
                  />
                )}
              </div>
              <div className="matching-item-text">{item?.label}</div>
            </div>
          </div>
        );

      case 'image-with-text':
        return (
          <div className={`matching-draggable-item ${snapshot.isDragging ? 'dragging' : ''} ${viewAnswerClick ? 'view-answer-item' : ''}`}>
            {dragHandle}
            <div className="matching-item-content">
              {/* Main Media */}
              <div className="matching-item-image">
                {/* Handle new media_url format */}
                {item.media_url && (
                  item.media_type === 'video' ? (
                    <video 
                      src={getMediaUrl(item.media_url)} 
                      alt=""
                    />
                  ) : (
                    <img 
                      src={getMediaUrl(item.media_url)} 
                      alt="" 
                    />
                  )
                )}
                {/* Handle legacy image/video properties */}
                {item.image && (
                  <img 
                    src={item.image} 
                    alt="" 
                  />
                )}
                {item.video && (
                  <video 
                    src={item.video} 
                    alt=""
                  />
                )}
              </div>
              <div className="matching-item-text">{item?.label}</div>
            </div>
          </div>
        );

      default: // text-only
        return (
          <div className={`matching-draggable-item ${snapshot.isDragging ? 'dragging' : ''} ${viewAnswerClick ? 'view-answer-item' : ''}`}>
            {dragHandle}
            <div className="matching-item-content">
              {item?.label}
            </div>
          </div>
        );
    }
  };


  
  let unassignedContainerStyle = {};
  
  if (isImageBasedQuestion) {
    // Layout for image-based questions: Image options in row with wrapping
    unassignedContainerStyle = {
      display: "flex",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: "12px",
      width: "100%",
      maxWidth: "500px",
      alignItems: "flex-start",
      justifyContent: "flex-start",
    };
  } else if (isTextWithSideImageQuestion) {
    // Layout for text with side image questions: Text options with side images below columns
    unassignedContainerStyle = {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "16px",
      width: "100%",
      maxWidth: "600px",
    };
  } else if (isTextOnlyQuestion) {
    // Layout for text-only questions: Text options in single column on left
    unassignedContainerStyle = {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      width: "100%",
      maxWidth: "300px",
      minHeight: 0,
      overflow: "hidden",
    };
  }

  // Container for matching elements - different for each question type
  const leftContainerStyle = (isImageBasedQuestion || isTextOnlyQuestion) ? {
    // For image-based and text-only: horizontal layout (options left, columns right)
    display: "flex",
    flexDirection: "row",
    gap: "20px",
    flex: 1,
    maxWidth: "100%",
    overflow: "hidden",
    minWidth: 0,
    minHeight: 0,
    height: "100%",
  } : {
    // For text-with-side-image: vertical layout (columns top, options bottom)
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    flex: 1,
    maxWidth: "100%",
    overflow: "hidden",
    minWidth: 0,
  };

  // Determine the CSS class based on question type
  const getMatchingTypeClass = () => {
    if (isImageBasedQuestion) return "matching-type-image-with-text";
    if (isTextWithSideImageQuestion) return "matching-type-text-with-side-image";
    if (isTextOnlyQuestion) return "matching-type-text-only";
    return "matching-type-text-only"; // default fallback
  };

  return (
    <div className={`matching-container ${getMatchingTypeClass()} ${viewAnswerClick ? 'view-answer-mode' : ''}`} style={{ 
      maxWidth: "100%", 
      overflow: "hidden",
      // padding: window.innerWidth <= 768 ? "8px" : "16px"
    }}>
      <DragDropContext onDragEnd={onDragEnd}>
        <div style={leftContainerStyle}>
          {(isImageBasedQuestion || isTextOnlyQuestion) ? (
            // Image-based and text-only question layout: Options left, Columns right
            <>
              {/* Options on the left */}
              <Droppable droppableId="unassigned">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} style={{
                    ...unassignedContainerStyle,
                    gap: window.innerWidth <= 768 ? "8px" : "12px",
                    maxWidth: isTextOnlyQuestion ? "300px" : (window.innerWidth <= 768 ? "50%" : "50%"),
                    flex: isTextOnlyQuestion ? "0 0 250px !important" : "1",
                    minWidth: 0,
                    minHeight: 0,
                    overflow: "auto",
                  }}>
                    {columns.unassigned.map(renderDraggableItem)}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>

              {/* Columns on the right */}
              <div className="matching-columns-container" style={{ 
                display: "flex", 
                gap: window.innerWidth <= 768 ? "12px" : "20px", 
                justifyContent: "flex-start",
                flexWrap: "nowrap",
                alignItems: "flex-start",
                width: "100%",
                minWidth: 0,
                flex: "1",
                minHeight: 0,
                overflow: "hidden",
              }}>
                {columnNames.map((col, idx) => (
                  <Droppable droppableId={col} key={col}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="matching-drop-area"
                        style={{ 
                          ...getResponsiveDroppableStyle(), 
                          position: "relative", 
                          paddingTop: 10,
                          minWidth: window.innerWidth <= 480 ? "160px" : "200px", // Increased min width
                          maxWidth: window.innerWidth <= 768 ? "48%" : "48%", // Increased max width
                          width: "100%",
                          flex: window.innerWidth <= 768 ? "1 1 160px" : "1 1 200px", // Increased flex basis
                          overflow: "hidden", // Prevent content overflow
                        }}
                      >
                        <div className="matching-column-header">{col}</div>
                        <div style={{ 
                          flex: 1, 
                          overflowY: "auto",
                          overflowX: "hidden",
                          width: "100%"
                        }}>
                          {columns[col].map(renderDraggableItem)}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </>
          ) : (
            // Text-with-side-image question layout: Columns top, Options bottom
            <>
              {/* Columns at the top */}
              <div className="matching-columns-container" style={{ 
                display: "flex", 
                gap: window.innerWidth <= 768 ? "12px" : "20px", 
                justifyContent: "flex-start",
                flexWrap: "nowrap",
                alignItems: "flex-start",
                width: "100%",
                maxWidth: "100%", // Ensure columns don't exceed container width
                minWidth: 0,
                overflow: "hidden", // Prevent overflow
              }}>
                {columnNames.map((col, idx) => (
                  <Droppable droppableId={col} key={col}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className="matching-drop-area"
                        style={{ 
                          ...getResponsiveDroppableStyle(), 
                          position: "relative", 
                          paddingTop: 10,
                          minWidth: window.innerWidth <= 480 ? "150px" : "180px", // Reduced min width
                          maxWidth: window.innerWidth <= 768 ? "45%" : "40%", // Reduced max width
                          width: "100%",
                          flex: window.innerWidth <= 768 ? "1 1 150px" : "1 1 180px", // Reduced flex basis
                          overflow: "hidden", // Prevent content overflow
                        }}
                      >
                        <div className="matching-column-header">{col}</div>
                        <div style={{ 
                          flex: 1, 
                          overflowY: "auto",
                          overflowX: "hidden",
                          width: "100%"
                        }}>
                          {columns[col].map(renderDraggableItem)}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </>
          )}
          
          {isTextWithSideImageQuestion && (
            // Text options below columns for text-with-side-image questions only
            <Droppable droppableId="unassigned">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} style={{
                  ...unassignedContainerStyle,
                  gap: window.innerWidth <= 768 ? "12px" : "16px",
                  maxWidth: window.innerWidth <= 768 ? "100%" : "100%",
                  width: "100%",
                  minWidth: 0,
                }}>
                  {columns.unassigned.map(renderDraggableItem)}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          )}
        </div>
      </DragDropContext>
    </div>
  );
}
