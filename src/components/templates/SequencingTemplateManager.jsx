import React from "react";
import TextOnlySequencingTemplate from "./TextOnlySequencingTemplate";
import TextWithSideImageSequencingTemplate from "./TextWithSideImageSequencingTemplate";
import ImageWithTextSequencingTemplate from "./ImageWithTextSequencingTemplate";
import EmptyBoxSequencingTemplate from "./EmptyBoxSequencingTemplate";

// Helper function to determine option type
const getOptionType = (option, allOptions = []) => {
  // Helper to check if an option has any media
  const hasMedia = (opt) => {
    return !!(opt.media_url || opt.image || opt.video || opt.sideImage || opt.sideVideo || opt.side_media_url);
  };

  // Check if any option in the list has media
  const hasAnyMedia = allOptions.some(hasMedia);

  // If any option has media but this one doesn't, show empty box
  if (hasAnyMedia && !hasMedia(option)) {
    return 'empty-box-with-text';
  }

  // Check for main media_url property (image with text template)
  if (option.media_url) {
    return 'image-with-text';
  }
  
  // Check for side media properties (text with side image template)
  if (option.side_media_url || option.image) {
    return 'text-with-side-image';
  }
  
  // Default to text-only
  return 'text-only';
};

export default function SequencingTemplateManager({ 
  item, 
  index, 
  provided, 
  snapshot, 
  viewAnswerClick,
  language = "en",
  onImageClick,
  allOptions = []
}) {
  const optionType = getOptionType(item, allOptions);
  
  const commonProps = {
    item,
    index,
    provided,
    snapshot,
    viewAnswerClick,
    language,
    onImageClick
  };
  
  switch (optionType) {
    case 'image-with-text':
      return <ImageWithTextSequencingTemplate {...commonProps} />;
    
    case 'text-with-side-image':
      return <TextWithSideImageSequencingTemplate {...commonProps} />;
    
    case 'empty-box-with-text':
      return <EmptyBoxSequencingTemplate {...commonProps} />;
    
    case 'text-only':
    default:
      return <TextOnlySequencingTemplate {...commonProps} />;
  }
}
