import React, { useState, useRef } from 'react';

const MediaUploadInterface = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const requiredRatio = 16/10; // 1.6
  const tolerance = 0.02; // 2%

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      validateImageRatio(file);
    }
  };

  const validateImageRatio = (file) => {
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      const expectedRatio = requiredRatio;
      const difference = Math.abs(ratio - expectedRatio);
      
      if (difference > tolerance) {
        setFileError(`Invalid ratio: Uploaded ratio: ${ratio.toFixed(3)}, expected ~${expectedRatio.toFixed(3)} (16:10) Click "Auto-Resize" to fix the ratio automatically.`);
      } else {
        setFileError('');
      }
    };
    img.src = URL.createObjectURL(file);
  };

  const handleAutoResize = async () => {
    if (!selectedFile) return;
    
    setIsResizing(true);
    
    try {
      const resizedImage = await resizeImageToRatio(selectedFile, requiredRatio);
      
      // Create a new file with the resized image
      const resizedFile = new File([resizedImage], selectedFile.name, {
        type: selectedFile.type,
        lastModified: Date.now()
      });
      
      setSelectedFile(resizedFile);
      setFileError('');
      
      // Update the file input
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(resizedFile);
      fileInputRef.current.files = dataTransfer.files;
      
    } catch (error) {
      console.error('Error resizing image:', error);
      setFileError('Failed to resize image. Please try again.');
    } finally {
      setIsResizing(false);
    }
  };

  const resizeImageToRatio = (file, targetRatio) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        const currentRatio = img.width / img.height;
        let newWidth, newHeight;
        
        if (currentRatio > targetRatio) {
          // Image is too wide, crop width
          newHeight = img.height;
          newWidth = img.height * targetRatio;
        } else {
          // Image is too tall, crop height
          newWidth = img.width;
          newHeight = img.width / targetRatio;
        }
        
        // Set canvas size to target dimensions (598x370)
        canvas.width = 598;
        canvas.height = 370;
        
        // Calculate cropping area
        const cropX = (img.width - newWidth) / 2;
        const cropY = (img.height - newHeight) / 2;
        
        // Draw the cropped and resized image
        ctx.drawImage(
          img,
          cropX, cropY, newWidth, newHeight, // Source rectangle
          0, 0, 598, 370 // Destination rectangle
        );
        
        // Convert to blob
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        }, file.type, 0.9);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  return (
    <div className="media-upload-interface">
      <h2>Upload Media For Question (optional)</h2>
      
      <div className="info-box">
        <p><strong>Required image ratio:</strong> <strong>16:10 (598x370)</strong></p>
        <p><strong>Tolerance:</strong> ±2.0%</p>
      </div>
      
      <div className="file-input-section">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="file-input"
        />
        {selectedFile && (
          <span className="selected-file">{selectedFile.name}</span>
        )}
      </div>
      
      {fileError && (
        <div className="error-message">
          <p>{fileError}</p>
          <button
            onClick={handleAutoResize}
            disabled={isResizing || !selectedFile}
            className="auto-resize-button"
          >
            {isResizing ? 'Resizing...' : 'Auto-Resize'}
          </button>
        </div>
      )}
      
      <div className="tags-section">
        <label>Tags (comma separated)</label>
        <input type="text" placeholder="Enter tags..." />
      </div>
      
      {/* Hidden canvas for image processing */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default MediaUploadInterface;
