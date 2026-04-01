/**
 * Image Resizer Utility
 * Provides functions to validate and resize images to specific aspect ratios
 */

/**
 * Validates if an image meets the required aspect ratio within tolerance
 * @param {File} file - The image file to validate
 * @param {number} requiredRatio - The required aspect ratio (width/height)
 * @param {number} tolerance - The tolerance percentage (0.02 = 2%)
 * @returns {Promise<{isValid: boolean, ratio: number, error: string}>}
 */
export const validateImageRatio = (file, requiredRatio = 16/10, tolerance = 0.02) => {
  return new Promise((resolve) => {
    const img = new Image();
    
    img.onload = () => {
      const ratio = img.width / img.height;
      const difference = Math.abs(ratio - requiredRatio);
      const isValid = difference <= tolerance;
      
      const error = isValid ? '' : 
        `Invalid ratio: Uploaded ratio: ${ratio.toFixed(3)}, expected ~${requiredRatio.toFixed(3)} (16:10)`;
      
      resolve({
        isValid,
        ratio,
        error
      });
    };
    
    img.onerror = () => {
      resolve({
        isValid: false,
        ratio: 0,
        error: 'Failed to load image for validation'
      });
    };
    
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Resizes an image to the specified aspect ratio and dimensions
 * @param {File} file - The image file to resize
 * @param {number} targetRatio - The target aspect ratio
 * @param {number} targetWidth - The target width in pixels
 * @param {number} targetHeight - The target height in pixels
 * @param {number} quality - The quality of the output image (0-1)
 * @returns {Promise<Blob>} - The resized image as a blob
 */
export const resizeImageToRatio = (file, targetRatio = 16/10, targetWidth = 598, targetHeight = 370, quality = 0.9) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const currentRatio = img.width / img.height;
      let cropWidth, cropHeight;
      
      // Calculate cropping dimensions to achieve target ratio
      if (currentRatio > targetRatio) {
        // Image is too wide, crop width
        cropHeight = img.height;
        cropWidth = img.height * targetRatio;
      } else {
        // Image is too tall, crop height
        cropWidth = img.width;
        cropHeight = img.width / targetRatio;
      }
      
      // Set canvas size to target dimensions
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      // Calculate cropping area (center crop)
      const cropX = (img.width - cropWidth) / 2;
      const cropY = (img.height - cropHeight) / 2;
      
      // Draw the cropped and resized image
      ctx.drawImage(
        img,
        cropX, cropY, cropWidth, cropHeight, // Source rectangle
        0, 0, targetWidth, targetHeight // Destination rectangle
      );
      
      // Convert to blob
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob from canvas'));
        }
      }, file.type, quality);
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image for resizing'));
    };
    
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Creates a new File object from a blob with the original file's metadata
 * @param {Blob} blob - The blob to convert
 * @param {File} originalFile - The original file for metadata
 * @returns {File} - The new file object
 */
export const createFileFromBlob = (blob, originalFile) => {
  return new File([blob], originalFile.name, {
    type: originalFile.type,
    lastModified: Date.now()
  });
};

/**
 * Updates a file input element with a new file
 * @param {HTMLInputElement} fileInput - The file input element
 * @param {File} file - The new file to set
 */
export const updateFileInput = (fileInput, file) => {
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(file);
  fileInput.files = dataTransfer.files;
};

/**
 * Complete auto-resize workflow
 * @param {File} file - The original image file
 * @param {HTMLInputElement} fileInput - The file input element to update
 * @param {number} targetRatio - The target aspect ratio
 * @param {number} targetWidth - The target width
 * @param {number} targetHeight - The target height
 * @returns {Promise<File>} - The resized file
 */
export const autoResizeImage = async (file, fileInput, targetRatio = 16/10, targetWidth = 598, targetHeight = 370) => {
  try {
    // Resize the image
    const resizedBlob = await resizeImageToRatio(file, targetRatio, targetWidth, targetHeight);
    
    // Create new file
    const resizedFile = createFileFromBlob(resizedBlob, file);
    
    // Update file input
    updateFileInput(fileInput, resizedFile);
    
    return resizedFile;
  } catch (error) {
    console.error('Error in auto-resize workflow:', error);
    throw error;
  }
};

/**
 * Validates and optionally auto-resizes an image
 * @param {File} file - The image file
 * @param {HTMLInputElement} fileInput - The file input element
 * @param {Object} options - Configuration options
 * @returns {Promise<{isValid: boolean, file: File, error: string}>}
 */
export const validateAndResizeImage = async (file, fileInput, options = {}) => {
  const {
    requiredRatio = 16/10,
    tolerance = 0.02,
    targetWidth = 598,
    targetHeight = 370,
    autoResize = true
  } = options;
  
  try {
    // Validate the image
    const validation = await validateImageRatio(file, requiredRatio, tolerance);
    
    if (validation.isValid) {
      return {
        isValid: true,
        file: file,
        error: ''
      };
    }
    
    // If not valid and auto-resize is enabled, resize the image
    if (autoResize) {
      const resizedFile = await autoResizeImage(file, fileInput, requiredRatio, targetWidth, targetHeight);
      return {
        isValid: true,
        file: resizedFile,
        error: ''
      };
    }
    
    // If not valid and auto-resize is disabled, return error
    return {
      isValid: false,
      file: file,
      error: validation.error
    };
    
  } catch (error) {
    return {
      isValid: false,
      file: file,
      error: `Failed to process image: ${error.message}`
    };
  }
};
