import contentData from '../content.json';

/**
 * Content Manager for internationalization
 * Provides easy access to localized content based on language
 */
export class ContentManager {
  constructor() {
    this.content = contentData;
    this.currentLanguage = 'en'; // Default language
  }

  /**
   * Set the current language
   * @param {string} language - Language code (en, ar, es, fr, pt, ru)
   */
  setLanguage(language) {
    if (!language) {
      this.currentLanguage = 'en';
      return;
    }
    
    // Normalize language code (lowercase, handle cases like 'fr-FR' -> 'fr')
    const normalizedLang = language.toLowerCase().split('-')[0];
    
    if (this.content[normalizedLang]) {
      this.currentLanguage = normalizedLang;
    } else {
      console.warn(`Language "${language}" (normalized: "${normalizedLang}") not found in content.json, falling back to English`);
      this.currentLanguage = 'en';
    }
  }

  /**
   * Get content for the current language
   * @param {string} path - Dot-separated path to the content (e.g., 'buttons.start')
   * @param {Object} params - Parameters to replace in the content (e.g., {current: 1, total: 10})
   * @returns {string} Localized content
   */
  get(path, params = {}) {
    const keys = path.split('.');
    let value = this.content[this.currentLanguage];

    // Navigate to the nested value
    for (const key of keys) {
      if (value && value[key] !== undefined) {
        value = value[key];
      } else {
        console.warn(`Content path "${path}" not found for language "${this.currentLanguage}"`);
        return path; // Return the path as fallback
      }
    }

    // Replace parameters in the content
    if (typeof value === 'string' && Object.keys(params).length > 0) {
      return value.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param] !== undefined ? params[param] : match;
      });
    }

    return value;
  }

  /**
   * Get content for a specific language
   * @param {string} language - Language code
   * @param {string} path - Dot-separated path to the content
   * @param {Object} params - Parameters to replace in the content
   * @returns {string} Localized content
   */
  getForLanguage(language, path, params = {}) {
    const originalLanguage = this.currentLanguage;
    this.setLanguage(language);
    const result = this.get(path, params);
    this.setLanguage(originalLanguage);
    return result;
  }

  /**
   * Get all available languages
   * @returns {string[]} Array of available language codes
   */
  getAvailableLanguages() {
    return Object.keys(this.content);
  }

  /**
   * Get current language
   * @returns {string} Current language code
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  /**
   * Check if a language is RTL (right-to-left)
   * @param {string} language - Language code
   * @returns {boolean} True if language is RTL
   */
  isRTL(language = null) {
    const lang = language || this.currentLanguage;
    return lang === 'ar';
  }

  /**
   * Get direction for current language
   * @returns {string} 'rtl' or 'ltr'
   */
  getDirection() {
    return this.isRTL() ? 'rtl' : 'ltr';
  }
}

// Create a singleton instance
export const contentManager = new ContentManager();

// Export commonly used functions for convenience
export const getContent = (path, params) => contentManager.get(path, params);
export const setLanguage = (language) => contentManager.setLanguage(language);
export const getCurrentLanguage = () => contentManager.getCurrentLanguage();
export const isRTL = (language) => contentManager.isRTL(language);
export const getDirection = () => contentManager.getDirection();

export default contentManager;
