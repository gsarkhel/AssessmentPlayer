# Lazy Loading Implementation

This document describes the comprehensive lazy loading system implemented across the assessment player application.

## Overview

The lazy loading system uses Intersection Observer API to efficiently load images and videos only when they come into the viewport, improving performance and reducing initial page load times.

## Components

### Core Lazy Loading Components

#### 1. LazyLoader.jsx
- **useLazyLoader Hook**: Provides intersection observer functionality
- **LazyImage Component**: Lazy loads images with loading states and error handling
- **LazyVideo Component**: Lazy loads videos with loading states and error handling
- **LazyContent Component**: Generic lazy loading wrapper for any content

#### 2. LazyLoader.css
- Loading spinner animations
- Placeholder and error state styles
- Responsive design support
- Dark mode and accessibility features

## Implementation Details

### Features
- **Intersection Observer**: Uses modern browser API for efficient viewport detection
- **Loading States**: Shows loading spinners while content loads
- **Error Handling**: Displays error messages when content fails to load
- **Placeholder Support**: Custom placeholders while content is not visible
- **Responsive Design**: Adapts to different screen sizes
- **Accessibility**: Supports screen readers and keyboard navigation
- **RTL Support**: Right-to-left language support
- **Performance Optimized**: Only loads content when needed

### Configuration Options
- `rootMargin`: Distance from viewport to trigger loading (default: '50px')
- `threshold`: Percentage of element visible to trigger loading (default: 0.1)
- `triggerOnce`: Whether to load content only once (default: true)
- `onLoad`: Callback when content loads successfully
- `onError`: Callback when content fails to load

## Updated Components

### 1. QuestionLayoutTemplate.jsx
- **Media Panel**: Lazy loads question images and videos
- **Placeholders**: Shows loading states with emoji indicators
- **Error States**: Displays error messages for failed loads

### 2. StartPage.jsx
- **Intro Media**: Lazy loads assessment introduction images/videos
- **Internationalization**: Supports localized loading messages
- **Responsive**: Adapts to different screen sizes

### 3. OJTTask.jsx
- **Task Media**: Lazy loads OJT task images and videos
- **Grid Layout**: Optimized for task list display
- **Error Handling**: Graceful fallbacks for failed media

### 4. ContentAdaptation.jsx
- **ResponsiveImage**: Enhanced with lazy loading
- **ResponsiveVideo**: Enhanced with lazy loading
- **Device Detection**: Adapts loading behavior based on device type

### 5. Template Components
- **SideMediaTemplate.jsx**: Lazy loads side media for options
- **ImageTextTemplate.jsx**: Lazy loads option images and videos
- **ImageWithTextSequencingTemplate.jsx**: Lazy loads sequencing media

## Usage Examples

### Basic Image Lazy Loading
```jsx
import { LazyImage } from './LazyLoader';

<LazyImage
  src="https://example.com/image.jpg"
  alt="Description"
  placeholder={<div>Loading...</div>}
  errorPlaceholder={<div>Failed to load</div>}
/>
```

### Basic Video Lazy Loading
```jsx
import { LazyVideo } from './LazyLoader';

<LazyVideo
  src="https://example.com/video.mp4"
  controls
  placeholder={<div>Loading video...</div>}
  errorPlaceholder={<div>Failed to load video</div>}
/>
```

### Custom Lazy Loading Hook
```jsx
import { useLazyLoader } from './LazyLoader';

const MyComponent = () => {
  const { elementRef, isVisible, hasLoaded, error } = useLazyLoader({
    rootMargin: '100px',
    threshold: 0.5,
    onLoad: () => console.log('Content loaded'),
    onError: (err) => console.error('Load failed:', err)
  });

  return (
    <div ref={elementRef}>
      {isVisible && <ExpensiveComponent />}
    </div>
  );
};
```

## Performance Benefits

1. **Reduced Initial Load Time**: Only loads visible content
2. **Bandwidth Savings**: Doesn't load off-screen media
3. **Better User Experience**: Faster page interactions
4. **Mobile Optimization**: Especially beneficial on slower connections
5. **Memory Efficiency**: Reduces memory usage for large media files

## Browser Support

- **Modern Browsers**: Full support with Intersection Observer
- **Fallback**: Graceful degradation for older browsers
- **Progressive Enhancement**: Works without JavaScript (loads normally)

## Accessibility Features

- **Screen Reader Support**: Proper ARIA labels and descriptions
- **Keyboard Navigation**: Focus management for interactive elements
- **High Contrast Mode**: Enhanced visibility in high contrast mode
- **Reduced Motion**: Respects user's motion preferences

## Internationalization

- **RTL Support**: Right-to-left language support
- **Localized Messages**: Loading and error messages in user's language
- **Cultural Adaptations**: Emoji and text appropriate for different cultures

## Testing

The lazy loading system has been tested across:
- Different device types (mobile, tablet, desktop)
- Various screen orientations
- Different network conditions
- Multiple browsers
- Accessibility tools

## Future Enhancements

1. **Preloading**: Smart preloading of likely-to-be-viewed content
2. **Progressive Loading**: Load lower quality first, then high quality
3. **Caching**: Browser caching optimization
4. **Analytics**: Track loading performance metrics
5. **A/B Testing**: Compare lazy vs non-lazy loading performance

## Maintenance

- **Regular Updates**: Keep Intersection Observer polyfills updated
- **Performance Monitoring**: Track loading performance metrics
- **User Feedback**: Monitor user experience with lazy loading
- **Browser Compatibility**: Test with new browser versions

## Troubleshooting

### Common Issues
1. **Content Not Loading**: Check network connection and URL validity
2. **Loading States Stuck**: Verify Intersection Observer support
3. **Performance Issues**: Adjust rootMargin and threshold values
4. **Accessibility Problems**: Ensure proper ARIA labels

### Debug Mode
Enable debug logging by setting `window.LAZY_LOADER_DEBUG = true` in console.

## Conclusion

The lazy loading implementation provides a comprehensive solution for optimizing media loading across the assessment player application. It improves performance, enhances user experience, and maintains accessibility standards while supporting internationalization and responsive design.
