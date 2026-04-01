/**
 * Environment configuration
 * All API URLs and base URLs are configured here using environment variables
 */

// Base API URL - defaults to production if not set
// export const API_BASE_URL = 'https://staging-lms.wabtecassessmentengine.com';
export const API_BASE_URL = 'https://lms.wabtecassessmentengine.com'; // prod base url

// API endpoints
export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/api/login`,
  ASSESSMENTS: `${API_BASE_URL}/api/assessments`,
  ATTEMPTS: `${API_BASE_URL}/api/attempts`,
  MEDIA_STREAM: `${API_BASE_URL}/api/media/stream`,
  LANGUAGES: `${API_BASE_URL}/api/languages`,//
  OJT_TASKLISTS: `${API_BASE_URL}/api/ojt-tasklists`,
  OJT_TASKS: `${API_BASE_URL}/api/ojt-tasks`,
};

// Helper function to get media stream URL
export const getMediaStreamUrl = (mediaName) => {
  if (!mediaName) return '';
  if (mediaName.startsWith('http')) return mediaName;
  return `${API_ENDPOINTS.MEDIA_STREAM}/${mediaName}`;
};

// Export individual endpoints for convenience
export const {
  LOGIN,
  ASSESSMENTS,
  ATTEMPTS,
  MEDIA_STREAM,
  OJT_TASKLISTS,
  OJT_TASKS,
} = API_ENDPOINTS;

