# Template System

This directory contains the modular template system for multiple question types, designed to handle different types of questions with separate CSS management and responsive design.

## Multiple Choice Template System

The MultipleChoice component uses a modular template system for different types of multiple choice questions.

## Template Types

### 1. TextOnlyTemplate
- **Purpose**: Simple text-only multiple choice options
- **Features**: 
  - Clean text display
  - Check icon on selection
  - Responsive text sizing
  - Hover effects

### 2. SideMediaTemplate
- **Purpose**: Text options with side media (image/video)
- **Features**:
  - Text with small side media
  - Flexible layout
  - Media scaling
  - Responsive design

### 3. ImageTextTemplate
- **Purpose**: Large image/video with text below
- **Features**:
  - Full-width media display
  - Centered text below
  - Checkbox in top-right corner
  - Grid layout support

### 4. ImageTextSideMediaTemplate
- **Purpose**: Large image/video with text and side media
- **Features**:
  - Full-width media display
  - Text with small side media
  - Checkbox in top-right corner
  - 2x2 grid layout

## Container Management

### ContainerManager
- **Purpose**: Manages layout containers based on option types
- **Layouts**:
  - `text-only-container`: Simple vertical stack
  - `side-media-container`: Vertical stack with gaps
  - `image-text-container`: Responsive grid
  - `image-text-side-media-container`: 2x2 grid

## Question Layout Management

### QuestionLayoutTemplate
- **Purpose**: Manages the overall question layout with options and media panels
- **Features**:
  - Responsive layout for all question types
  - Automatic panel arrangement
  - Media handling (images and videos)
  - Question type-specific layouts

**CSS Classes**:
- `.question-layout`
- `.question-layout-matching`
- `.question-layout-multiple-choice`
- `.question-layout-ranking`
- `.options-panel`
- `.media-panel`

## Template Manager

### TemplateManager
- **Purpose**: Routes options to appropriate templates
- **Logic**: Determines option type and renders corresponding template
- **Types Detected**:
  - `text-only`
  - `text-with-side-media`
  - `image-with-text`
  - `image-with-text-and-side-media`

## CSS Structure

### MultipleChoice.css
- **Base Styles**: Common option styles and transitions
- **Template-Specific Styles**: Individual styles for each template type
- **Container Styles**: Layout management for different option types
- **Responsive Media Queries**: 
  - Large Desktop (1829px+)
  - Desktop (992px-1199px)
  - Tablet (768px-991px)
  - Mobile Large (576px-767px)
  - Mobile Small (up to 575px)
  - Extra Small Mobile (up to 375px)
- **Accessibility**: High contrast and reduced motion support
- **Print Styles**: Optimized for printing

### QuestionLayout.css
- **Layout Styles**: Overall question layout management
- **Panel Styles**: Options and media panel styling
- **Media Styles**: Image and video display
- **Question Type Styles**: Specific layouts for different question types
- **Responsive Media Queries**: Comprehensive responsive design
- **Accessibility**: Focus management and keyboard navigation
- **Loading States**: Media loading and error states

## Media Query Breakpoints

| Breakpoint | Description | Key Changes |
|------------|-------------|-------------|
| 1829px+ | Large Desktop | Larger fonts, more spacing, bigger media |
| 992px-1199px | Desktop | Standard desktop layout |
| 768px-991px | Tablet | Reduced spacing, smaller media |
| 576px-767px | Mobile Large | Single column grid, smaller fonts |
| Up to 575px | Mobile Small | Vertical layout, minimal spacing |
| Up to 375px | Extra Small | Compact layout, small fonts |

## Usage

```jsx
import MultipleChoice from './components/MultipleChoice';

// The component automatically detects option types and applies appropriate templates
<MultipleChoice 
  options={questionOptions}
  onAnswer={handleAnswer}
  multiple={false}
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

### Text with Side Media
```javascript
{
  label: "Option text",
  value: "option_value",
  side_media_url: "media_file.jpg",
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

### Image with Text and Side Media
```javascript
{
  label: "Option text",
  value: "option_value",
  media_url: "main_image.jpg",
  media_type: "image",
  side_media_url: "side_media.jpg",
  side_media_type: "image"
}
```

## Benefits

1. **Modularity**: Each template type is isolated and maintainable
2. **Responsive Design**: Comprehensive media query coverage
3. **Accessibility**: Built-in accessibility features
4. **Performance**: Optimized rendering with template routing
5. **Maintainability**: Clear separation of concerns
6. **Scalability**: Easy to add new template types

## Sequencing Template System

The Sequencing component uses a modular template system for different types of sequencing/ranking questions.

### Sequencing Template Types

1. **TextOnlySequencingTemplate**: Simple text-only sequencing options
2. **TextWithSideImageSequencingTemplate**: Text options with small side image/video
3. **ImageWithTextSequencingTemplate**: Large image/video options with text label

### Sequencing Template Manager

- **SequencingTemplateManager**: Routes options to appropriate templates based on media properties
- **Automatic Detection**: Determines template type based on option properties (media_url, side_media_url, etc.)

For detailed documentation, see [SequencingTemplatesREADME.md](./SequencingTemplatesREADME.md)

## File Structure

```
templates/
├── README.md
├── MultipleChoice.css
├── QuestionLayout.css
├── TemplateManager.jsx
├── ContainerManager.jsx
├── TextOnlyTemplate.jsx
├── SideMediaTemplate.jsx
├── ImageTextTemplate.jsx
├── ImageTextSideMediaTemplate.jsx
├── QuestionLayoutTemplate.jsx
├── SequencingTemplatesREADME.md
├── SequencingTemplates.css
├── SequencingTemplateManager.jsx
├── TextOnlySequencingTemplate.jsx
├── TextWithSideImageSequencingTemplate.jsx
├── ImageWithTextSequencingTemplate.jsx
└── SequencingTemplatesDemo.jsx
```
