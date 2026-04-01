import React, { useState, useEffect, useRef } from "react";
import useContent from "../hooks/useContent";


const CustomDropdown = ({ 
  value, 
  onChange, 
  options = [], 
  placeholder, 
  disabled = false,
  className = "",
  id = "",
  style = {},
  isIncorrect = false,
  selectedLang = "en"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState('bottom');
  const [dropdownStyle, setDropdownStyle] = useState({});
  const [zIndex, setZIndex] = useState(1000);
  const {get} = useContent(selectedLang);
  
  // Use localized placeholder if none provided
  const displayPlaceholder = placeholder || get('labels.selectOption'); 
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const viewportWidth = window.innerWidth;
      const optionHeight = 44; // Height per option
      const minOptionsToShow = 4; // Minimum options to show
      const dropdownHeight = Math.min(176, Math.max(minOptionsToShow * optionHeight, options.length * optionHeight)); // At least 4 options
      
      // Generate a high z-index to ensure this dropdown appears on top
      const newZIndex = Math.max(10000, Date.now() % 100000);
      setZIndex(newZIndex);
      
      let position = 'bottom';
      let style = {};
      
      // Check if we're on mobile (viewport width < 768px)
      if (viewportWidth < 768) {
        // On mobile, use fixed positioning centered in viewport
        const dropdownWidth = Math.min(viewportWidth - 32, 300);
        const maxDropdownHeight = Math.min(viewportHeight - 120, Math.max(minOptionsToShow * optionHeight, options.length * optionHeight));
        
        style = {
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: `${dropdownWidth}px`,
          zIndex: newZIndex,
          maxHeight: `${maxDropdownHeight}px`,
          overflowY: 'auto',
          overflowX: 'hidden'
        };
        
        // Add viewport-constrained class for additional styling
        position = 'viewport-constrained';
      } else {
        // On desktop, use smart positioning with better boundary detection
        const spaceBelow = viewportHeight - rect.bottom;
        const spaceAbove = rect.top;
        const dropdownHeight = Math.min(200, Math.max(minOptionsToShow * optionHeight, options.length * optionHeight));
        
        // Check if dropdown would go off-screen and determine best position
        const wouldGoOffScreenBelow = rect.bottom + dropdownHeight > viewportHeight;
        const wouldGoOffScreenAbove = rect.top - dropdownHeight < 0;
        
        // Determine best position based on available space
        if (wouldGoOffScreenBelow && !wouldGoOffScreenAbove) {
          // Not enough space below, but enough space above - open upward
          position = 'top';
          style = {
            zIndex: newZIndex,
            maxHeight: `${Math.min(dropdownHeight, spaceAbove - 20)}px`
          };
        } else if (spaceBelow >= dropdownHeight || spaceBelow > spaceAbove) {
          // Enough space below or more space below than above - open downward
          position = 'bottom';
          style = {
            zIndex: newZIndex,
            maxHeight: `${Math.min(dropdownHeight, spaceBelow - 20)}px`
          };
        } else {
          // Default to top if both positions would go off-screen
          position = 'top';
          style = {
            zIndex: newZIndex,
            maxHeight: `${Math.min(dropdownHeight, spaceAbove - 20)}px`
          };
        }
        
        // Ensure dropdown doesn't go off-screen horizontally
        const dropdownWidth = rect.width;
        const spaceRight = viewportWidth - rect.left;
        const spaceLeft = rect.right;
        
        if (spaceRight < dropdownWidth) {
          style.right = '0';
          style.left = 'auto';
        } else if (spaceLeft < dropdownWidth) {
          style.left = '0';
          style.right = 'auto';
        }
      }
      
      setDropdownPosition(position);
      setDropdownStyle(style);
    }
  }, [isOpen, options.length]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div 
      className={`custom-dropdown ${isOpen ? 'open' : ''} ${className}`} 
      ref={dropdownRef} 
      style={{ ...style }}
    >
      <div 
        className={`custom-dropdown-trigger ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''} ${isIncorrect ? 'incorrect-answer' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        id={id}
      >
        <span className="custom-dropdown-value">
          {selectedOption ? selectedOption.label : displayPlaceholder}
        </span>
        <div className="custom-dropdown-arrow">▼</div>
      </div>
      
      {isOpen && (
        <div 
          className={`custom-dropdown-options ${dropdownPosition} viewport-constrained`}
          style={{
            ...dropdownStyle,
            zIndex: 999999 // Ensure extremely high z-index
          }}
        >
          {options.map((option) => (
            <div
              key={option.value}
              className={`custom-dropdown-option ${option.value === value ? 'selected' : ''}`}
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
