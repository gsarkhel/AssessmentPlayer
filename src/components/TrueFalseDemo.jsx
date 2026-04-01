import React, { useState } from 'react';
import SingleChoice from './SingleChoice';

export default function TrueFalseDemo() {
  const [submittedAnswer, setSubmittedAnswer] = useState(null);

  const trueFalseQuestion = {
    choices: [
      { label: "True", value: "true" },
      { label: "False", value: "false" }
    ]
  };

  const handleSubmit = (answer) => {
    setSubmittedAnswer(answer);
    alert(`Submitted: ${answer.label}`);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        True/False Question Demo
      </h1>
      
      <SingleChoice
        options={trueFalseQuestion}
        questionTitle="True or False Question"
        questionText="The horse is a wild animal."
        instructionText="(True or False)"
        noteText="Select the correct answer and click Submit."
        onAnswer={(answer) => console.log('Selected:', answer)}
        onSubmit={handleSubmit}
        submitButtonText="Submit Answer"
        showSubmitButton={true}
        questionType="TrueFalse"
      />

      {submittedAnswer && (
        <div style={{ 
          marginTop: '30px', 
          padding: '20px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Submitted Answer:</h3>
          <p style={{ margin: '0', fontSize: '1.1rem', color: '#666' }}>
            You selected: <strong>{submittedAnswer.label}</strong>
          </p>
        </div>
      )}

      <div style={{ 
        marginTop: '30px', 
        padding: '20px', 
        backgroundColor: '#e3f2fd', 
        borderRadius: '8px',
        border: '1px solid #2196f3'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>Design Features:</h3>
        <ul style={{ margin: '0', paddingLeft: '20px', color: '#1976d2' }}>
          <li>Simple radio buttons without background colors</li>
          <li>No gray boxes or containers</li>
          <li>Clean, minimal design</li>
          <li>Horizontal layout for True/False options</li>
          <li>Responsive design that stacks vertically on mobile</li>
          <li>Subtle hover effects</li>
        </ul>
      </div>
    </div>
  );
}
