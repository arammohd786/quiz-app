import React, { useState, useEffect } from "react";
import { Trophy, Clock, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function QuizApp() {
  const [quizStarted, setQuizStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [quizOver, setQuizOver] = useState(false);
  const [loading, setLoading] = useState(false);

  // User info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [infoSubmitted, setInfoSubmitted] = useState(false);

  // Fetch questions
  useEffect(() => {
    if (quizStarted) {
      setLoading(true);
      fetch("https://opentdb.com/api.php?amount=10&category=18&difficulty=medium")
        .then((res) => res.json())
        .then((data) => {
          const formatted = data.results.map((q, index) => {
            const options = [...q.incorrect_answers, q.correct_answer];
            const shuffled = options.sort(() => Math.random() - 0.5);
            return {
              id: index + 1,
              question: q.question,
              options: shuffled,
              correct: q.correct_answer,
              category: q.category,
            };
          });
          setQuestions(formatted);
          setLoading(false);
        });
    }
  }, [quizStarted]);

  // Timer
  useEffect(() => {
    if (quizStarted && !quizOver) {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        handleNext();
      }
    }
  }, [timeLeft, quizStarted, quizOver]);

  const handleAnswer = (option) => {
    setSelectedOption(option);
  };

  const handleNext = () => {
    if (selectedOption === questions[currentQuestion].correct) {
      setScore(score + 1);
    }
    setSelectedOption(null);
    setTimeLeft(30);
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setQuizOver(true);
    }
  };

  const restartQuiz = () => {
    setQuizStarted(false);
    setInfoSubmitted(false);
    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedOption(null);
    setScore(0);
    setTimeLeft(30);
    setQuizOver(false);
    setLoading(false);
    setName("");
    setEmail("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
        <p className="text-xl font-semibold text-white">Loading questions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <motion.div
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl border border-purple-200"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-500 text-white text-center rounded-xl py-4 mb-6 shadow-md">
          <h1 className="text-2xl font-bold">Quiz Master</h1>
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Info Page */}
          {!infoSubmitted && (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <p className="mb-4 text-gray-600">Please enter your details</p>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 mb-6 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (name.trim() && email.trim()) {
                    setInfoSubmitted(true);
                  } else {
                    alert("Please enter both name and email!");
                  }
                }}
                className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition shadow-lg"
              >
                Continue
              </motion.button>
            </motion.div>
          )}

          {/* Step 2: Start Quiz Page */}
          {infoSubmitted && !quizStarted && !quizOver && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Hello, {name}!
              </h2>
              <p className="mb-6 text-gray-600">
                Get ready to test your knowledge. Click below to begin.
              </p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setQuizStarted(true)}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:opacity-90 transition shadow-lg"
              >
                Start Quiz
              </motion.button>
            </motion.div>
          )}

          {/* Step 3: Result Page */}
          {quizOver && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <Trophy className="mx-auto text-yellow-500 w-16 h-16 mb-4" />
              <h2 className="text-2xl font-bold mb-2 text-purple-700">
                Well done, {name}! 🎉
              </h2>
              <p className="text-xl mb-2 text-gray-800">
                Your Score: {score}/{questions.length}
              </p>
              <p className="mb-6 text-gray-600">
                {score >= questions.length / 2
                  ? "Great job! You passed! 🎊"
                  : "Keep practicing! You'll do better next time 💪"}
              </p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={restartQuiz}
                className="flex items-center mx-auto px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-lg"
              >
                <RefreshCcw className="w-5 h-5 mr-2" /> Restart Quiz
              </motion.button>
            </motion.div>
          )}

          {/* Step 4: Quiz Page */}
          {quizStarted && !quizOver && questions.length > 0 && (
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 font-medium">
                  Question {currentQuestion + 1}/{questions.length}
                </span>
                <div className="flex items-center text-red-500 font-bold">
                  <Clock className="w-5 h-5 mr-1" /> {timeLeft}s
                </div>
              </div>
              <h2
                className="text-xl font-semibold mb-6 text-purple-700"
                dangerouslySetInnerHTML={{
                  __html: questions[currentQuestion].question,
                }}
              />
              <div className="grid gap-3">
                {questions[currentQuestion].options.map((option, idx) => (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAnswer(option)}
                    className={`px-4 py-3 text-left rounded-xl border transition shadow-sm ${
                      selectedOption === option
                        ? "bg-purple-100 border-purple-500 text-purple-700"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                    dangerouslySetInnerHTML={{ __html: option }}
                  />
                ))}
              </div>
              <div className="mt-6 text-right">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  disabled={!selectedOption}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl hover:opacity-90 transition shadow-lg disabled:bg-gray-400"
                >
                  {currentQuestion + 1 === questions.length ? "Finish" : "Next"}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default QuizApp;
