import React from 'react';
import './QuestionLayout.css';
import { LazyImage, LazyVideo } from '../LazyLoader';
import '../LazyLoader.css';
import ActivityBg from '../../assets/Activity_bg.svg';
import ActivityBgFlip from '../../assets/Activity_bg_flip.svg';

function stripHtml(html) {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || '';
}
const QuestionLayoutTemplate = ({ 
  questionData, 
  renderOptions, 
  getMainPreviewUrl,
  questionType = "default",
  questionTitle,
  questionInstructions,

  selectedLang,
  page,
}) => {
  // Only show media container if media_url exists, is a non-empty string
  // and is not a stringified "null"/"undefined"
  const hasMedia =
    typeof questionData?.media_url === "string" &&
    questionData.media_url.trim().length > 0 &&
    !["null", "undefined"].includes(questionData.media_url.trim().toLowerCase());
  
  // Helper to check if an option has any media (main or side)
  const hasAnyMedia = (choice) => {
    return !!(choice?.media_url || choice?.image || choice?.video || choice?.side_media_url || choice?.sideImage || choice?.sideVideo);
  };

  // Check if any option has any media
  const hasAnyOptionMedia = questionData?.options?.choices?.some(hasAnyMedia) || false;

  // Style object for background image when no media exists
  const optionsPanelStyle = !hasAnyOptionMedia ? {
    backgroundImage: `url(${selectedLang === 'ar' ? ActivityBgFlip : ActivityBg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat'
  } : {};
  
  // Create a wrapper function that passes hasSideImage to the rendered components
  const renderOptionsWithSideImage = () => {
    const originalComponent = renderOptions();
    
    // Check if component is SingleChoice or MultipleChoice and pass hasSideImage prop
    if (originalComponent && originalComponent.type) {
      const componentName = originalComponent.type.name || originalComponent.type.displayName;
      
      // Pass hasSideImage to both SingleChoice and MultipleChoice components
      if (componentName === 'MultipleChoice' || componentName === 'SingleChoice') {
        // Only override hasSideImage if it's not already set, or if we have media
        // This allows the component to use its own hasSideImage logic if provided
        const currentHasSideImage = originalComponent.props?.hasSideImage;
        const newHasSideImage = hasMedia || currentHasSideImage;
        
        return React.cloneElement(originalComponent, { hasSideImage: newHasSideImage });
      }
    }
    
    return originalComponent;
  };
  
  // Determine layout based on question type
  const getLayoutClass = () => {
    switch (questionType) {
      case "Matching":
        return "question-layout-matching";
      case "MultipleChoice":
      case "TrueFalse":
      case "FillInTheBlank":
        return "question-layout-multiple-choice";
      case "Ranking":
        return "question-layout-ranking";
      default:
        return "question-layout-default";
    }
  };

  return (
    <div
      className={`question-layout ${getLayoutClass()} h-full ipad-pro:flex-row ipad-pro:gap-6 ipad-pro-portrait:flex-col ipad-pro-portrait:gap-4 iphone14pm:flex-col iphone14pm:gap-4 iphone14pm-land:flex-row iphone14pm-land:gap-4`}
    >
      {/* Options Panel */}
      <div className="options-panel w-full min-w-0" style={optionsPanelStyle}>
        {/* Question Title */}
        {questionTitle && (
          <div className="question-title-container mb-4">
            <h2 className="question-title text-lg font-bold text-black flex">
             <span className="question-number">{page + 1}.&nbsp;</span>
              <span dangerouslySetInnerHTML={{ __html:  stripHtml(questionTitle) }} >
            </span>
          </h2>
        </div>
      )}
        
        {/* Options */}
        {renderOptionsWithSideImage()}
      </div>
      
      {/* Media Panel - Only render if media exists */}
      {hasMedia && (
        <div className="media-panel">
          <div className="media-panel-header">
            <h3 className="media-panel-title">{questionData.media_type === 'image' ? 'Assessment Image' : 'Assessment Video'}</h3>
          </div>
          <div className="media-container h-[400px] ipad-pro:h-[400px] ipad-pro-portrait:h-[400px] iphone14pm:h-[250px] iphone14pm-land:h-[150px]" style={{ maxWidth: '100%' , display: 'flex'}}>
            {questionData.media_type === 'image' && (
              <LazyImage
                src={getMainPreviewUrl(questionData.media_url)}
                alt={questionData.title || "Question media"}
                className="media-image"
                placeholder={
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <div className="text-4xl mb-2">🖼️</div>
                      <div className="text-sm">Loading image...</div>
                    </div>
                  </div>
                }
                errorPlaceholder={
                  <div className="flex items-center justify-center h-full text-red-500">
                    <div className="text-center">
                      <div className="text-4xl mb-2">❌</div>
                      <div className="text-sm">Failed to load image</div>
                    </div>
                  </div>
                }
              />
            )}
            {questionData.media_type === 'video' && (
              <div className="media-video-container">
                <LazyVideo
                  src={getMainPreviewUrl(questionData.media_url)}
                  className="media-video"
                  placeholder={
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">🎥</div>
                        <div className="text-sm">Loading video...</div>
                      </div>
                    </div>
                  }
                  errorPlaceholder={
                    <div className="flex items-center justify-center h-full text-red-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">❌</div>
                        <div className="text-sm">Failed to load video</div>
                      </div>
                    </div>
                  }
                >
                  Your browser does not support the video tag.
                </LazyVideo>
                
              </div>
            )}
            {!questionData.media_type && (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <div className="text-sm">Place holder</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionLayoutTemplate;
