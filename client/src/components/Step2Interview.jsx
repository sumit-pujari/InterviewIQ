import React, { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import maleVideo from '../assets/videos/male-ai.mp4'
import femaleVideo from '../assets/videos/female-ai.mp4'
import Timer from './Timer'
import { motion } from "motion/react"
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { ServerUrl } from '../App'
import { BsArrowRight } from 'react-icons/bs'

function Step2Interview({ interviewData, onFinish }) {
  const {
    interviewId,
    questions = [],
    userName = "there",
  } = interviewData || {};

  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isAIPlaying, setIsAIPlaying] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [answer, setAnswer] = useState("");
  const [interimAnswer, setInterimAnswer] = useState("");
  const [feedback, setFeedback] = useState("");

  const currentQuestion = questions[currentIndex];
  const totalTime = currentQuestion?.timeLimit || 60;
  const [timeLeft, setTimeLeft] = useState(totalTime);

  const [selectedVoice, setSelectedVoice] = useState(null);
  const [voiceGender, setVoiceGender] = useState("female");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [speechMessage, setSpeechMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const isAIPlayingRef = useRef(false);
  const isMicOnRef = useRef(isMicOn);

  useEffect(() => {
    isAIPlayingRef.current = isAIPlaying;
  }, [isAIPlaying]);

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  useEffect(() => {
    setTimeLeft(totalTime);
    setAnswer("");
    setInterimAnswer("");
    setFeedback("");
    setErrorMessage("");
    setSpeechMessage("");
  }, [currentIndex, totalTime]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      setSpeechMessage(
        "Voice typing is not supported in this browser. Please use Chrome or Edge, or type your answer."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript.trim()) {
        setAnswer((prev) => `${prev} ${finalTranscript}`.trim());
      }

      setInterimAnswer(interimTranscript.trim());
    };

    recognition.onstart = () => {
      setIsListening(true);
      setSpeechMessage("Listening...");
    };

    recognition.onend = () => {
      setIsListening(false);

      if (shouldListenRef.current && isMicOnRef.current && !isAIPlayingRef.current) {
        window.setTimeout(() => {
          if (shouldListenRef.current && isMicOnRef.current && !isAIPlayingRef.current) {
            try {
              recognition.start();
            } catch {
              // Ignore if the browser is still finishing the previous session.
            }
          }
        }, 400);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        shouldListenRef.current = false;
        setIsMicOn(false);
        setSpeechMessage("Microphone permission is blocked. Allow microphone access in the browser.");
        return;
      }

      if (event.error === "no-speech") {
        setSpeechMessage("No speech detected. Please speak clearly or type your answer.");
        return;
      }

      if (event.error === "network") {
        setSpeechMessage("Speech recognition network error. You can still type your answer.");
        return;
      }

      if (event.error !== "aborted") {
        setSpeechMessage("Voice typing stopped. You can turn the mic on again or type your answer.");
      }
    };

    recognitionRef.current = recognition;

    return () => {
      shouldListenRef.current = false;
      recognition.stop();
    };
  }, []);

  const startMic = useCallback(() => {
    if (!isSpeechSupported) return;

    shouldListenRef.current = true;

    if (recognitionRef.current && !isAIPlayingRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        // Ignore if already started.
      }
    }
  }, [isSpeechSupported]);

  const stopMic = useCallback(() => {
    shouldListenRef.current = false;

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsListening(false);
  }, []);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();

      if (!voices.length) return;

      const femaleVoice = voices.find((v) =>
        v.name.toLowerCase().includes("zira") ||
        v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("female")
      );

      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }

      const maleVoice = voices.find((v) =>
        v.name.toLowerCase().includes("david") ||
        v.name.toLowerCase().includes("mark") ||
        v.name.toLowerCase().includes("male")
      );

      if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
        return;
      }

      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    }

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    }
  }, [])

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo
  const visibleAnswer = answer;

  const speakText = useCallback((text) => {
    return new Promise((resolve) => {
      if (!text || !("speechSynthesis" in window) || !selectedVoice) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const humanText = text
        .replace(/,/g, ", ... ")
        .replace(/\./g, " .... ");

      const utterance = new SpeechSynthesisUtterance(humanText);

      utterance.voice = selectedVoice;
      utterance.rate = 1.2;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => {
        setSubtitle(text);
        setIsAIPlaying(true);
        stopMic()
        videoRef.current?.play();
      };

      utterance.onend = () => {
        videoRef.current?.pause();
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
        }
        setIsAIPlaying(false);
        setSubtitle("");
        resolve();

        if (isMicOnRef.current) {
          startMic();
        }
      }

      utterance.onerror = () => {
        setIsAIPlaying(false);
        setSubtitle("");
        resolve();
      }

      window.speechSynthesis.speak(utterance);
    });
  }, [selectedVoice, startMic, stopMic]);

  useEffect(() => {
    if (!selectedVoice || !currentQuestion) return

    let cancelled = false;

    const runInterviewVoice = async () => {
      if (isIntroPhase) {
        await speakText(`Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`);
        if (cancelled) return;

        await speakText("I'll ask you a few questions. Just answer naturally, take your time. Let's begin.");
        if (cancelled) return;

        setIsIntroPhase(false)
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 800));
      if (cancelled) return;

      if (currentIndex === questions.length - 1) {
        await speakText("Alright, this one might be a bit more challenging.");
        if (cancelled) return;
      }

      await speakText(currentQuestion.question);
      if (isMicOnRef.current) {
        startMic();
      }
    }

    runInterviewVoice();

    return () => {
      cancelled = true;
      window.speechSynthesis?.cancel();
    }
  }, [currentIndex, currentQuestion, isIntroPhase, questions.length, selectedVoice, speakText, startMic, userName])

  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isIntroPhase, currentQuestion]);

  const handleMicToggle = () => {
    setIsMicOn((prev) => {
      if (prev) {
        stopMic();
        setInterimAnswer("");
        setSpeechMessage("Microphone is off. You can type your answer.");
      } else {
        isMicOnRef.current = true;
        window.setTimeout(startMic, 0);
      }

      return !prev;
    });
  };

  const submitAnswer = useCallback(async () => {
    if (isSubmitting || !currentQuestion) return;

    stopMic();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const result = await axios.post(
        ServerUrl + "/api/interview/submit-answer",
        {
          interviewId,
          questionIndex: currentIndex,
          answer: visibleAnswer,
          timeTaken: currentQuestion.timeLimit - timeLeft,
        },
        { withCredentials: true }
      );

      setFeedback(result.data.feedback);
      speakText(result.data.feedback)
      setIsSubmitting(false)

    } catch (error) {
      console.error(error);
      setErrorMessage(error.response?.data?.message || "Failed to submit answer.");
    } finally {
      setIsSubmitting(false);
    }
  }, [currentIndex, currentQuestion, interviewId, isSubmitting, speakText, stopMic, timeLeft, visibleAnswer]);

  const handleNext = async () => {
    stopMic();

    setAnswer("");
    setInterimAnswer("");
    setFeedback("");

    if (currentIndex + 1 >= questions.length) {
      finishInterview();
      return;
    }

    await speakText("Alright, let's move to the next question.");

    setCurrentIndex((prev) => prev + 1);

    setTimeout(() => {
      if (isMicOn) startMic();
    }, 500);
  };

  const finishInterview = async () => {
    stopMic();
    setIsMicOn(false)

    try {
      const result = await axios.post(
        ServerUrl + "/api/interview/finish",
        { interviewId },
        { withCredentials: true }
      );

      console.log(result.data)
      onFinish?.(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;

    if (timeLeft === 0 && !isSubmitting && !feedback) {
      submitAnswer();
    }
  }, [currentQuestion, feedback, isIntroPhase, isSubmitting, submitAnswer, timeLeft]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      }

      window.speechSynthesis.cancel();
    };
  }, []);

  if (!interviewId || !questions.length) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
        <div className='bg-white border border-gray-200 rounded-2xl shadow-md p-6 text-center text-gray-700'>
          Interview data is missing. Please start the interview again.
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50
    via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>

      <div className="w-full max-w-[1400px] min-h-[80vh] bg-white
      rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row
      overflow-hidden">

        {/* Video Section */}
        <div className='w-full lg:w-[35%] bg-white flex flex-col items-center
        p-6 space-y-6 border-r border-gray-200'>
          <div className='w-full rounded-2xl overflow-hidden shadow-xl'>
            <video src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload='auto'
              className='w-full h-auto object-cover' />
          </div>

          {subtitle &&
            <div className='w-full max-w-md bg-gray-50 border border-gray-200
            rounded-xl p-4 shadow-sm'>
              <p className='text-gray-700 text-sm sm:text-base font-medium
              text-center leading-relaxed'>{subtitle}</p>
            </div>
          }

          <div className='w-full max-w-md bg-white border border-gray-200
            rounded-2xl shadow-md p-6 space-y-5'>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-gray-500'>
                Interview Status
              </span>
              <span className='text-sm font-semibold text-emerald-600'>
                {isAIPlaying ? "AI Speaking" : "Your Turn"}
              </span>
            </div>

            <div className='h-px bg-gray-200'></div>

            <div className='flex justify-center'>
              <Timer timeLeft={timeLeft} totalTime={totalTime} />
            </div>

            <div className='h-px bg-gray-200'></div>

            <div className='grid grid-cols-2 gap-6 text-center'>
              <div>
                <span className='block text-2xl font-bold text-emerald-600'>
                  {currentIndex + 1}
                </span>
                <span className='text-xs text-gray-400'>
                  Current Question
                </span>
              </div>

              <div>
                <span className='block text-2xl font-bold text-emerald-600'>
                  {questions.length}
                </span>
                <span className='text-xs text-gray-400'>
                  Total Questions
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Text Section */}
        <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative'>
          <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>
            AI Smart Interview
          </h2>

          {!isIntroPhase && (
            <div className='relative mb-6 bg-gray-50 p-4 sm:p-6
            rounded-2xl border border-gray-200 shadow-sm'>
              <p className='text-xs sm:text-sm text-gray-400 mb-2'>
                Question {currentIndex + 1}/{questions.length}
              </p>

              <div className='text-base sm:text-lg font-semibold text-gray-800
              leading-relaxed'>
                {currentQuestion?.question}
              </div>
            </div>
          )}

          <textarea
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setInterimAnswer("");
            }}
            disabled={isSubmitting}
            placeholder={
              isSpeechSupported
                ? isMicOn
                  ? 'Speak or type your answer here'
                  : 'Microphone is off. You can type your answer here'
                : 'Voice typing is unavailable. Type your answer here'
            }
            className="flex-1 outline-none border border-gray-200 focus:ring-2
            focus:ring-emerald-500 transition bg-gray-100 p-4 sm:p-6 rounded-2xl 
            resize-none text-gray-800 disabled:opacity-60"
          />

          {speechMessage && (
            <p className={`mt-3 text-sm font-medium ${isListening ? "text-emerald-700" : "text-amber-700"}`}>
              {speechMessage}
            </p>
          )}

          {feedback && (
            <p className='mt-4 text-sm font-medium text-emerald-700'>
              {feedback}
            </p>
          )}

          {errorMessage && (
            <p className='mt-4 text-sm font-medium text-red-600'>
              {errorMessage}
            </p>
          )}

          {!feedback ? (
            <div className='flex items-center gap-4 mt-6'>
              <motion.button
                type='button'
                onClick={handleMicToggle}
                disabled={!isSpeechSupported || isSubmitting || isAIPlaying}
                whileTap={{ scale: 0.9 }}
                className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center 
                justify-center rounded-full shadow-lg text-white disabled:opacity-60 ${
                  isMicOn && isSpeechSupported ? "bg-black" : "bg-red-600"
                }`}
              >
                {isMicOn && isSpeechSupported
                  ? <FaMicrophone size={20} />
                  : <FaMicrophoneSlash size={20} />}
              </motion.button>

              <motion.button
                type='button'
                onClick={submitAnswer}
                disabled={isSubmitting || isAIPlaying}
                whileTap={{ scale: 0.9 }}
                className="
                  flex-1 bg-gradient-to-r from-emerald-600 to-teal-500
                  text-white py-3 sm:py-4 rounded-2xl
                  shadow-lg hover:opacity-90 transition disabled:opacity-60
                  font-semibold"
              >
                {isSubmitting
                  ? "Submitting..."
                  : currentIndex === questions.length - 1
                    ? "Finish Interview"
                    : "Submit Answer"}
              </motion.button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='mt-6 bg-emerald-50 border
              border-emerald-200 p-5 rounded-2xl shadow-sm'
            >
              <p className='text-emerald-700 font-medium mb-4'>
                {feedback}
              </p>

              <button
                onClick={handleNext}
                className='w-full bg-gradient-to-br from-emerald-600
                to-teal-500 text-white py-3 rounded-xl shadow-md
                hover:opacity-90 transition flex items-center justify-center gap-1'
              >
                Next Question <BsArrowRight size={18} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Step2Interview