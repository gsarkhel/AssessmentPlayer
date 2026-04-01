# Dropdown Matching Template

A React component for creating dropdown-based matching questions where users match images with text options using dropdown menus.

## Features

- **Flexible Image Layout**: Displays any number of images in a responsive grid layout
- **Dropdown Matching**: Each image has a dropdown menu with matching options
- **Responsive Design**: Adapts to different screen sizes and number of images
- **RTL Support**: Supports right-to-left languages (Arabic)
- **View Answer Mode**: Can display saved answers in read-only mode
- **Modern UI**: Clean, modern design with hover effects and smooth transitions

## Usage

### Basic Usage

```jsx
import DropdownMatchingTemplate from './components/DropdownMatchingTemplate';

const options = {
  choices: [
    // Images (flow diagrams, charts, etc.)
    {
      id: 'image_1',
      media_url: 'https://example.com/image1.jpg',
      label: 'Process Flow 1',
      description: 'Description of the first process'
    },
    {
      id: 'image_2',
      media_url: 'https://example.com/image2.jpg',
      label: 'Process Flow 2',
      description: 'Description of the second process'
    },
    {
      id: 'image_3',
      media_url: 'https://example.com/image3.jpg',
      label: 'Process Flow 3',
      description: 'Description of the third process'
    }
    // Dropdown options are automatically generated from image labels
  ]
};

function MyComponent() {
  const handleAnswer = (answer) => {
    console.log('User selections:', answer);
  };

  return (
    <DropdownMatchingTemplate
      options={options}
      onAnswer={handleAnswer}
      viewAnswerClick={false}
      userAnswer={null}
    />
  );
}
```

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `options` | Object | Yes | Contains the choices array with images and dropdown options |
| `onAnswer` | Function | No | Callback function called when user makes selections |
| `viewAnswerClick` | Boolean | No | If true, component displays in read-only mode |
| `userAnswer` | Object | No | Previously saved user selections |

### Data Structure

The `options.choices` array should contain only images. Dropdown options are automatically generated from image labels.

#### Images (Items with media)
```javascript
{
  id: 'unique_id',
  media_url: 'https://example.com/image.jpg', // or media_url
  media_type: 'image', // optional: 'image' or 'video'
  label: 'Image Title', // This becomes a dropdown option
  description: 'Image description'
}
```

#### Dropdown Options (Auto-generated)
Dropdown options are automatically created from the `label` property of each image:
```javascript
// Automatically generated from image labels
{
  value: 'image_0',
  label: 'Image Label 1'
}
```

### Answer Format

The component returns answers in this format:

```javascript
{
  image_0: 'option_value_1',
  image_1: 'option_value_2', 
  image_2: 'option_value_3',
  // ... more images as needed
}
```

Where:
- `image_0`, `image_1`, `image_2`, etc. correspond to the images in order
- Values are the `value` property of the selected dropdown options

## Styling

The component uses CSS classes that can be customized:

- `.dropdown-matching-container` - Main container
- `.dropdown-matching-grid` - Grid layout for cards
- `.dropdown-matching-card` - Individual card container
- `.dropdown-matching-image` - Image container
- `.dropdown-matching-select` - Dropdown container
- `.matching-dropdown` - Dropdown select element
- `.dropdown-arrow` - Custom dropdown arrow

## Responsive Breakpoints

- **Desktop**: Multiple cards per row (auto-fit grid)
- **Tablet (≤768px)**: 1-2 cards per row
- **Mobile (≤480px)**: 1 card per row with optimized spacing

## RTL Support

The component automatically supports right-to-left languages when the parent element has `dir="rtl"` attribute.

## Demo

See `DropdownMatchingDemo.jsx` for a complete working example with sample data.

## Browser Support

- Modern browsers with CSS Grid support
- IE11+ (with polyfills for CSS Grid)

## Dependencies

- React 16.8+ (for hooks)
- No external dependencies required
