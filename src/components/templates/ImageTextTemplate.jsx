import React from 'react';
import '../MultipleChoice.css';
import { LazyImage, LazyVideo } from '../LazyLoader';
import '../LazyLoader.css';

const ImageTextTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, getMediaUrl, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);
  
  // Debug logging to verify ImageTextTemplate is being used
  console.log('ImageTextTemplate - Rendering option:', option.label, 'media_url:', option.media_url);

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`option image-text-option ${selectedFlag ? "selected" : ""} ${viewAnswerClick ? "view-mode" : ""} ${isIncorrect ? "incorrect-answer" : ""} ${isCorrect ? "correct-answer" : ""}`}
      disabled={viewAnswerClick}
    >
      {/* Top Section - Visual/Image Area */}
      <div className="image-section">
        {/* Handle new media_url format */}
        {option.media_url && (
          option.media_type === 'video' ? (
            <LazyVideo 
              src={getMediaUrl(option.media_url)} 
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-center">
                    <div className="text-2xl mb-1">🎥</div>
                    <div className="text-xs">Loading...</div>
                  </div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-400">
                  <div className="text-center">
                    <div className="text-2xl mb-1">❌</div>
                    <div className="text-xs">Media not able to load</div>
                  </div>
                </div>
              }
            />
          ) : (
            <LazyImage 
              src={getMediaUrl(option.media_url)} 
              alt="" 
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-center">
                    <div className="text-2xl mb-1">🖼️</div>
                    <div className="text-xs">Loading...</div>
                  </div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-400">
                  <div className="text-center">
                    <div className="text-2xl mb-1">❌</div>
                    <div className="text-xs">Media not able to load</div>
                  </div>
                </div>
              }
            />
          )
        )}
        {/* Handle legacy image/video properties */}
        {option.image && (
          <LazyImage 
            src={option.image} 
            alt="" 
            placeholder={
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <div className="text-2xl mb-1">🖼️</div>
                  <div className="text-xs">Loading...</div>
                </div>
              </div>
            }
            errorPlaceholder={
              <div className="flex items-center justify-center h-full text-red-400">
                <div className="text-center">
                  <div className="text-2xl mb-1">❌</div>
                  <div className="text-xs">Media not able to load</div>
                </div>
              </div>
            }
          />
        )}
        {option.video && (
          <LazyVideo 
            src={option.video} 
            placeholder={
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <div className="text-2xl mb-1">🎥</div>
                  <div className="text-xs">Loading...</div>
                </div>
              </div>
            }
            errorPlaceholder={
              <div className="flex items-center justify-center h-full text-red-400">
                <div className="text-center">
                  <div className="text-2xl mb-1">❌</div>
                  <div className="text-xs">Media not able to load</div>
                </div>
              </div>
            }
          />
        )}
        {/* Tick Icon - Top Right Corner */}
        <div className={`tick-icon ${selectedFlag ? "selected" : "unselected"}`}>
          {selectedFlag && (
            <i className="fas fa-check"></i>
          )}
        </div>
      </div>
      
      {/* Bottom Section - Text Label */}
      <div className="text-section">
        <span 
          className="option-text truncate-text" 
          title={option?.label}
        >
          {option?.label}
        </span>
      </div>
    </div>
  );
};

export default ImageTextTemplate;
