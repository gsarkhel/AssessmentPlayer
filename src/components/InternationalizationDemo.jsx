import React, { useState } from 'react';
import useContent from '../hooks/useContent';

export default function InternationalizationDemo() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const { get, isRTL, dir, getAvailableLanguages } = useContent(selectedLanguage);

  const mockAssessment = {
    title: "Sample Assessment",
    description: "This is a sample assessment description",
    pass_score_percentage: 80,
    attempt_limit: 3,
    time_limit_minutes: 30,
    is_graded: true
  };

  return (
    <div 
      style={{ 
        padding: '20px', 
        maxWidth: '1829px', 
        margin: '0 auto',
        direction: dir,
        textAlign: isRTL ? 'right' : 'left'
      }}
    >
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        Internationalization Demo - StartPage Content
      </h1>

      {/* Language Selector */}
      <div style={{ 
        marginBottom: '30px', 
        padding: '20px', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        border: '1px solid #e9ecef'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#333' }}>
          {get('labels.language')}: {selectedLanguage.toUpperCase()}
        </h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {getAvailableLanguages().map(lang => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedLanguage === lang ? '#3685c0' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
        <p style={{ margin: '10px 0 0 0', fontSize: '14px', color: '#666' }}>
          <strong>Direction:</strong> {dir} {isRTL && '(RTL)'}
        </p>
      </div>

      {/* Content Preview */}
      <div style={{ 
        marginBottom: '30px', 
        padding: '20px', 
        backgroundColor: '#e7f3ff', 
        borderRadius: '8px',
        border: '1px solid #b3d9ff'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#2d6da3' }}>
          Content Preview for {selectedLanguage.toUpperCase()}
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {/* Buttons */}
          <div>
            <h4>Buttons</h4>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li><strong>Start:</strong> {get('buttons.start')}</li>
              <li><strong>Begin:</strong> {get('buttons.begin')}</li>
              <li><strong>Next:</strong> {get('buttons.next')}</li>
              <li><strong>Submit:</strong> {get('buttons.submit')}</li>
            </ul>
          </div>

          {/* Labels */}
          <div>
            <h4>Labels</h4>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li><strong>Pass Score:</strong> {get('labels.passScore')}</li>
              <li><strong>Attempts:</strong> {get('labels.attempts')}</li>
              <li><strong>Time Limit:</strong> {get('labels.timeLimit')}</li>
              <li><strong>Language:</strong> {get('labels.language')}</li>
              <li><strong>Assessment Info:</strong> {get('labels.assessmentInfo')}</li>
            </ul>
          </div>

          {/* Messages */}
          <div>
            <h4>Messages</h4>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li><strong>Welcome:</strong> {get('messages.welcome')}</li>
              <li><strong>Assessment Info:</strong> {get('messages.assessmentInfo')}</li>
              <li><strong>No Attempts Left:</strong> {get('messages.noAttemptsLeft')}</li>
              <li><strong>Video Not Supported:</strong> {get('messages.videoNotSupported')}</li>
            </ul>
          </div>

          {/* Titles */}
          <div>
            <h4>Titles</h4>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li><strong>Assessment Title:</strong> {get('titles.assessmentTitle')}</li>
              <li><strong>Language Selection:</strong> {get('titles.languageSelection')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Simulated StartPage Content */}
      <div style={{ 
        padding: '20px', 
        backgroundColor: 'white', 
        borderRadius: '8px',
        border: '1px solid #e9ecef',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>
          Simulated StartPage Content
        </h3>
        
        {/* Header */}
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '6px',
          marginBottom: '15px'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#495057' }}>
            {get('titles.assessmentTitle')}
          </h4>
          <p style={{ margin: 0, color: '#6c757d', fontSize: '14px' }}>
            {get('messages.assessmentInfo')}
          </p>
        </div>

        {/* Assessment Details */}
        <div style={{ 
          padding: '15px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '6px',
          marginBottom: '15px'
        }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#495057' }}>
            {get('labels.assessmentInfo')}
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            <div style={{ 
              padding: '10px', 
              backgroundColor: 'white', 
              borderRadius: '4px',
              border: '1px solid #dee2e6'
            }}>
              <span style={{ color: '#6c757d', fontSize: '12px' }}>{get('labels.passScore')}</span>
              <div style={{ color: '#059669', fontWeight: 'bold' }}>80%</div>
            </div>
            <div style={{ 
              padding: '10px', 
              backgroundColor: 'white', 
              borderRadius: '4px',
              border: '1px solid #dee2e6'
            }}>
              <span style={{ color: '#6c757d', fontSize: '12px' }}>{get('labels.attempts')}</span>
              <div style={{ color: '#d97706', fontWeight: 'bold' }}>0/3</div>
            </div>
            <div style={{ 
              padding: '10px', 
              backgroundColor: 'white', 
              borderRadius: '4px',
              border: '1px solid #dee2e6'
            }}>
              <span style={{ color: '#6c757d', fontSize: '12px' }}>{get('labels.timeLimit')}</span>
              <div style={{ color: '#3685c0', fontWeight: 'bold' }}>30m</div>
            </div>
            <div style={{ 
              padding: '10px', 
              backgroundColor: 'white', 
              borderRadius: '4px',
              border: '1px solid #dee2e6'
            }}>
              <span style={{ color: '#6c757d', fontSize: '12px' }}>{get('labels.language')}</span>
              <div style={{ color: '#2563eb', fontWeight: 'bold' }}>{selectedLanguage.toUpperCase()}</div>
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div style={{ textAlign: 'center' }}>
          <button style={{
            padding: '12px 24px',
            backgroundColor: '#3685c0',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}>
            {get('buttons.start')}
          </button>
        </div>
      </div>

      {/* Instructions */}
      <div style={{ 
        marginTop: '30px', 
        padding: '20px', 
        backgroundColor: '#fff3cd', 
        borderRadius: '8px',
        border: '1px solid #ffeaa7'
      }}>
        <h4 style={{ margin: '0 0 15px 0', color: '#856404' }}>How It Works</h4>
        <ol style={{ margin: 0, paddingLeft: '20px', color: '#856404' }}>
          <li>Select a language using the buttons above</li>
          <li>All content automatically updates to the selected language</li>
          <li>RTL (right-to-left) layout is automatically applied for Arabic</li>
          <li>Content is pulled from the centralized <code>content.json</code> file</li>
          <li>No hardcoded text - everything is internationalized</li>
        </ol>
      </div>
    </div>
  );
}
