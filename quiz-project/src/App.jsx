
import { useState, useEffect } from "react";
import {
  Brain,
  LogOut,
  Clock,
  Trophy,
  ArrowRight,
  RotateCcw
} from "lucide-react";
import "./App.css";

const questions = [
  {
    question: "Which language is used in React?",
    options: ["Python", "JavaScript", "Java", "C++"],
    answer: "JavaScript"
  },
  {
    question: "Which hook manages state?",
    options: ["useEffect", "useState", "useRef", "useMemo"],
    answer: "useState"
  },
  {
    question: "What is JSX?",
    options: [
      "Database",
      "CSS framework",
      "JavaScript syntax extension",
      "Browser"
    ],
    answer: "JavaScript syntax extension"
  },
  {
    question: "Which hook handles side effects?",
    options: ["useState", "useEffect", "useRef", "useMemo"],
    answer: "useEffect"
  },
  {
    question: "Which method renders lists?",
    options: ["map()", "push()", "find()", "pop()"],
    answer: "map()"
  }
];

function App() {
  const [page, setPage] = useState("login");
  const [users, setUsers] = useState(
    JSON.parse(localStorage.getItem("users") || "[]")
  );

  const [user, setUser] = useState(
    localStorage.getItem("loggedUser") || ""
  );

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState("");
  const [finished, setFinished] = useState(false);
  const [time, setTime] = useState(30);

  useEffect(() => {
    if (!user || finished || selected) return;

    const timer = setInterval(() => {
      setTime((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [user, finished, selected, current]);

  function register() {
    if (!name || !password) {
      setMessage("Please enter all details");
      return;
    }

    if (users.some((u) => u.name === name)) {
      setMessage("Username already exists");
      return;
    }

    const updatedUsers = [...users, { name, password }];

    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));

    setMessage("Registration successful! Please login.");
    setPage("login");
  }

  function login() {
    const found = users.find(
      (u) => u.name === name && u.password === password
    );

    if (found) {
      setUser(found.name);
      localStorage.setItem("loggedUser", found.name);
      setMessage("");
      setPage("quiz");
    } else {
      setMessage("Invalid username or password");
    }
  }

  function logout() {
    localStorage.removeItem("loggedUser");
    setUser("");
    setPage("login");
    setName("");
    setPassword("");
    restartQuiz();
  }

  function answer(option) {
    if (selected) return;

    setSelected(option);

    if (option === questions[current].answer) {
      setScore((prev) => prev + 1);
    }
  }

  function nextQuestion() {
    if (current === questions.length - 1) {
      setFinished(true);
    } else {
      setCurrent((prev) => prev + 1);
      setSelected("");
      setTime(30);
    }
  }

  function restartQuiz() {
    setCurrent(0);
    setScore(0);
    setSelected("");
    setFinished(false);
    setTime(30);
  }

  if (!user) {
    return (
      <div className="app">
        <div className="auth-card">
          <div className="logo">
            <Brain size={35} />
          </div>

          <h1>
            Quiz<span>Master</span>
          </h1>

          <p>Welcome to your learning journey</p>

          <div className="auth-tabs">
            <button
              className={page === "login" ? "active" : ""}
              onClick={() => {
                setPage("login");
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              className={page === "register" ? "active" : ""}
              onClick={() => {
                setPage("register");
                setMessage("");
              }}
            >
              Register
            </button>
          </div>

          <input
            type="text"
            placeholder="Username"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {message && <div className="message">{message}</div>}

          <button
            className="start-btn"
            onClick={page === "login" ? login : register}
          >
            {page === "login" ? "Login" : "Create Account"}
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="quiz-card">
        <header className="quiz-header">
          <div className="brand">
            <Brain size={25} />
            <h2>QuizMaster</h2>
          </div>

          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </header>

        <h3 className="welcome">
          Welcome, {user}!
        </h3>

        {!finished ? (
          <>
            <div className="progress-info">
              <span>
                Question {current + 1} / {questions.length}
              </span>

              <span>
                <Clock size={16} /> {time}s
              </span>
            </div>

            <div className="progress-bar">
              <div
                className="progress"
                style={{
                  width: `${((current + 1) / questions.length) * 100}%`
                }}
              />
            </div>

            <h1 className="question">
              {questions[current].question}
            </h1>

            <div className="options">
              {questions[current].options.map((option, index) => {
                let style = "option";

                if (selected && option === questions[current].answer) {
                  style += " correct";
                } else if (selected && option === selected) {
                  style += " wrong";
                }

                return (
                  <button
                    key={option}
                    className={style}
                    disabled={!!selected}
                    onClick={() => answer(option)}
                  >
                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            {selected && (
              <p className="feedback">
                {selected === questions[current].answer
                  ? "Correct answer!"
                  : `Correct answer: ${questions[current].answer}`}
              </p>
            )}

            <button
              className="next-btn"
              disabled={!selected}
              onClick={nextQuestion}
            >
              {current === questions.length - 1
                ? "Finish Quiz"
                : "Next Question"}
              <ArrowRight size={20} />
            </button>
          </>
        ) : (
          <div className="result-card">
            <Trophy size={55} />

            <h1>Quiz Completed!</h1>

            <h2>
              Score: {score} / {questions.length}
            </h2>

            <p>
              Percentage: {Math.round(
                (score / questions.length) * 100
              )}%
            </p>

            <button className="start-btn" onClick={restartQuiz}>
              <RotateCcw size={20} />
              Restart Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

