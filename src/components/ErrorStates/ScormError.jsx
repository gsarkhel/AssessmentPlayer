import React from 'react';

/**
 * Component for displaying SCORM not available error
 * @param {Object} props
 * @param {Function} props.get - Content translation function
 * @param {string} props.selectedLang - Selected language code
 */
const ScormError = ({ get, selectedLang }) => {
  return (
    <div className="flex items-center justify-center min-h-[400px] p-4">
      <div 
        className="bg-white rounded-xl shadow-lg p-8 max-w-lg w-full text-center"
        dir={selectedLang === 'ar' ? 'rtl' : 'ltr'}
      >
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          {get('messages.scormNotAvailable') || 'SCORM Not Available'}
        </h2>
        <p className="text-gray-700 mb-6">
          {get('messages.scormNotAvailableDescription') || 
           'Unable to connect to SCORM. User data is required from SCORM to proceed with this assessment.'}
        </p>
        <button
          onClick={() => {
            window.top.postMessage({
              type: "exit",
            }, "*");
            if (window.top !== window.self) {
              window.top.close();
            }
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-6 py-2 transition-colors"
        >
          {get('buttons.closeWindow') || 'Close Window'}
        </button>
      </div>
    </div>
  );
};

export default ScormError;


















