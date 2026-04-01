# Internationalization (i18n) System

This project includes a comprehensive internationalization system that supports multiple languages including English, Arabic, Spanish, French, Portuguese, and Russian.

## Supported Languages

- **en** - English (default)
- **ar** - Arabic (RTL support)
- **es** - Spanish
- **fr** - French
- **pt** - Portuguese
- **ru** - Russian

## File Structure

```
src/
├── content.json                    # Main content file with all translations
├── utils/
│   └── contentManager.js          # Content manager utility class
├── hooks/
│   └── useContent.js              # React hook for easy integration
└── INTERNATIONALIZATION_README.md  # This file
```

## Content Structure

The `content.json` file is organized into logical sections:

- **buttons** - Button text (Start, Next, Submit, etc.)
- **instructions** - User instructions and guidance text
- **labels** - Form labels and UI element text
- **messages** - System messages and notifications
- **titles** - Page and section titles
- **demo** - Demo-specific content
- **navigation** - Navigation-related text
- **status** - Status indicators and messages

## Usage

### 1. Basic Usage with React Hook

```jsx
import React from 'react';
import useContent from '../hooks/useContent';

function MyComponent() {
  const { get, currentLanguage, changeLanguage, isRTL, dir } = useContent('en');

  return (
    <div dir={dir}>
      <h1>{get('titles.assessmentTitle')}</h1>
      <button>{get('buttons.start')}</button>
      <p>{get('instructions.languageSelection')}</p>
      
      {/* Change language */}
      <button onClick={() => changeLanguage('ar')}>
        العربية
      </button>
      
      {/* Check if RTL */}
      {isRTL && <p>This is Arabic text</p>}
    </div>
  );
}
```

### 2. Using Content Manager Directly

```jsx
import { contentManager, getContent } from '../utils/contentManager';

// Set language
contentManager.setLanguage('es');

// Get content
const startButton = contentManager.get('buttons.start');
const welcomeMessage = getContent('messages.welcome');

// Get content with parameters
const questionCounter = getContent('messages.questionCounter', { 
  current: 5, 
  total: 20 
});
// Result: "Question 5 of 20"
```

### 3. Language Selection Component

```jsx
import React from 'react';
import useContent from '../hooks/useContent';

function LanguageSelector() {
  const { get, currentLanguage, changeLanguage, getAvailableLanguages } = useContent();

  return (
    <div>
      <label>{get('labels.language')}</label>
      <select 
        value={currentLanguage} 
        onChange={(e) => changeLanguage(e.target.value)}
      >
        {getAvailableLanguages().map(lang => (
          <option key={lang} value={lang}>
            {lang.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}
```

### 4. RTL Support for Arabic

```jsx
import React from 'react';
import useContent from '../hooks/useContent';

function ArabicComponent() {
  const { get, isRTL, dir } = useContent('ar');

  return (
    <div 
      dir={dir}
      style={{ 
        textAlign: isRTL ? 'right' : 'left',
        direction: dir 
      }}
    >
      <h1>{get('titles.assessmentTitle')}</h1>
      <p>{get('instructions.languageSelection')}</p>
    </div>
  );
}
```

## Content Paths

### Buttons
- `buttons.start` - Start button
- `buttons.begin` - Begin button
- `buttons.resume` - Resume button
- `buttons.next` - Next button
- `buttons.back` - Back button
- `buttons.submit` - Submit button
- `buttons.submitAnswer` - Submit Answer button
- `buttons.close` - Close button
- `buttons.retry` - Retry button
- `buttons.retryLogin` - Retry Login button

### Instructions
- `instructions.languageSelection` - Language selection instruction
- `instructions.selectLanguage` - Select language label
- `instructions.ojtWelcome` - OJT welcome message
- `instructions.questionInstructions.*` - Question type instructions

### Labels
- `labels.passScore` - Pass Score label
- `labels.attempts` - Attempts label
- `labels.timeLimit` - Time Limit label
- `labels.language` - Language label
- `labels.timeRemaining` - Time Remaining label

### Messages
- `messages.loading` - Loading message
- `messages.loggingIn` - Logging in message
- `messages.welcome` - Welcome message
- `messages.questionCounter` - Question counter with parameters

## Adding New Content

### 1. Add to content.json

```json
{
  "en": {
    "newSection": {
      "newKey": "New English text"
    }
  },
  "ar": {
    "newSection": {
      "newKey": "نص عربي جديد"
    }
  }
  // ... other languages
}
```

### 2. Use in Components

```jsx
const newText = get('newSection.newKey');
```

## Best Practices

### 1. Always Use the Hook in React Components

```jsx
// ✅ Good
const { get } = useContent('en');
const buttonText = get('buttons.start');

// ❌ Avoid
import { getContent } from '../utils/contentManager';
const buttonText = getContent('buttons.start');
```

### 2. Handle Missing Content Gracefully

The system will fall back to the path if content is missing:

```jsx
// If 'buttons.missingButton' doesn't exist, it returns 'buttons.missingButton'
const buttonText = get('buttons.missingButton');
```

### 3. Use Parameters for Dynamic Content

```jsx
// ✅ Good - Use parameters
const counter = get('messages.questionCounter', { current: 1, total: 10 });

// ❌ Avoid - Hardcoding numbers
const counter = get('messages.questionCounter');
```

### 4. RTL Support

Always check for RTL when dealing with Arabic:

```jsx
const { isRTL, dir } = useContent('ar');

return (
  <div 
    dir={dir}
    style={{ 
      textAlign: isRTL ? 'right' : 'left',
      direction: dir 
    }}
  >
    {/* Content */}
  </div>
);
```

## Migration Guide

### From Hardcoded Text

**Before:**
```jsx
<button>Start</button>
<p>Please select a language</p>
```

**After:**
```jsx
const { get } = useContent('en');

<button>{get('buttons.start')}</button>
<p>{get('instructions.languageSelection')}</p>
```

### From Existing Language State

**Before:**
```jsx
const [selectedLang, setSelectedLang] = useState('en');
const isRTL = selectedLang === 'ar';

return (
  <div dir={isRTL ? 'rtl' : 'ltr'}>
    {/* Content */}
  </div>
);
```

**After:**
```jsx
const { currentLanguage, isRTL, dir } = useContent('en');

return (
  <div dir={dir}>
    {/* Content */}
  </div>
);
```

## Troubleshooting

### Content Not Found
- Check the exact path in `content.json`
- Ensure the language exists
- Verify the path structure matches

### Language Not Changing
- Make sure `changeLanguage()` is called
- Check if the language code is supported
- Verify the component re-renders

### RTL Not Working
- Ensure Arabic language is selected
- Check if `dir` attribute is applied
- Verify CSS supports RTL

## Examples

See the following components for implementation examples:
- `LanguageSelection.jsx` - Language selection
- `StartPage.jsx` - Start page with localized content
- `AssessmentPage.jsx` - Assessment with RTL support
- `OJTPage.jsx` - OJT page with localized instructions
