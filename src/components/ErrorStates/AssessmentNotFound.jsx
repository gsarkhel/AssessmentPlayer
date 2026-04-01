import React from 'react';

/**
 * Component for displaying assessment not found error
 * @param {Object} props
 * @param {string} props.selectedLang - Selected language code
 */
const AssessmentNotFound = ({ selectedLang }) => {
  return (
    <div 
      className="fixed inset-0 flex items-center justify-center z-[9999]"
      style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        zIndex: 9999,
        overflow: 'auto'
      }}
    >
      <div 
        className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 flex flex-col items-center text-center"
        style={{
          position: 'relative',
          zIndex: 10000,
          transform: 'translateZ(0)',
          maxWidth: '28rem',
          margin: '0 auto',
          padding: '2rem',
          overflow: 'visible',  
          background: 'white'
        }}
        dir={selectedLang === 'ar' ? 'rtl' : 'ltr'}
      >
        <h2 
          className="text-2xl font-bold w-full text-center mb-4" 
          style={{ 
            fontFamily: 'ROBOTO_B',
            marginBottom: '1rem',
            lineHeight: '1.5'
          }}
        >
          {selectedLang === 'ar' ? 'التقييم غير موجود' : 'Assessment Not Found'}
        </h2>
        
        <p 
          className="text-gray-700 w-full text-center mb-6" 
          style={{ 
            fontFamily: 'ROBOTO_R',
            marginBottom: '1.5rem',
            paddingBottom: '0.5rem',
            lineHeight: '1.6',
            minHeight: 'auto'
          }}
        >
          {selectedLang === 'ar' 
            ? 'التقييم الذي تحاول الوصول إليه غير موجود أو تم حذفه.'
            : 'The assessment you are trying to access does not exist or has been deleted.'}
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
          className="close-button bg-red-600 hover:bg-red-700 text-white font-semibold rounded px-6 py-2 transition mx-auto"
          // className="close-button bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded px-6 py-2 transition mx-auto"
          style={{ 
            fontFamily: 'ROBOTO_M',
            marginTop: '0.5rem',
            minWidth: '120px',
            backgroundColor: 'rgb(215 0 16)',

            color: 'white',
            border: '1px solid #2C2C2C',
            borderRadius: '8px',
            fontSize: '16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0px 2px 9px rgba(0,0,0,0.04)',
          }}
        >
          {selectedLang === 'ar' ? 'إغلاق' : 'Close Window'}
        </button>
      </div>
    </div>
  );
};

export default AssessmentNotFound;











