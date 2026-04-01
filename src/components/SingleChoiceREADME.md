# SingleChoice Component - Template System Implementation

## Overview
The SingleChoice component has been updated to use a comprehensive template system that supports all 4 main layout types, ensuring consistency with the MultipleChoice component while maintaining radio button functionality for single selection.

## Template System Architecture

### 1. Template Manager
- **File**: `src/components/templates/SingleChoiceTemplateManager.jsx`
- **Purpose**: Automatically selects the appropriate template based on option properties
- **Logic**: Analyzes `media_url`, `side_media_url`, and legacy properties to determine template type

### 2. Container Manager
- **File**: `src/components/templates/SingleChoiceContainerManager.jsx`
- **Purpose**: Handles layout and container styling based on content type
- **Features**: Responsive grid layouts for different template types

### 3. Template Types

#### A. Text-Only Template
- **File**: `src/components/templates/TextOnlySingleChoiceTemplate.jsx`
- **Use Case**: Simple text options with radio buttons
- **Features**: Clean, minimal design with radio button selection

#### B. Text with Side Media Template
- **File**: `src/components/templates/SideMediaSingleChoiceTemplate.jsx`
- **Use Case**: Text options with small side images/videos
- **Features**: Side media display with radio button on the right

#### C. Image with Text Template
- **File**: `src/components/templates/ImageTextSingleChoiceTemplate.jsx`
- **Use Case**: Large images/videos with text labels
- **Features**: Image display with radio button in top-right corner

#### D. Image with Text and Side Media Template
- **File**: `src/components/templates/ImageTextSideMediaSingleChoiceTemplate.jsx`
- **Use Case**: Complex options with both main media and side media
- **Features**: Image display with side media and radio button

## Supported Data Formats

### New Format (Recommended)
```javascript
{
  choices: [
    {
      value: "1",
      label: "Option text",
      media_url: "image.jpg",           // Main image/video
      media_type: "image",              // "image" or "video"
      side_media_url: "icon.png",       // Side image/video
      side_media_type: "image"          // "image" or "video"
    }
  ]
}
```

### Legacy Format (Still Supported)
```javascript
{
  choices: [
    {
      value: "1",
      label: "Option text",
      image: "image.jpg",               // Main image
      video: "video.mp4",               // Main video
      sideImage: "icon.png",            // Side image
      sideVideo: "icon.mp4"             // Side video
    }
  ]
}
```

## Template Selection Logic

The system automatically determines the template based on these rules:

1. **Image with Text and Side Media**: Has both `media_url` AND `side_media_url`
2. **Image with Text**: Has `media_url` but no `side_media_url`
3. **Text with Side Media**: Has `side_media_url` but no `media_url`
4. **Text Only**: No media properties

## CSS Classes

### Template-Specific Classes
- `.text-only-radio-option`
- `.side-media-radio-option`
- `.image-text-radio-option`
- `.image-text-side-media-radio-option`

### Container Classes
- `.single-choice-text-only-container`
- `.single-choice-side-media-container`
- `.single-choice-image-text-container`
- `.single-choice-image-text-with-side-media-container`

## Key Features

### ✅ Radio Button Functionality
- All templates use radio buttons for single selection
- Consistent radio button styling across all templates
- Proper accessibility with labels and ARIA attributes

### ✅ Media Support
- Images and videos in both main and side positions
- Automatic media type detection
- Responsive media handling

### ✅ Responsive Design
- Grid layouts that adapt to screen size
- Mobile-friendly touch targets
- Flexible container widths

### ✅ Accessibility
- Proper form labels and IDs
- Keyboard navigation support
- Screen reader compatibility

### ✅ Consistent Styling
- Corporate design language
- Consistent color scheme (#3685c0 primary)
- Smooth transitions and hover effects

## Usage Example

```jsx
import SingleChoice from './components/SingleChoice';

const MyComponent = () => {
  const options = {
    choices: [
      {
        value: "1",
        label: "Text-only option",
      },
      {
        value: "2", 
        label: "Option with image",
        media_url: "image.jpg",
        media_type: "image"
      },
      {
        value: "3",
        label: "Option with side media",
        side_media_url: "icon.png",
        side_media_type: "image"
      }
    ]
  };

  const handleAnswer = (answer) => {
    console.log('Selected:', answer);
  };

  return (
    <SingleChoice
      options={options}
      onAnswer={handleAnswer}
      questionTitle="Select an option"
      questionText="Choose the best answer from the options below."
    />
  );
};
```

## Demo Component

A comprehensive demo is available at `src/components/SingleChoiceDemo.jsx` that showcases all template types with sample data.

## Migration Notes

- **Backward Compatible**: Existing SingleChoice usage will continue to work
- **Enhanced Functionality**: New template system provides more layout options
- **Consistent API**: Same props and callbacks as before
- **Performance**: Template system is optimized for minimal re-renders

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Responsive design for all screen sizes
- Graceful degradation for older browsers
