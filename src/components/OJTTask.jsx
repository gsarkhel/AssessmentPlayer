import React from "react";
import { FaCheck } from "react-icons/fa";
import { stripHtml } from "../utils";
import { LazyImage, LazyVideo } from "./LazyLoader";
import { getMediaStreamUrl } from "../config/env";
import "./LazyLoader.css";

export default function OJTTask({ data, pageNo, onAnswer }) {
  const getMainPreviewUrl = (mediaName) => {
    return getMediaStreamUrl(mediaName);
  };

  return (
    <div style={{ width: "100%" , gap: "15px",
display: "grid"}}>
      {data.map((item, index)=>{
        return <div className="OJTTaskListView" key={index}>
          <div className="dataheaderOJTList">{item.title}</div>
          <div className="datadetailsOJTList">
            <span>{stripHtml(item.description)}</span>
            
          {/* External reference link */}
          {item?.external_reference_link && (
            <div style={{ marginTop: "10px" }}>
              <a
                href={item.external_reference_link}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#3685c0", textDecoration: "underline" }}
              >
                {item.external_reference_link}
              </a>
            </div>
          )}
            
          {/* Render media if available */}
          {(() => {
            if (!item.media_url) return null;
            const type = (item.media_type || "").toLowerCase();
            if (type === "image") {
              return (
                <div className="image-box" style={{ margin: "20px 0" }}>
                  <LazyImage
                    src={getMainPreviewUrl(item.media_url)}
                    alt={item.title || "task-media"}
                    style={{ width: "100%", maxHeight: "400px", objectFit: "contain" }}
                    placeholder={
                      <div className="flex items-center justify-center h-64 text-gray-500">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🖼️</div>
                          <div className="text-sm">Loading image...</div>
                        </div>
                      </div>
                    }
                    errorPlaceholder={
                      <div className="flex items-center justify-center h-64 text-red-500">
                        <div className="text-center">
                          <div className="text-4xl mb-2">❌</div>
                          <div className="text-sm">Failed to load image</div>
                        </div>
                      </div>
                    }
                  />
                </div>
              );
            }
            if (type === "video") {
              return (
                <div className="video-box" style={{ margin: "20px 0" }}>
                  <LazyVideo
                    src={getMainPreviewUrl(item.media_url)}
                    controls
                    style={{ width: "100%", maxHeight: "400px" }}
                    placeholder={
                      <div className="flex items-center justify-center h-64 text-gray-500">
                        <div className="text-center">
                          <div className="text-4xl mb-2">🎥</div>
                          <div className="text-sm">Loading video...</div>
                        </div>
                      </div>
                    }
                    errorPlaceholder={
                      <div className="flex items-center justify-center h-64 text-red-500">
                        <div className="text-center">
                          <div className="text-4xl mb-2">❌</div>
                          <div className="text-sm">Failed to load video</div>
                        </div>
                      </div>
                    }
                  />
                </div>
              );
            }
            // Fallback for unknown media types
            return null;
          })()}
            
            </div>
          
          
        </div>
      })}
      
    </div>
  );
}
