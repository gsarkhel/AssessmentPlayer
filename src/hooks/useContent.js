import { useState, useEffect, useCallback } from 'react';
import { contentManager } from '../utils/contentManager';

/**
 * React hook for using localized content
 * @param {string} initialLanguage - Initial language code
 * @returns {Object} Object containing content functions and language state
 */
export const useContent = (initialLanguage = 'en') => {
  // Normalize language code
  const normalizeLang = (lang) => {
    if (!lang) return 'en';
    return lang.toLowerCase().split('-')[0];
  };

  // Initialize with the provided language (normalized)
  const normalizedInitialLang = normalizeLang(initialLanguage);
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    contentManager.setLanguage(initialLanguage);
    return normalizedInitialLang;
  });
  const [direction, setDirection] = useState(() => contentManager.getDirection());

  // Update language when initialLanguage changes
  useEffect(() => {
    if (initialLanguage) {
      const normalizedLang = normalizeLang(initialLanguage);
      // Always update contentManager to ensure it's in sync
      contentManager.setLanguage(initialLanguage);
      // Update state if normalized language changed (triggers re-render)
      if (normalizedLang !== currentLanguage) {
        setCurrentLanguage(normalizedLang);
        setDirection(contentManager.getDirection());
      } else {
        // Even if normalized language is same, ensure direction is correct
        setDirection(contentManager.getDirection());
      }
    }
  }, [initialLanguage, currentLanguage]);

  // Function to get content for current language
  // Include currentLanguage in dependencies to ensure re-renders when language changes
  const get = useCallback((path, params = {}) => {
    return contentManager.get(path, params);
  }, [currentLanguage]);

  // Function to get content for specific language
  const getForLanguage = useCallback((language, path, params = {}) => {
    return contentManager.getForLanguage(language, path, params);
  }, []);

  // Function to change language
  const changeLanguage = useCallback((language) => {
    contentManager.setLanguage(language);
    setCurrentLanguage(language);
    setDirection(contentManager.getDirection());
  }, []);

  // Function to check if current language is RTL
  const isRTL = useCallback(() => {
    return contentManager.isRTL();
  }, []);

  // Function to get available languages
  const getAvailableLanguages = useCallback(() => {
    return contentManager.getAvailableLanguages();
  }, []);

  return {
    // Content functions
    get,
    getForLanguage,
    
    // Language state
    currentLanguage,
    direction,
    
    // Language functions
    changeLanguage,
    isRTL,
    getAvailableLanguages,
    
    // Convenience properties
    isRTL: isRTL(),
    dir: direction,
  };
};

export default useContent;
