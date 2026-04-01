import React from "react";
import { BiGridVertical } from "react-icons/bi";
import "./SequencingTemplates.css";
import { LazyImage, LazyVideo } from "../LazyLoader";
import "../LazyLoader.css";
import { getMediaStreamUrl } from "../../config/env";

// Helper function to get media URL
const getMediaUrl = (mediaName) => {
  return getMediaStreamUrl(mediaName);
};

export default function ImageWithTextSequencingTemplate({ 
  item, 
  index, 
  provided, 
  snapshot, 
  viewAnswerClick,
  language = "en",
  onImageClick 
}) {
  const isRTL = language === "ar";
  
  // Get the main image URL
  const mainImageUrl = item.media_url ? getMediaUrl(item.media_url) : 
                      item.image ? item.image : null;
  
  const elementRef = React.useRef(null);
  const [savedWidth, setSavedWidth] = React.useState(null);
  const [savedLeft, setSavedLeft] = React.useState(null);
  const [savedTop, setSavedTop] = React.useState(null);
  
  // Capture width and position when element is mounted and before dragging
  React.useEffect(() => {
    if (elementRef.current && !snapshot.isDragging) {
      const rect = elementRef.current.getBoundingClientRect();
      if (!savedWidth) setSavedWidth(rect.width);
      if (!savedLeft) setSavedLeft(rect.left);
      if (!savedTop) setSavedTop(rect.top);
    }
  }, [snapshot.isDragging, savedWidth, savedLeft, savedTop]);
  
  // Reset saved values when not dragging
  React.useEffect(() => {
    if (!snapshot.isDragging) {
      const timer = setTimeout(() => {
        if (elementRef.current) {
          const rect = elementRef.current.getBoundingClientRect();
          setSavedWidth(rect.width);
          setSavedLeft(rect.left);
          setSavedTop(rect.top);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [snapshot.isDragging]);
  
  // During dragging, preserve width and horizontal position, follow cursor vertically
  const dragStyle = snapshot.isDragging && savedWidth && savedLeft && savedTop
    ? (() => {
        const originalStyle = provided.draggableProps.style || {};
        const originalTransform = originalStyle.transform || '';
        
        // Extract translateY from transform (for vertical movement following cursor)
        let translateY = '0px';
        const translateYMatch = originalTransform.match(/translateY\(([^)]+)\)/);
        const translateMatch = originalTransform.match(/translate\([^,]+,\s*([^)]+)\)/);
        const translate3dMatch = originalTransform.match(/translate3d\([^,]+,\s*([^,)]+)/);
        
        if (translateYMatch) {
          translateY = translateYMatch[1];
        } else if (translateMatch) {
          translateY = translateMatch[1];
        } else if (translate3dMatch) {
          translateY = translate3dMatch[1];
        }
        
        // Use the library's top position if available, otherwise use saved top + translateY
        const topValue = originalStyle.top !== undefined 
          ? originalStyle.top 
          : `${savedTop}px`;
        
        return {
          ...originalStyle,
          width: `${savedWidth}px`,
          maxWidth: '600px',
          left: `${savedLeft}px`,
          top: topValue,
          transform: `translateY(${translateY})`,
          position: 'fixed'
        };
      })()
    : provided.draggableProps.style;

  // Combine refs
  const combinedRef = (el) => {
    elementRef.current = el;
    if (typeof provided.innerRef === 'function') {
      provided.innerRef(el);
    } else if (provided.innerRef) {
      provided.innerRef.current = el;
    }
  };
  
  return (
    <div
      ref={combinedRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={`sequencing-image-text-option ${snapshot.isDragging ? 'dragging' : ''}`}
      style={{
        direction: isRTL ? 'rtl' : 'ltr',
        ...dragStyle,
        // Force apply styles during drag - these override everything
        ...(snapshot.isDragging && savedWidth && savedLeft && savedTop ? {
          backgroundColor: 'rgba(0, 49, 88, 0.1)',
          borderColor: '#003158',
          borderWidth: '2px',
          borderStyle: 'solid',
          boxShadow: '0 4px 12px rgba(0, 49, 88, 0.25)',
          width: `${savedWidth}px`,
          maxWidth: '600px',
          left: `${savedLeft}px`
        } : {})
      }}
      tabIndex={0}
      role="button"
      aria-label={`Drag to reorder: ${item.label}`}
    >
      {/* Drag Handle - Visual indicator only */}
      <div 
        className="sequencing-drag-handle" 
        aria-hidden="true"
      >
        <BiGridVertical className="drag-icon" />
      </div>
      
      {/* Main Image */}
      <div 
        className="sequencing-main-image"
        onClick={(e) => {
          e.stopPropagation();
          onImageClick && onImageClick(item);
        }}
        role="button"
        tabIndex={0}
        aria-label={`View image for: ${item.label}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onImageClick && onImageClick(item);
          }
        }}
      >
        {mainImageUrl ? (
          item.media_type === 'video' ? (
            <LazyVideo 
              src={mainImageUrl} 
              className="main-media-content"
              muted
              preload="metadata"
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-2xl mb-1">🎥</div>
                    <div className="text-xs">Loading...</div>
                  </div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-500">
                  <div className="text-center">
                    <div className="text-2xl mb-1">❌</div>
                    <div className="text-xs">Failed</div>
                  </div>
                </div>
              }
            />
          ) : (
            <LazyImage 
              src={mainImageUrl} 
              alt={item.label} 
              className="main-media-content"
              placeholder={
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-2xl mb-1">🖼️</div>
                    <div className="text-xs">Loading...</div>
                  </div>
                </div>
              }
              errorPlaceholder={
                <div className="flex items-center justify-center h-full text-red-500">
                  <div className="text-center">
                    <div className="text-2xl mb-1">❌</div>
                    <div className="text-xs">Failed</div>
                  </div>
                </div>
              }
            />
          )
        ) : (
          <div className="main-media-fallback">
            <span>📊</span>
          </div>
        )}
      </div>
      
      {/* Text Label */}
      <div 
        className="sequencing-text-label truncate-text" 
        title={item.label}
      >
        {item.label}
      </div>
    </div>
  );
}
