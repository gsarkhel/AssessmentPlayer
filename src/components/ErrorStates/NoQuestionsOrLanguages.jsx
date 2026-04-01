import React from 'react';

/**
 * Component for displaying error when assessment has no questions or languages
 * @param {Object} props
 * @param {Function} props.get - Content translation function
 * @param {string} props.selectedLang - Selected language code
 * @param {Object} props.allData - Assessment data
 * @param {string} props.assessmentID - Assessment ID
 */
const NoQuestionsOrLanguages = ({ get, selectedLang, allData, assessmentID }) => {
  return (
    <div 
      className="absolute inset-0 w-full h-full bg-gray-100 flex items-center justify-center z-50 cursor-pointer"
      onClick={() => {
        window.top.postMessage({
          type: "exit",
        }, "*");
        if (window.top !== window.self) {
          window.top.close();
        }
      }}
      dir={selectedLang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col items-center justify-center w-full h-full p-4">
        {/* Large X Icon */}
        <div className="w-32 h-32 bg-gray-300 rounded-full flex items-center justify-center mb-6">
          <svg className="w-16 h-16 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        
        {/* Error Message */}
        <div className="text-center max-w-md px-4">
          <p className="text-lg font-medium text-gray-800 mb-4">
            {(!allData.languages || allData.languages.length === 0) && 
              get('messages.noLanguagesConfigured')
            }
            {(!allData.questions || allData.questions.length === 0) && 
              get('messages.noQuestionsAdded')
            }
          </p>
          
          {/* Assessment Details */}
          <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
            <div className="mb-3">
              <span className="text-sm font-medium text-gray-600">
                {get('messages.assessmentName')}
              </span>
              <p className="text-base font-semibold text-gray-800 mt-1">
                {allData.title || 'N/A'}
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600">
                {get('messages.assessmentId')}
              </span>
              <p className="text-base font-mono text-gray-800 mt-1">
                {allData.id || assessmentID}
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-600">
            {get('messages.clickAnywhereToClose')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default NoQuestionsOrLanguages;


















