import React from "react";
import { shuffleQuestions } from "../utils/shuffleOptions";
import CustomDropdown from "./CustomDropdown";
import useContent from "../hooks/useContent";
import { stripHtml } from "../utils";
import BGLeft from "../assets/Bg_left.png";
import BGRight from "../assets/Bg_right.svg";


const LanguageSelection = ({
  allData,
  selectedLang,
  setSelectedLang,
  setNextClick,
  setAllData,
  onLanguageSelected,
}) => {
  const { get, dir } = useContent(selectedLang);
  const introScreenText = stripHtml(allData?.intro_screen_text);
  const assessmentTitleText = stripHtml(allData?.title);

  const handleLanguageSelection = (e) => {
    e.preventDefault();
    setNextClick(true);

    let questionsByLang = (allData?.questions || [])
      .map((q) => {
        if (q.language === selectedLang) return q;
        if (Array.isArray(q.translations)) {
          const translated = q.translations.find(
            (t) => t.language === selectedLang
          );
          if (translated) {
            return {
              ...q,
              ...translated,
              translations: q.translations,
              language: selectedLang,
            };
          }
        }
        return null;
      })
      .filter(Boolean);

    const shouldShuffle =
      allData?.question_bank_shuffle === 1 ||
      allData?.question_bank_shuffle === true;
    if (shouldShuffle) {
      questionsByLang = shuffleQuestions(questionsByLang);
    }

    setAllData({
      ...allData,
      questions: questionsByLang,
    });

    if (onLanguageSelected && selectedLang) {
      onLanguageSelected(selectedLang);
    }
  };

  // Language code to name mapping
  const languageNames = {
    en: "English",
    ar: "Arabic",
    es: "Spanish",
    fr: "French",
    pt: "Portuguese",
    ru: "Russian",
   
   
  };

  let languageOptions = [];
  if (Array.isArray(allData?.languages)) {
    // Normalize languages array - handle both string array and object array formats
    const normalizedLanguages = allData.languages.map((lang) => {
      // If it's already an object with code/name, use it
      if (typeof lang === "object" && lang !== null && lang.code) {
        return lang;
      }
      // If it's a string, convert to object format
      if (typeof lang === "string") {
        return {
          code: lang,
          name: lang.toUpperCase() ,//|| languageNames[lang],
          question_count: null, // Will be calculated if needed
        };
      }
      return null;
    }).filter(Boolean);

    // Find English language and its question count
    const englishLang = normalizedLanguages.find((lang) => lang.code === "en");
    const englishCount = englishLang?.question_count ?? null;
    
    // Filter languages based on question count matching (if available)
    languageOptions = normalizedLanguages
      .filter((lang) => {
        // If no English question count available, only show English
        if (!englishCount) return lang.code === "en";
        // Always include English
        if (lang.code === "en") return true;
        // Include other languages only if they have the same question count as English
        // If question_count is null/undefined, include it (for string array format)
        if (lang.question_count === null || lang.question_count === undefined) {
          return true; // Include languages without question_count (from string array)
        }
        return lang.question_count === englishCount;
      })
      .map((lang) => ({
        value: lang.code,
        label: lang.name,
      }));
  }

  // --- NO responsive or blue division, per screenshot! ---

  return (
    <div
      // dir={dir}
      style={{
        minHeight: "100%",
        width: "100%",
        position: "absolute",
        // background:`url(${BGRight})`
        background: "#fff"
      }}
    >
      <img
        src={BGLeft}
        alt=""
        style={{
          boxSizing: "border-box",
          position: "absolute",
          width: "935px",
          height: "964px",
          // left: "37px",
          // top: "93.88px",
          background: "#E8E8E9",
          boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.25)",
          zIndex: 0,
          pointerEvents: "none", // so it doesn't block UI
          userSelect: "none"
        }}
        draggable={false}
      />
      {/* Top card: gray bar header + intro content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: 0,
          position: "absolute",
          width: "739px",
          height: "294px",
          left: "1012px",
          top: "80.12px",
          borderRadius: "8px",
          // background: "#f5f8fa",
          boxShadow: "none",
          overflow: "hidden",
          border: "none"
        }}
      >
        {/* Header in gray bar */}
        <div
          style={{
            width: "100%",
            minHeight:"86px",
            maxHeight:"175px",
            background: "#65696c",
            color: "#fff",
            padding: "10px 10px",
            fontWeight: "bold",
            fontSize: "34px",
            textAlign: "center",
            letterSpacing: "2px",
            fontFamily: "Arial",
            // wordBreak: "break-word",
          }}
        >
           {assessmentTitleText.replaceAll('_', '_\u200B')}
          {/* {assessmentTitleText || get("titles.assessmentTitle")} */}
        </div>
        {/* Description */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            // padding: "32px 24px",
            // gap: "24px",
            padding:"20px",
            width: "100%",
            height:"auto",
            maxHeight: "184px",
            overflow:"auto",
            background: "#EFF0F0",
            borderRadius: "0px 0px 8px 8px",
            flex: "none",
            order: 1,
            alignSelf: "stretch",
            flexGrow: 0,
            // fontFamily: "Tahoma",
            // fontSize: "20px",
            color: "#353535",
            textAlign: "left",
            lineHeight: 1.4,
          }}
        >
          {introScreenText || get("instructions.languageSelection")}
        </div>
      </div>

      {/* Language selection "card" per screenshot (white "card" only, not blue) */}
      <div
        style={{
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "32px 24px",
          gap: "24px",
          position: "absolute",
          width: "450px",
          height: "300px",
          left: "calc(935px + 225px)",
          top: "calc(50% - 230px/2 + 20px)",
          border: "1px solid #fff",
          borderRadius: 8,
          boxShadow: "0px 0px 2px rgba(0,0,0,0.07), 0px 1.5px 12px rgba(0,0,0,0.09)",
          border: "1.5px solid #eef0f3",
          background: "#fff",
        }}
      >
        <div
          style={{
            margin: "0 auto",
           
           
            // minWidth: 330,
            // maxWidth: 380,
            // padding: "20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <p
            style={{
              marginBottom: 22,
              color: "#393939",
              // fontSize: 15,
              textAlign: "center",
              fontFamily: "Tahoma",
              // fontSize: "20px",
              lineHeight: 1.5,
              fontWeight: 400,
              letterSpacing: 0.05,
            }}
          >
            Please choose a language and click <b>"Start"</b>
            <br />
            to proceed with the assessment
          </p>
          <CustomDropdown
            id="languageSelect"
            value={selectedLang}
            onChange={setSelectedLang}
            options={languageOptions}
            placeholder="Select Language"
            className="select"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              padding: 0,
              gap: "px",
              width: "255px",
              height: "40px",
              flex: "none",
              order: 1,
              flexGrow: 0,
              fontSize: "16px",
              marginBottom: "24px"
            }}
          />
          <button
            type="button"
            disabled={!selectedLang}
            style={{
              boxSizing: "border-box",
              // width: "255px !important",
              /* Auto layout */
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              padding: "12px",
              gap: "8px",


              color: "#fff",
              border: "1px solid #2C2C2C",
              borderRadius: "8px",

              /* Inside auto layout */
              flex: "none",
              order: 2,
              flexGrow: 0,

              opacity: selectedLang ? 1 : 0.55,
              cursor: selectedLang ? "pointer" : "not-allowed",
              // fontWeight: 500,
              // fontSize: 16,
              outline: "none",
              boxShadow: "0px 2px 9px rgba(0,0,0,0.04)",
              textAlign: "center",
              transition: "all .12s",
            }}
            onClick={handleLanguageSelection}
          >
            Start
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelection;
