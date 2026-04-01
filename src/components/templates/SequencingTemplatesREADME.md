# Sequencing Template System

This directory contains the modular template system for the Sequencing component, designed to handle different types of sequencing/ranking questions with separate CSS management and responsive design.

## Template Types

### 1. TextOnlySequencingTemplate
- **Purpose**: Simple text-only sequencing options
- **Features**: 
  - Clean text display with drag handle
  - Minimal layout for text-only content
  - RTL support for Arabic language
  - Responsive design

### 2. TextWithSideImageSequencingTemplate
- **Purpose**: Text options with small side image/video
- **Features**:
  - Text with small side media thumbnail
  - Clickable side image for popup view
  - Flexible layout
  - Media scaling and hover effects
  - Responsive design

### 3. ImageWithTextSequencingTemplate
- **Purpose**: Large image/video options with text label
- **Features**:
  - Prominent image display
  - Text label below or beside image
  - Clickable main image for popup view
  - Larger media display for image-based ranking
  - Responsive grid layout

## Template Manager

### SequencingTemplateManager
- **Purpose**: Routes options to appropriate templates
- **Logic**: Determines option type and renders corresponding template
- **Types Detected**:
  - `text-only`: Simple text options
  - `text-with-side-image`: Text with side media
  - `image-with-text`: Large image with text

## CSS Structure

### SequencingTemplates.css
- **Base Styles**: Common option styles and transitions
- **Template-Specific Styles**: Individual styles for each template type
- **Responsive Media Queries**: 
  - Large Desktop (1829px+)
  - Desktop (992px-1199px)
  - Tablet (768px-991px)
  - Mobile Large (576px-767px)
  - Mobile Small (up to 575px)
  - Extra Small Mobile (up to 375px)
- **Accessibility**: High contrast and reduced motion support
- **RTL Support**: Right-to-left layout for Arabic
- **Print Styles**: Optimized for printing
- **Dark Mode**: Automatic dark mode support

## Media Query Breakpoints

| Breakpoint | Description | Key Changes |
|------------|-------------|-------------|
| 1829px+ | Large Desktop | Larger fonts, more spacing, bigger media |
| 992px-1199px | Desktop | Standard desktop layout |
| 768px-991px | Tablet | Reduced spacing, smaller media |
| 576px-767px | Mobile Large | Single column, smaller fonts |
| Up to 575px | Mobile Small | Vertical layout, minimal spacing |
| Up to 375px | Extra Small | Compact layout, small fonts |

## Usage

```jsx
import Sequencing from './components/Sequencing';

// The component automatically detects option types and applies appropriate templates
<Sequencing 
  options={questionOptions}
  onAnswer={handleAnswer}
  language="en" // or "ar" for Arabic
/>
```

## Option Format

### Text Only
```javascript
{
  label: "Option text",
  value: "option_value"
}
```

### Text with Side Image
```javascript
{
  label: "Option text",
  value: "option_value",
  side_media_url: "side_image.jpg",
  side_media_type: "image" // or "video"
}
```

### Image with Text
```javascript
{
  label: "Option text",
  value: "option_value",
  media_url: "main_image.jpg",
  media_type: "image" // or "video"
}
```

## Template Detection Logic

The system automatically detects the template type based on the option properties:

1. **Image with Text**: If `media_url` is present
2. **Text with Side Image**: If `side_media_url` or `image` is present
3. **Text Only**: Default fallback

## Features

### Drag and Drop
- Smooth drag and drop functionality
- Visual feedback during dragging
- Disabled during answer review mode

### Image Popup
- Clickable images open in modal popup
- Support for both images and videos
- Keyboard navigation (Escape to close)
- Touch-friendly interactions

### Responsive Design
- Adapts to all screen sizes
- Optimized for mobile devices
- Touch-friendly interactions
- Maintains usability across devices

### Accessibility
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support
- Reduced motion support
- Focus management

### RTL Support
- Automatic right-to-left layout for Arabic
- Proper text alignment
- Correct icon and image positioning

## File Structure

```
templates/
├── SequencingTemplatesREADME.md
├── SequencingTemplates.css
├── SequencingTemplateManager.jsx
├── TextOnlySequencingTemplate.jsx
├── TextWithSideImageSequencingTemplate.jsx
└── ImageWithTextSequencingTemplate.jsx
```

## Benefits

1. **Modularity**: Each template type is isolated and maintainable
2. **Responsive Design**: Comprehensive media query coverage
3. **Accessibility**: Built-in accessibility features
4. **Performance**: Optimized rendering with template routing
5. **Maintainability**: Clear separation of concerns
6. **Scalability**: Easy to add new template types
7. **RTL Support**: Full Arabic language support
8. **Touch Friendly**: Optimized for mobile devices

## Integration

The sequencing templates integrate seamlessly with the existing question layout system and can be used with:

- QuestionLayoutTemplate for overall layout management
- ContainerManager for layout containers
- Existing popup and modal systems
- Language selection and RTL support
- Answer tracking and validation systems
