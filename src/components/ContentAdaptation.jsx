import React, { useEffect, useState } from 'react';
import deviceDetector from '../utils/deviceDetection';
import { 
  calculateResponsiveValue, 
  calculateFontSize, 
  calculateSpacing,
  updateResponsiveElements,
  handleOrientationChange
} from '../utils/responsiveCalculations';
import { LazyImage, LazyVideo } from './LazyLoader';
import './LazyLoader.css';

// Content Adaptation Component
// Handles responsive content adaptation as described in the document
const ContentAdaptation = ({ children, config = {} }) => {
  const [deviceInfo, setDeviceInfo] = useState(deviceDetector.getAllInfo());
  const [responsiveValues, setResponsiveValues] = useState(deviceDetector.getResponsiveValues());

  useEffect(() => {
    // Initialize responsive elements
    updateResponsiveElements();

    // Setup event listeners
    const handleDeviceChange = () => {
      setDeviceInfo(deviceDetector.getAllInfo());
      setResponsiveValues(deviceDetector.getResponsiveValues());
      updateResponsiveElements();
    };

    const handleOrientationChangeEvent = () => {
      setDeviceInfo(deviceDetector.getAllInfo());
      setResponsiveValues(deviceDetector.getResponsiveValues());
      handleOrientationChange();
    };

    const handleResize = () => {
      setDeviceInfo(deviceDetector.getAllInfo());
      setResponsiveValues(deviceDetector.getResponsiveValues());
      updateResponsiveElements();
    };

    window.addEventListener('deviceChange', handleDeviceChange);
    window.addEventListener('orientationChange', handleOrientationChangeEvent);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('deviceChange', handleDeviceChange);
      window.removeEventListener('orientationChange', handleOrientationChangeEvent);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Calculate responsive styles based on device and content type
  const getResponsiveStyles = (contentType) => {
    const { deviceType, orientation } = deviceInfo;
    const { fontSize, spacing, containerWidth } = responsiveValues;

    const baseStyles = {
      fontSize: fontSize.base,
      lineHeight: 1.5,
      padding: spacing.md,
      margin: spacing.sm
    };

    // Content type specific adaptations
    switch (contentType) {
      case 'video':
        return {
          ...baseStyles,
          width: deviceType === 'mobile' ? '100%' : '85%',
          maxWidth: deviceType === 'mobile' ? '100%' : '800px',
          height: deviceType === 'mobile' ? 'auto' : 'auto',
          aspectRatio: '16/9'
        };

      case 'image':
        return {
          ...baseStyles,
          width: deviceType === 'mobile' ? '100%' : '60%',
          maxWidth: deviceType === 'mobile' ? '100%' : '600px',
          height: 'auto',
          objectFit: 'contain'
        };

      case 'text':
        return {
          ...baseStyles,
          fontSize: deviceType === 'mobile' ? fontSize.sm : fontSize.base,
          lineHeight: deviceType === 'mobile' ? 1.4 : 1.6,
          width: deviceType === 'mobile' ? '100%' : `${containerWidth.eightyFive}%`
        };

      case 'interactive':
        return {
          ...baseStyles,
          minHeight: deviceType === 'mobile' ? '44px' : '40px',
          minWidth: deviceType === 'mobile' ? '44px' : '40px',
          padding: deviceType === 'mobile' ? spacing.md : spacing.sm,
          fontSize: deviceType === 'mobile' ? fontSize.sm : fontSize.base
        };

      default:
        return baseStyles;
    }
  };

  // Get responsive classes based on device and content
  const getResponsiveClasses = (contentType) => {
    const { deviceType, orientation } = deviceInfo;
    
    let classes = `content-adaptation content-${contentType}`;
    
    // Device-specific classes
    classes += ` device-${deviceType}`;
    classes += ` orientation-${orientation.type}`;
    
    // Content-specific classes
    if (contentType === 'video') {
      classes += ' video-responsive';
    } else if (contentType === 'image') {
      classes += ' image-responsive';
    } else if (contentType === 'text') {
      classes += ' text-responsive';
    } else if (contentType === 'interactive') {
      classes += ' interactive-responsive';
    }
    
    // Touch device classes
    if (deviceDetector.isTouchDevice()) {
      classes += ' touch-device';
    }
    
    return classes;
  };

  return (
    <div 
      className="content-adaptation-wrapper"
      style={{
        '--device-type': deviceInfo.deviceType,
        '--orientation': deviceInfo.orientation.type,
        '--font-size-base': responsiveValues.fontSize.base,
        '--spacing-base': responsiveValues.spacing.md,
        '--container-width': responsiveValues.containerWidth.eightyFive
      }}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          const contentType = child.props.contentType || 'default';
          const responsiveStyles = getResponsiveStyles(contentType);
          const responsiveClasses = getResponsiveClasses(contentType);
          
          return React.cloneElement(child, {
            style: { ...child.props.style, ...responsiveStyles },
            className: `${child.props.className || ''} ${responsiveClasses}`.trim()
          });
        }
        return child;
      })}
    </div>
  );
};

// Video Player Component with Responsive Adaptation
export const ResponsiveVideo = ({ src, poster, controls = true, ...props }) => {
  const [deviceInfo] = useState(deviceDetector.getAllInfo());
  
  const videoStyles = {
    width: '100%',
    maxWidth: deviceInfo.deviceType === 'mobile' ? '100%' : '800px',
    height: 'auto',
    aspectRatio: '16/9',
    objectFit: 'contain'
  };

  return (
    <LazyVideo
      src={src}
      poster={poster}
      controls={controls}
      style={videoStyles}
      className="responsive-video"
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
      {...props}
    />
  );
};

// Responsive Image Component
export const ResponsiveImage = ({ src, alt, ...props }) => {
  const [deviceInfo] = useState(deviceDetector.getAllInfo());
  
  const imageStyles = {
    width: '100%',
    maxWidth: deviceInfo.deviceType === 'mobile' ? '100%' : '600px',
    height: 'auto',
    objectFit: 'contain'
  };

  return (
    <LazyImage
      src={src}
      alt={alt}
      style={imageStyles}
      className="responsive-image"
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
      {...props}
    />
  );
};

// Responsive Text Component
export const ResponsiveText = ({ children, variant = 'body', ...props }) => {
  const [deviceInfo] = useState(deviceDetector.getAllInfo());
  const [responsiveValues] = useState(deviceDetector.getResponsiveValues());
  
  const getTextStyles = () => {
    const { fontSize, spacing } = responsiveValues;
    
    const variants = {
      h1: {
        fontSize: deviceInfo.deviceType === 'mobile' ? fontSize.xl : fontSize['3xl'],
        lineHeight: 1.2,
        fontWeight: 'bold',
        marginBottom: spacing.md
      },
      h2: {
        fontSize: deviceInfo.deviceType === 'mobile' ? fontSize.lg : fontSize['2xl'],
        lineHeight: 1.3,
        fontWeight: 'bold',
        marginBottom: spacing.sm
      },
      h3: {
        fontSize: deviceInfo.deviceType === 'mobile' ? fontSize.base : fontSize.xl,
        lineHeight: 1.4,
        fontWeight: 'bold',
        marginBottom: spacing.sm
      },
      body: {
        fontSize: deviceInfo.deviceType === 'mobile' ? fontSize.sm : fontSize.base,
        lineHeight: deviceInfo.deviceType === 'mobile' ? 1.4 : 1.6,
        marginBottom: spacing.sm
      },
      caption: {
        fontSize: deviceInfo.deviceType === 'mobile' ? fontSize.xs : fontSize.sm,
        lineHeight: 1.3,
        color: 'var(--text-secondary)',
        marginBottom: spacing.xs
      }
    };
    
    return variants[variant] || variants.body;
  };

  const Component = variant.startsWith('h') ? variant : 'p';
  
  return (
    <Component
      style={getTextStyles()}
      className={`responsive-text text-${variant}`}
      {...props}
    >
      {children}
    </Component>
  );
};

// Responsive Interactive Element Component
export const ResponsiveInteractive = ({ children, type = 'button', ...props }) => {
  const [deviceInfo] = useState(deviceDetector.getAllInfo());
  const [responsiveValues] = useState(deviceDetector.getResponsiveValues());
  
  const interactiveStyles = {
    minHeight: deviceInfo.deviceType === 'mobile' ? '44px' : '40px',
    minWidth: deviceInfo.deviceType === 'mobile' ? '44px' : '40px',
    padding: deviceInfo.deviceType === 'mobile' ? responsiveValues.spacing.md : responsiveValues.spacing.sm,
    fontSize: deviceInfo.deviceType === 'mobile' ? responsiveValues.fontSize.sm : responsiveValues.fontSize.base,
    cursor: 'pointer',
    border: 'none',
    borderRadius: '4px',
    backgroundColor: 'var(--primary-color)',
    color: 'white',
    transition: 'all 0.2s ease'
  };

  return (
    <button
      type={type}
      style={interactiveStyles}
      className="responsive-interactive touch-friendly"
      {...props}
    >
      {children}
    </button>
  );
};

// Responsive Container Component
export const ResponsiveContainer = ({ children, size = 'main', ...props }) => {
  const [deviceInfo] = useState(deviceDetector.getAllInfo());
  const [responsiveValues] = useState(deviceDetector.getResponsiveValues());
  
  const getContainerStyles = () => {
    const { containerWidth, spacing } = responsiveValues;
    
    const sizes = {
      full: { width: '100%' },
      main: { 
        width: `${containerWidth.eightyFive}%`,
        maxWidth: deviceInfo.deviceType === 'mobile' ? '100%' : '1829px',
        margin: '0 auto',
        padding: spacing.md
      },
      sidebar: { 
        width: `${containerWidth.sixty}%`,
        padding: spacing.sm
      },
      content: { 
        width: `${containerWidth.eightyFive}%`,
        padding: spacing.md
      }
    };
    
    return sizes[size] || sizes.main;
  };

  return (
    <div
      style={getContainerStyles()}
      className={`responsive-container container-${size}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default ContentAdaptation;
