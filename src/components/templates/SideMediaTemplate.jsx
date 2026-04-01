import React from 'react';
import '../MultipleChoice.css';
import { LazyImage, LazyVideo } from '../LazyLoader';
import '../LazyLoader.css';

const SideMediaTemplate = ({ option, selectedFlag, toggleSelection, viewAnswerClick, getOptionId, getMediaUrl, i, isCorrect, isIncorrect }) => {
  const optValue = getOptionId(option);

  return (
    <div
      key={optValue + "_" + i}
      onClick={() => toggleSelection(option)}
      className={`option side-media-option ${selectedFlag ? "selected" : ""} ${viewAnswerClick ? "view-mode" : ""} ${isIncorrect ? "incorrect-answer" : ""} ${isCorrect ? "correct-answer" : ""}`}
      disabled={viewAnswerClick}
    >
      <div className="option-content">
        <div className="side-media">
          {/* Handle new side_media_url format */}
          {option.side_media_url && (
            option.side_media_type === 'video' ? (
              <LazyVideo 
                src={getMediaUrl(option.side_media_url)} 
                placeholder={
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <div className="text-xs">🎥</div>
                  </div>
                }
                errorPlaceholder={
                  <div className="flex items-center justify-center h-full text-red-400">
                    <div className="text-center text-xs">
                      <div className="mb-1">❌</div>
                      <div>Media not able to load</div>
                    </div>
                  </div>
                }
              />
            ) : (
              <LazyImage 
                src={getMediaUrl(option.side_media_url)} 
                alt="" 
                placeholder={
                  <div className="flex items-center justify-center h-full text-gray-400">
                    <div className="text-xs">🖼️</div>
                  </div>
                }
                errorPlaceholder={
                  <div className="flex items-center justify-center h-full text-red-400">
                    <div className="text-xs">❌</div>
                  </div>
                }
              />
            )
          )}
          {/* Handle legacy side media properties */}
          {option.sideImage && (
            <LazyImage 
              src={option.sideImage} 
              alt="" 
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-xs">🖼️</div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-400">
                  <div className="text-center text-xs">
                    <div className="mb-1">❌</div>
                    <div>Media not able to load</div>
                  </div>
                </div>
              }
            />
          )}
          {option.sideVideo && (
            <LazyVideo 
              src={option.sideVideo} 
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-xs">🎥</div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-400">
                  <div className="text-center text-xs">
                    <div className="mb-1">❌</div>
                    <div>Media not able to load</div>
                  </div>
                </div>
              }
            />
          )}
        </div>
        <span className="option-text">{option?.label}</span>
        <div className={`tick-icon ${selectedFlag ? "selected" : "unselected"}`}>
          <i className={`fas fa-check ${selectedFlag ? "selected" : "unselected"}`}></i>
        </div>
      </div>
    </div>
  );
};

export default SideMediaTemplate;
