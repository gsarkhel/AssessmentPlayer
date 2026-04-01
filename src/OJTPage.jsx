import React, { useEffect, useState } from "react";
import Header from "./components/Header";
import { OJTData, OJTList } from "./mock";
import "./custom.css";
import { FaInfo, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import ojtWelcomeImage from "./assets/ojt-welcome.png";
import OJTTask from "./components/OJTTask";
import { stripHtml } from "./utils";
import CustomDropdown from "./components/CustomDropdown";
import "./components/CustomDropdown.css";
import { OJT_TASKLISTS, OJT_TASKS, getMediaStreamUrl } from "./config/env";
const OJTPage = ({ ojtId, isLoggedIn }) => {
  const OJTID = ojtId || OJTData.OJTID;
  const [allData, setAllData] = useState({});
  const [page, setPage] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [startClick, setstartClick] = useState(false);
  const [nextClick, setNextClick] = useState(false);
  const [responses, setResponses] = useState({});
  const [enabledSubmit, setEnabledSubmit] = useState(false);
  const [selectedLang, setSelectedLang] = useState("en");
  const [listView, setListView] = useState(false);

  // Apply RTL styles when Arabic language is selected **after** the user proceeds
  // past the language-selection screen (i.e., when `nextClick` is true).
  useEffect(() => {
    const body = document.body;
    const isRTL =
      nextClick && selectedLang && selectedLang.toLowerCase().startsWith("ar");

    if (isRTL) {
      body.classList.add("rtl");
      body.setAttribute("dir", "rtl");
    } else {
      body.classList.remove("rtl");
      body.setAttribute("dir", "ltr");
    }

    // Cleanup on unmount
    return () => {
      body.classList.remove("rtl");
      body.removeAttribute("dir");
    };
  }, [selectedLang, nextClick]);

  const [suspendData, SetSuspendData] = useState({});
  const [markDone, setMarkDone] = useState([]);
  useEffect(() => {
    if (!OJTData?.OJTID || !isLoggedIn) return;
    callOJTDataAPI();
  }, [isLoggedIn]);
  useEffect(() => {
    getLocation().then((data) => {
      console.log("location get ", data);
      if (data ) {
        setPage(Number(data));
        setstartClick(true);
        setNextClick(true);
      }
    });
  }, []);
  useEffect(() => {
    getSuspendData().then(({ data, type }) => {
      if (data) {
        try {
          if (type === "data") {
            SetSuspendData(data); // already parsed above
            data?.taskStatus && setMarkDone(data.taskStatus);
          }
        } catch (e) {
          console.error("Failed to apply suspend_data", e);
        }
      }
    });
  }, []);
  useEffect(() => {
    if (completed) {
      // setCompletion("completed");
    }
  }, [completed, listView]);

  useEffect(() => {
    if (Object.keys(suspendData).length > 0) {
      setData(suspendData);
    }
  }, [suspendData]);
  useEffect(() => {
    if (markDone.length > 0) {
      SetSuspendData((prev) => ({
        ...prev,
        taskStatus: markDone,
        tasks:allData?.tasks
      }));
    }
    const allDone =
      allData?.tasks?.length > 0 &&
      markDone.length === allData?.tasks?.length &&
      markDone.every((v) => v === true);

    if (allDone && !completed) {
      // setCompleted(true);
      setCompletion("completed");
    }
  }, [markDone, allData?.tasks?.length]);

  useEffect(() => {
    // SetSuspendData({ taskStatus: markDone });
    console.log('nextClick ', nextClick)
  }, [allData, nextClick, responses, enabledSubmit, completed]);
  useEffect(() => {
    // console.log("setData set location ", page);
    page > 0 && setLocation();
  }, [page]);
  const setData = () => {
    console.log("setData set suspendData ", suspendData);
    window.top.postMessage(
      {
        type: "setData",
        data: suspendData,
      },
      "*"
    );
  };

  const callOJTDataAPI = async () => {
    const token = localStorage.getItem("_tk");
    if (!token) {
      console.error("No token found in localStorage");
      setAllData(OJTList[0]); // fallback to mock data
      OJTData.OJTID = OJTList[0].id; // update id
      return;
    }

    try {
      // 1. Fetch OJT Tasklist by ID
      const tasklistRes = await fetch(
        `${OJT_TASKLISTS}/${OJTID}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let combinedData = {};

      if (tasklistRes.ok) {
        const tasklistData = await tasklistRes.json();
        combinedData = { ...tasklistData.data };
      } else {
        console.error("Failed to fetch tasklist");
        setAllData(OJTList[0]); // fallback to mock data
        OJTData.OJTID = OJTList[0].id; // update id
        return;
      }

      // 2. Fetch OJT tasks in that list
      const tasksRes = await fetch(
        `${OJT_TASKS}?tasklist_id=${OJTID}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        combinedData.tasks = tasksData.data;
      } else {
        console.error("Failed to fetch tasks");
        setAllData(OJTList[0]); // fallback to mock data
        OJTData.OJTID = OJTList[0].id; // update id
        return;
      }

      // 3. Set combined state
      setAllData(combinedData);
      console.log("All Data:", combinedData);
    } catch (err) {
      console.error("API error:", err);
      setAllData(OJTList[0]); // fallback to mock data
      OJTData.OJTID = OJTList[0].id; // update id
    }
  };

  const getSuspendData = () => {
    return new Promise((resolve) => {
      function handle(event) {
        console.log("event.data.type suspend data ", event);

        if (event.data.type === "data") {
          window.removeEventListener("message", handle);
          try {
            const data = JSON.parse(event.data?.data || "{}");
            resolve({ data, type: "data" });
            console.log("get data from scorm ", data, data?.taskStatus);
            data?.taskStatus && setMarkDone(data?.taskStatus);
            data?.tasks && setAllData((prev)=>{
                return {...prev, tasks:data?.tasks}
            });

          } catch (e) {
            console.error("Failed to parse suspend_data", e);
            resolve({});
            const temparr = allData?.tasks.map(() => false);
            setMarkDone(temparr);
          }
        }
      }
      window.addEventListener("message", handle);
      window.top.postMessage({ type: "getData" }, "*");
    });
  };
  const getLocation = () => {
    return new Promise((resolve, reject) => {
      function handleLocation(event) {
        if (event.data.type === "getLocation") {
          try {
            const data =(event.data?.data);
            console.log("get location data from scorm", data);

            // setPage(data);
            // setstartClick(true);
            // data?.taskStatus && setMarkDone(data?.taskStatus);

            resolve(data); // ✅ Resolve the Promise properly
            window.removeEventListener("message", handleLocation);
          } catch (e) {
            console.error("Failed to parse suspend_data", e);
            window.removeEventListener("message", handleLocation);
            resolve(null); // Still resolve with empty object to avoid hanging
            // setPage(0);
          }
        }
      }

      window.addEventListener("message", handleLocation);

      // Send postMessage to parent LMS
      window.top.postMessage({ type: "getLocation" }, "*");
    });
  };

  const handleAnswer = (answer) => {
    console.log(answer);
    if (answer) {
      setResponses((prev) => ({ ...prev, [page]: answer }));
      const updated = {
        ...suspendData,
        responses: { ...responses, [page]: answer },
      };
      SetSuspendData(updated);
      // setData({ key: "answer", value: responses });
      setEnabledSubmit(true);
    }
  };
  const setCompletion = (value) => {
    console.log("set completion", value);
    window.top.postMessage(
      {
        type: "setCompletion",
        data: value,
      },
      "*"
    );
  };
  const setLocation = () => {
    console.log("set location", page);
    window.top.postMessage(
      {
        type: "setLocation",
        data: page,
      },
      "*"
    );
  };
  const setScore = (value) => {
    const min = allData?.pass_score_percentage;
    const max = 100;
    window.top.postMessage(
      {
        type: "setScore",
        payload: {
          value,
          scaled: value / 100,
          max,
          min,
        },
      },
      "*"
    );
  };

  const getMainPreviewUrl = (mediaName) => {
    // if (questionData.media_url) {
    return getMediaStreamUrl(mediaName);
    // }
  };
  return (
    <div >
      <Header
        key={"ojt"}
        title={allData?.title}
        description={allData?.description}
        listView={listView}
        onBackClicked={() => {
          listView && setListView(false);
        }}
        started={startClick}
        currentPage={!completed ? page + 1 : page}
        headerCounterName={"Task"}
        totalQuestion={allData?.tasks?.length}
      />
      {!nextClick && (!allData.languages || allData.languages.length === 0) && (
        <div>Loading OJT data...</div>
      )}
      {!nextClick && Array.isArray(allData.languages) && allData.languages.length > 0 && (
        <div
          className="player_wrapper"
          style={{ display: "flex", alignItems: "center" }}
        >
          <div className="language-selection-container">
            <div className="language-info">
              <h2>Hi {OJTData.user},</h2>
              <p>please select a language and proceed with the assessment.</p>
            </div>
            <div className="language-form">
              <label htmlFor="languageSelect" className="label">
                Select Language
              </label>
              <CustomDropdown
                id="languageSelect"
                value={selectedLang}
                onChange={setSelectedLang}
                options={allData?.languages?.map((lang) => ({
                  value: lang.code,
                  label: lang.name
                })) || []}
                placeholder="Select Language"
                className="select"
              />
              <button
                className="next"
                style={{ width: "30%" }}
                disabled={!selectedLang}
                onClick={() => {
                  setNextClick(true);
                  console.log("selectedLang ", selectedLang)
                  const translatedTasks = allData?.tasks
                    ?.map((task) => {
                      if (selectedLang === "en") return task;
                      const translation = task.translated?.find(
                        (t) => t.language === selectedLang
                      );
                      if (!translation) return null; // skip if no translation
                      return {
                        ...task,
                        slug: translation.slug,
                        title: translation.title,
                        description: translation.description,
                        external_reference_link:
                          translation.external_reference_link,
                        media_type: translation.media_type,
                        media_url: translation.media_url,
                        tags: translation.tags,
                        language: selectedLang,
                      };
                    })
                    .filter(Boolean); // remove nulls (untranslated tasks)
                  setAllData({
                    ...allData,
                    tasks: translatedTasks,
                  });
                }}
              >
                <span style={{ marginRight: "5px" }}>Next</span>
                <FaChevronRight />
              </button>
            </div>
          </div>
        </div>
      )}
      {!startClick && nextClick && (
        <div>
          <div className="center-button OJTplayer_wrapper">
            <div className="ojt-welcome-container">
              <div className="ojt-welcome-card">
                <img
                  style={{
                    width: "262px",
                    height: "214px",
                  }}
                  src={ojtWelcomeImage}
                  alt="OJT Welcome"
                />

                <div>
                  <span>Welcome to the </span>
                  <span style={{ fontFamily: "Roboto_B" }}>
                    {allData?.title}
                  </span>
                  <span> tasklist.</span>
                </div>
                <div className="OJTStartDiscription">
                  To complete this tasklist, <b>all tasks must be completed.</b>{" "}
                  The tasks must be checked off by <b>an instructor AND you.</b>
                </div>
                <div style={{ gap: "10px", display: "flex" }}>
                  <button
                    onClick={() => {
                      setstartClick(true);
                    }}
                    className="next cursor-pointer"
                    id="openModalBtn"
                  >
                    Begin
                  </button>
                  {!startClick && page > 0 && (
                    <button
                      onClick={() => {
                        setstartClick(true);
                      }}
                      className="next cursor-pointer"
                      id="openModalBtn"
                    >
                      Resume
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!listView && !completed && startClick && nextClick && Array.isArray(allData.tasks) && allData.tasks.length > 0 && (
        <div className="OJTplayer_wrapper">
          <div
            style={{
              textAlign: "right",
              fontWeight: "bold",
              marginBottom: "10px",
              overflow: "auto",
            }}
          ></div>
          <div className="questionWrapper">
            <div className="OJTTitle">
              <span className="OJTMain">{allData?.tasks?.[page]?.title}</span>
              <span className="OJTDetails">
                {stripHtml(allData?.tasks?.[page]?.description)}
              </span>
            </div>
             {/* External reference link */}
             {allData?.tasks?.[page]?.external_reference_link && (
              <div style={{ marginTop: "10px" }}>
                <a
                  href={allData?.tasks?.[page]?.external_reference_link}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#3685c0", textDecoration: "underline" }}
                >
                 {allData?.tasks?.[page]?.external_reference_link}
                </a>
              </div>
            )}
            {/* Render media if available */}
            {(() => {
              const task = allData?.tasks?.[page] || {};
              if (!task.media_url) return null;
              const type = (task.media_type || "").toLowerCase();
              if (type === "image") {
                return (
                  <div className="image-box" style={{ margin: "20px 0" }}>
                    <img
                      src={getMainPreviewUrl(task.media_url)}
                      alt={task.title || "task-media"}
                      style={{ width: "100%", maxHeight: "400px", objectFit: "contain" }}
                    />
                  </div>
                );
              }
              if (type === "video") {
                return (
                  <div className="video-box" style={{ margin: "20px 0" }}>
                    <video
                      src={getMainPreviewUrl(task.media_url)}
                      controls
                      style={{ width: "100%", maxHeight: "400px" }}
                    />
                  </div>
                );
              }
              // Fallback for unknown media types
              return null;
            })()}

           
          </div>
        </div>
      )}
      {!listView && completed && (
        <div className="OJTplayer_wrapper resultwrapper">
          {(() => {
            const doneCount = markDone.filter(Boolean).length;
            const total = allData?.tasks?.length || 0;
            const allDone = total > 0 && doneCount === total;
            return (
              <>
                <div className="resultMainText">
                  {allDone ? "Tasklist Completed" : "Tasks Pending"}
                </div>
                <div className="ojtCompletionMetric">
                  Tasks marked-done: {doneCount}/{total}
                </div>
                <div className="textResult">
                  {allDone
                    ? `Great job, ${OJTData.user}! All required tasks have been marked complete.`
                    : "Some tasks are still unchecked. Please review and mark them done."}
                </div>
                <div className="ojtCompletionInstru" >
                  {allDone
                    ? "You may now close this window or review tasks."
                    : "Return to the task list and check off each remaining task."}
                </div>
              </>
            );
          })()}
        </div>
      )}
      {!listView && nextClick && (
        <div className="OJTbuttonWrapper">
          <div className="btn-group">
            <button
              className="btn red"
              onClick={() => {
                window.top.close();
              }}
            >
              ✕
            </button>
            <button
              className="btn"
              disabled={!startClick ? true : false}
              onClick={() => {
                setListView(true);
              }}
            >
              ≡
            </button>
            <button
              className="btn"
              disabled={!startClick || markDone[page] || completed}
              onClick={() => {
                const updated = [...markDone]; // clone the array
                updated[page] = true;
                setMarkDone(updated); // update state
              }}
            >
              ✓
            </button>
            <button
              className="btn"
              disabled={!startClick || page == 0 ? true : false}
              onClick={() => {
                const nextPage = page - 1;
                console.log(nextPage, page);
                setCompleted(false);

                if (nextPage >= 0) {
                  setPage(nextPage);
                  setEnabledSubmit(false);
                }
              }}
            >
              ◀
            </button>
            <button
              className="btn"
              disabled={
                !startClick || completed || page >= allData?.tasks?.length
                  ? true
                  : false
              }
              onClick={() => {
                const nextPage = page + 1;
                console.log(nextPage, allData?.tasks.length);
                if (nextPage >= allData?.tasks.length) {
                  setCompleted(true);
                  // End of quiz
                  setEnabledSubmit(false);

                  // setCompletion("completed");
                } else {
                  setEnabledSubmit(false);
                }
                setPage(nextPage);
              }}
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {listView && (
        <div className="OJTplayer_wrapper">
          <div className="OJTTitle" style={{ marginBottom: "10px" }}>
            <span className="OJTMain">{allData?.title}</span>
          </div>
          <OJTTask data={allData?.tasks}></OJTTask>
        </div>
      )}
      {startClick && nextClick && (!Array.isArray(allData.tasks) || allData.tasks.length === 0) && (
        <div>No tasks available for this OJT.</div>
      )}
    </div>
  );
};

export default OJTPage;
