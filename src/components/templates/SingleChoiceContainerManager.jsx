import React from 'react';

const SingleChoiceContainerManager = ({ options, questionType, hasSideImage, children }) => {
  // Helper to check if an option has main media (image/video at top)
  const hasMainMedia = (choice) => {
    return !!(choice.media_url || choice.image || choice.video);
  };

  // Helper to check if an option has side media (side image/video)
  const hasSideMedia = (choice) => {
    return !!(choice.side_media_url || choice.sideImage || choice.sideVideo);
  };

  // Helper to determine container type
  const getContainerType = () => {
    if (!options?.choices || options.choices.length === 0) return 'default';
    
    // Check if any option has main media (image/video)
    const hasImageOptions = options.choices.some(hasMainMedia);
    
    // Check if any option has side media
    const hasSideMediaOptions = options.choices.some(hasSideMedia);
    
    // Determine container type based on option media and question-level side image
    if (hasImageOptions && hasSideMediaOptions) {
      // Options have both main media and side media
      return 'image-text-with-side-media';
    } else if (hasImageOptions) {
      // Options have main media only
      // Check if question has side image (from hasSideImage prop)
      if (hasSideImage) {
        return 'image-text-with-side-image';
      } else {
        return 'image-text';
      }
    } else if (hasSideMediaOptions) {
      // Options have side media only (text with side media)
      return 'text-with-side-media';
    } else {
      // Text only options
      // Check if question has side image (from hasSideImage prop)
      if (hasSideImage) {
        return 'text-only-with-side-image';
      } else {
        return 'text-only';
      }
    }
  };

  const containerType = getContainerType();
  
  // Debug logging
  console.log('SingleChoiceContainerManager - Container type:', containerType, {
    hasSideImage,
    hasImageOptions: options?.choices?.some(hasMainMedia),
    hasSideMediaOptions: options?.choices?.some(hasSideMedia)
  });

  const containerClasses = {
    'text-only': 'single-choice-text-only-container',
    'text-only-with-side-image': 'single-choice-text-only-container', // Same as text-only (left aligned)
    'text-with-side-media': 'single-choice-text-with-side-media-container',
    'image-text': 'single-choice-image-text-container', // Single row, center aligned
    'image-text-with-side-image': 'single-choice-image-text-with-side-image-container', // 2x2 grid
    'image-text-with-side-media': 'single-choice-image-text-with-side-media-container',
    'default': 'single-choice-default-container'
  };

  return (
    <div className={containerClasses[containerType] || containerClasses.default}>
      {children}
    </div>
  );
};

export default SingleChoiceContainerManager;
