import React, { useState } from 'react';
import SingleChoice from './SingleChoice';

const SingleChoiceDemo = () => {
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  // Test data for different template types
  const testOptions = {
    // Text-only options
    textOnly: {
      choices: [
        { value: '1', label: 'This is a text-only option 1' },
        { value: '2', label: 'This is a text-only option 2' },
        { value: '3', label: 'This is a text-only option 3' }
      ]
    },
    
    // Text with side media options
    textWithSideMedia: {
      choices: [
        { 
          value: '1', 
          label: 'Option with side image',
          side_media_url: 'hr.jpg',
          side_media_type: 'image'
        },
        { 
          value: '2', 
          label: 'Another option with side image',
          side_media_url: 'logo.png',
          side_media_type: 'image'
        }
      ]
    },
    
    // Image with text options
    imageWithText: {
      choices: [
        { 
          value: '1', 
          label: 'Image option 1',
          media_url: 'hr.jpg',
          media_type: 'image'
        },
        { 
          value: '2', 
          label: 'Image option 2',
          media_url: 'logo.png',
          media_type: 'image'
        }
      ]
    },
    
    // Image with text and side media options
    imageWithTextAndSideMedia: {
      choices: [
        { 
          value: '1', 
          label: 'Image with side media option 1',
          media_url: 'hr.jpg',
          media_type: 'image',
          side_media_url: 'logo.png',
          side_media_type: 'image'
        },
        { 
          value: '2', 
          label: 'Image with side media option 2',
          media_url: 'logo.png',
          media_type: 'image',
          side_media_url: 'hr.jpg',
          side_media_type: 'image'
        }
      ]
    }
  };

  const handleAnswer = (answer) => {
    setSelectedAnswer(answer);
    console.log('Selected answer:', answer);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1829px', margin: '0 auto' }}>
      <h1>SingleChoice Template System Demo</h1>
      
      <div style={{ marginBottom: '40px' }}>
        <h2>1. Text-Only Options</h2>
        <SingleChoice
          options={testOptions.textOnly}
          onAnswer={handleAnswer}
          questionTitle="Text-Only Question"
          questionText="Select one option from the text-only choices below."
        />
      </div>

      <div style={{ marginBottom: '40px' }}>
        <h2>2. Text with Side Media Options</h2>
        <SingleChoice
          options={testOptions.textWithSideMedia}
          onAnswer={handleAnswer}
          questionTitle="Text with Side Media Question"
          questionText="Select one option from the choices with side images below."
        />
      </div>

      <div style={{ marginBottom: '40px' }}>
        <h2>3. Image with Text Options</h2>
        <SingleChoice
          options={testOptions.imageWithText}
          onAnswer={handleAnswer}
          questionTitle="Image with Text Question"
          questionText="Select one option from the image choices below."
        />
      </div>

      <div style={{ marginBottom: '40px' }}>
        <h2>4. Image with Text and Side Media Options</h2>
        <SingleChoice
          options={testOptions.imageWithTextAndSideMedia}
          onAnswer={handleAnswer}
          questionTitle="Image with Text and Side Media Question"
          questionText="Select one option from the image choices with side media below."
        />
      </div>

      <div style={{ 
        padding: '20px', 
        backgroundColor: '#f0f0f0', 
        borderRadius: '8px',
        marginTop: '20px'
      }}>
        <h3>Selected Answer:</h3>
        <pre>{JSON.stringify(selectedAnswer, null, 2)}</pre>
      </div>
    </div>
  );
};

export default SingleChoiceDemo;
