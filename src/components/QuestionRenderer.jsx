import React from 'react';
import MultipleChoice from './MultipleChoice';
import SingleChoice from './SingleChoice';
import Sequencing from './Sequencing';
import MatchingTemp from './MatchingTemp';
import QuestionLayoutTemplate from './templates/QuestionLayoutTemplate';

/**
 * Component for rendering questions based on type
 * Handles all question type rendering logic
 * 
 * @param {Object} props
 * @param {Object} props.question - Question object
 * @param {number} props.index - Question index
 * @param {Object} props.allData - Full assessment data
 * @param {Function} props.handleAnswer - Answer handler function
 * @param {boolean} props.viewAnswer - Whether in view answer mode
 * @param {Object} props.suspendData - Suspend data with responses
 * @param {string} props.selectedLang - Selected language code
 * @param {Function} props.getMainPreviewUrl - Function to get media preview URL
 */
const QuestionRenderer = ({
  question,
  index,
  allData,
  handleAnswer,
  viewAnswer,
  suspendData,
  selectedLang,
  getMainPreviewUrl
}) => {
  /**
   * Renders options based on question type
   * @returns {JSX.Element|null} Rendered question component
   */
  const renderOptions = () => {
    switch (question?.type) {
      case "MultipleChoice": {
        const shuffleAnswerOptionsValue = allData?.assessment_banks?.[0]?.shuffle_answer_options;
        const isExplicitlyFalse = shuffleAnswerOptionsValue === 0 || 
                                 shuffleAnswerOptionsValue === false ||
                                 shuffleAnswerOptionsValue === "0" ||
                                 String(shuffleAnswerOptionsValue).toLowerCase() === "false";
        const isExplicitlyTrue = shuffleAnswerOptionsValue === 1 || 
                                 shuffleAnswerOptionsValue === true ||
                                 shuffleAnswerOptionsValue === "1" ||
                                 String(shuffleAnswerOptionsValue).toLowerCase() === "true";
        const shuffleOptionsMC = !isExplicitlyFalse && isExplicitlyTrue;
        
        if (question?.options?.multiple) {
          return (
            <MultipleChoice
              key={index}
              options={question?.options}
              onAnswer={handleAnswer}
              viewAnswerClick={viewAnswer}
              multiple={question?.options?.multiple}
              userAnswer={suspendData?.responses?.[index]}
              hasSideImage={!!question?.media_url}
              correctAnswer={question?.answer}
              questionType={question?.type}
              shuffleAnswerOptions={shuffleOptionsMC}
            />
          );
        } else {
          return (
            <SingleChoice
              key={index}
              options={question?.options}
              onAnswer={handleAnswer}
              viewAnswerClick={viewAnswer}
              userAnswer={suspendData?.responses?.[index]}
              correctAnswer={question?.answer}
              questionType={question?.type}
              shuffleAnswerOptions={shuffleOptionsMC}
            />
          );
        }
      }

      case "SingleChoice": {
        const shuffleOptionsSC = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <SingleChoice
            key={index}
            options={question?.options}
            onAnswer={handleAnswer}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            questionTitle="Check Your Understanding"
            questionText={question?.questionText || question?.title}
            instructionText="(True or False)"
            noteText="Select the correct answer and click Submit."
            hasSideImage={question?.options?.choices?.some(choice => choice.side_media_url)}
            correctAnswer={question?.answer}
            questionType={question?.type}
            shuffleAnswerOptions={shuffleOptionsSC}
            onSubmit={(selected) => {
              handleAnswer(selected);
              // Auto-advance logic would be handled by parent
            }}
          />
        );
      }

      case "TrueFalse": {
        const shuffleOptionsTF = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <SingleChoice
            key={index}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={question?.options}
            onAnswer={handleAnswer}
            questionType="TrueFalse"
            correctAnswer={question?.answer}
            shuffleAnswerOptions={shuffleOptionsTF}
          />
        );
      }

      case "Ranking": {
        const shuffleAnswerOptions = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                     allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <Sequencing
            key={index}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={question?.options}
            onAnswer={handleAnswer}
            language={selectedLang}
            correctAnswer={question?.answer}
            questionType={question?.type}
            shuffleAnswerOptions={shuffleAnswerOptions}
          />
        );
      }

      case "Matching": {
        const shuffleOptionsMatching = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                      allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <MatchingTemp
            key={index}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            options={question?.options}
            column={question?.column}
            onAnswer={handleAnswer}
            correctAnswer={question?.answer}
            questionType={question?.type}
            selectedLang={selectedLang}
            shuffleAnswerOptions={shuffleOptionsMatching}
          />
        );
      }

      case "FillInTheBlank": {
        const shuffleOptionsFIB = allData?.assessment_banks?.[0]?.shuffle_answer_options === 1 || 
                                 allData?.assessment_banks?.[0]?.shuffle_answer_options === true;
        return (
          <MultipleChoice
            key={index}
            options={question?.options}
            onAnswer={handleAnswer}
            viewAnswerClick={viewAnswer}
            userAnswer={suspendData?.responses?.[index]}
            hasSideImage={!!question?.media_url}
            shuffleAnswerOptions={shuffleOptionsFIB}
          />
        );
      }

      default:
        return null;
    }
  };

  return (
    <QuestionLayoutTemplate
      questionData={question}
      renderOptions={renderOptions}
      getMainPreviewUrl={getMainPreviewUrl}
      questionType={question?.type}
    />
  );
};

export default QuestionRenderer;


