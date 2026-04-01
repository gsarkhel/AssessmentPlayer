import React from 'react';
import TextOnlySingleChoiceTemplate from './TextOnlySingleChoiceTemplate';
import SideMediaSingleChoiceTemplate from './SideMediaSingleChoiceTemplate';
import ImageTextSingleChoiceTemplate from './ImageTextSingleChoiceTemplate';
import ImageTextSideMediaSingleChoiceTemplate from './ImageTextSideMediaSingleChoiceTemplate';
import EmptyBoxSingleChoiceTemplate from './EmptyBoxSingleChoiceTemplate';

const SingleChoiceTemplateManager = ({ 
  option, 
  selectedFlag, 
  toggleSelection, 
  viewAnswerClick, 
  getOptionId, 
  getMediaUrl, 
  i,
  isCorrect,
  isIncorrect,
  allOptions = [] // Add allOptions prop to check if any option has media
}) => {
  // Helper to check if an option has main media (image/video at top)
  const hasMainMedia = (opt) => {
    return !!(opt.media_url || opt.image || opt.video);
  };

  // Helper to check if an option has side media (side image/video)
  const hasSideMedia = (opt) => {
    return !!(opt.side_media_url || opt.sideImage || opt.sideVideo);
  };

  // Helper to check if an option has any media (main or side)
  const hasAnyMedia = (opt) => {
    return hasMainMedia(opt) || hasSideMedia(opt);
  };

  // Check if any option in the list has main media
  const hasAnyMainMedia = allOptions.some(hasMainMedia);

  // Helper to determine option type
  const getOptionType = (option) => {
    // If any option has main media but this one doesn't, show empty box
    if (hasAnyMainMedia && !hasMainMedia(option)) {
      return 'empty-box-with-text';
    }
    
    // Check for main media (image/video)
    const hasMain = hasMainMedia(option);
    // Check for side media
    const hasSide = hasSideMedia(option);
    
    // Determine template type based on media presence
    if (hasMain && hasSide) {
      return 'image-text-with-side-media';
    } else if (hasMain && !hasSide) {
      return 'image-text';
    } else if (!hasMain && hasSide) {
      return 'text-with-side-media';
    } else {
      return 'text-only';
    }
  };

  const optionType = getOptionType(option);

  const templateProps = {
    option,
    selectedFlag,
    toggleSelection,
    viewAnswerClick,
    getOptionId,
    getMediaUrl,
    i,
    isCorrect,
    isIncorrect
  };
  
  // Debug logging to show what's being passed to templates
  console.log('SingleChoiceTemplateManager - Template selection:', {
    optionLabel: option?.label,
    optionType,
    hasMainMedia: hasMainMedia(option),
    hasSideMedia: hasSideMedia(option),
    isCorrect,
    isIncorrect,
    viewAnswerClick
  });
  
  switch (optionType) {
    case 'text-with-side-media':
      return <SideMediaSingleChoiceTemplate {...templateProps} />;
    
    case 'image-text-with-side-media':
      return <ImageTextSideMediaSingleChoiceTemplate {...templateProps} />;
    
    case 'image-text':
      return <ImageTextSingleChoiceTemplate {...templateProps} />;
    
    case 'empty-box-with-text':
      return <EmptyBoxSingleChoiceTemplate {...templateProps} />;
    
    default: // text-only
      return <TextOnlySingleChoiceTemplate {...templateProps} />;
  }
};

export default SingleChoiceTemplateManager;
