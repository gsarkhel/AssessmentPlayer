import React from 'react';

/**
 * Component for displaying loading state while fetching user data
 * @param {Object} props
 * @param {Function} props.get - Content translation function
 */
const LoadingUserData = ({ get }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-lg font-medium text-gray-700 mb-2">
          {get('messages.fetchingUserData') || 'Fetching user data...'}
        </p>
        <p className="text-sm text-gray-500">
          {get('messages.pleaseWait') || 'Please wait while we retrieve your information from SCORM.'}
        </p>
      </div>
    </div>
  );
};

export default LoadingUserData;


















