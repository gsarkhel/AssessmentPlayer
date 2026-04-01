import React from 'react';
import '../MultipleChoice.css';

const ContainerManager = ({ options, children, questionType, hasSideImage }) => {
  // Helper to check if an option has main media (image/video at top)
  const hasMainMedia = (choice) => {
    return !!(choice.media_url || choice.image || choice.video);
  };

  // Helper to check if an option has side media (side image/video)
  const hasSideMedia = (choice) => {
    return !!(choice.side_media_url || choice.sideImage || choice.sideVideo);
  };

  // Determine layout based on option types
  const hasImageOptions = options?.choices?.some(hasMainMedia);
  const hasSideMediaOptions = options?.choices?.some(hasSideMedia);
  const hasImageWithSideMedia = options?.choices?.some(choice => 
    hasMainMedia(choice) && hasSideMedia(choice)
  );
  
  let containerClassName = '';
  
  // Special handling for TrueFalse questions
  if (questionType === 'TrueFalse') {
    if (hasSideMediaOptions) {
      // TrueFalse with side media: 2 rows, 1 column each
      containerClassName = 'true-false-side-media-container';
    } else {
      // TrueFalse without side media: 1 row, 2 columns
      containerClassName = 'true-false-text-only-container';
    }
  } else {
    // Regular logic for other question types
    if (hasImageWithSideMedia) {
      // Options have both main media and side media
      containerClassName = 'image-text-with-side-media-container';
    } else if (hasImageOptions) {
      // Options have main media only
      // Check if question has side image (from hasSideImage prop)
      if (hasSideImage) {
        // With side image: 2x2 grid (2 rows, 2 columns)
        containerClassName = 'image-text-with-side-image-container';
      } else {
        // Without side image: 1 row (4 columns)
        containerClassName = 'image-text-container';
      }
    } else if (hasSideMediaOptions) {
      // Options have side media only (text with side media)
      containerClassName = 'text-with-side-media-container';
    } else {
      // Text only options
      // Same layout for with/without side image (left aligned)
      containerClassName = 'text-only-container';
    }
  }

  // Debug logging
  console.log('ContainerManager - Container class:', containerClassName, {
    questionType,
    hasSideImage,
    hasImageOptions,
    hasSideMediaOptions,
    hasImageWithSideMedia
  });

  return (
    <div className={`multiple-choice-container ${containerClassName}`}>
      {children}
    </div>
  );
};

export default ContainerManager;
