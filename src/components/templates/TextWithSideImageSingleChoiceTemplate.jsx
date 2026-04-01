import React from "react";

export default function TextWithSideImageSingleChoiceTemplate({
  option,
  selectedFlag,
  toggleSelection,
  viewAnswerClick,
  getOptionId,
  getMediaUrl,
  i
}) {
  const optionId = `single-choice-option-${i}`;
  const mediaUrl = getMediaUrl(option?.side_media_url);

  return (
    <div
      className={`option-item side-media-option ${selectedFlag ? 'selected' : ''} ${viewAnswerClick ? 'view-mode' : ''}`}
      onClick={() => toggleSelection(option)}
    >
      <div className="radio-button">
        <input
          type="radio"
          id={optionId}
          name="single-choice"
          checked={selectedFlag}
          readOnly={viewAnswerClick}
          onChange={() => toggleSelection(option)}
        />
        <label htmlFor={optionId} className="radio-label">
          <span className="radio-custom"></span>
          <div className="option-content">
            {mediaUrl && (
              <div className="side-media">
                {option?.side_media_type === "image" ? (
                  <img
                    src={mediaUrl}
                    alt={option?.label || "Option media"}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : option?.side_media_type === "video" ? (
                  <video
                    src={mediaUrl}
                    muted
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : null}
              </div>
            )}
            <span className="option-text">{option?.label}</span>
          </div>
        </label>
      </div>
    </div>
  );
}
