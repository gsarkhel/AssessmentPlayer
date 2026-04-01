import React, { useState, useEffect } from 'react';

const SatisfactionScale = ({ options, onAnswer, viewAnswerClick, userAnswer, correctAnswer = null, questionType = "LikertScale" }) => {
  const [selectedValue, setSelectedValue] = useState(null);

  /*
    When the component is rendered in "view answer" mode (viewAnswerClick === true),
    we want to show the answer previously selected by the user and prevent further
    interaction. Whenever either `viewAnswerClick` or `userAnswer` changes we
    sync the local `selectedValue` state accordingly.
  */
  useEffect(() => {
    if (viewAnswerClick) {
      setSelectedValue(userAnswer ?? null);
    }
  }, [viewAnswerClick, userAnswer]);

  // const getColor = (index) => {
  //   const colors = ['#e53935', '#ff7043', '#ffca28', '#9ccc65', '#43a047'];
  //   return colors[index] || '#ccc';
  // };
  const getColor = (index, total) => {
    // Generate hue from red (0) to green (120)
    const hue = (index / (total - 1)) * 120;
    return `hsl(${hue}, 70%, 50%)`;
  };

  // Check if user's answer is incorrect
  const isUserAnswerIncorrect = () => {
    if (!viewAnswerClick || !userAnswer || !correctAnswer) return false;
    
    try {
      // For LikertScale, compare the numeric value directly
      const userAnswerValue = Number(userAnswer) + 1;
      const correctAnswerValue = Number(correctAnswer);
      return userAnswerValue !== correctAnswerValue;
    } catch (e) {
      return false;
    }
  };
  const handleSelection = (value) => {
    // Prevent selection if we are in view-only mode
    if (viewAnswerClick) return;

    setSelectedValue(value);
    onAnswer(value);
  };
console.log(options, 'options', options.max)
  return (
    <div style={styles.container}>
     

      <div style={styles.choicesRow}>
        {Array.from({ length: options.max }, (_, index) => {
          const isSelected = selectedValue === index;

          return (
            <div key={index} style={styles.choiceItem}>
              <button
                style={{
                  ...styles.button,
                  backgroundColor: getColor(index, options.max),
                  border: isSelected ? '3px solid #000' : 'none',
                  cursor: viewAnswerClick ? 'default' : 'pointer',
                  opacity: viewAnswerClick && !isSelected ? 0.6 : 1,
                  ...(isUserAnswerIncorrect() && isSelected && { 
                    border: '3px solid #dc3545',
                    boxShadow: '0 0 0 2px rgba(220, 53, 69, 0.25)'
                  })
                }}
                onClick={() => handleSelection(index)}
                disabled={viewAnswerClick}
              >
                {index + 1}
              </button>
            </div>
          );
        })}
      </div>

      {/* Labels BELOW the scale */}
      <div style={styles.labelsRow}>
        <div style={styles.label}>{options.labelLeft}</div>
        <div style={styles.label}>{options.labelRight}</div>
      </div>
    </div>
  );
};

const styles = {
  
  choicesRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 16,
    marginTop: 24,
    flexWrap: 'wrap',
  },
  choiceItem: {
    flex: '1 1 16%',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    height: 71,
    borderRadius: 12,
    fontSize: 24,
    color: '#fff',
    cursor: 'pointer',
  },
  labelsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 16,
    padding: '0 8px',
  },
  label: {
    fontSize: 16,
    fontWeight: 500,
    width: 'fit-content',
  },
};

export default SatisfactionScale;
