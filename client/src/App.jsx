import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { useState } from 'react';
import Info from './pages/Info';
import Dictionary from './pages/Dictionary';
import Quiz from './pages/Quiz';

function App() {
  const [quizWords, setQuizWords] = useState([]);

  return (
    <Router>
      <nav>
        <NavLink to="/" className={({ isActive }) => isActive ? "active" : ""}>Info</NavLink>
        <NavLink to="/dictionary" className={({ isActive }) => isActive ? "active" : ""}>Dictionary</NavLink>
        <NavLink to="/quiz" className={({ isActive }) => isActive ? "active" : ""}>Quiz</NavLink>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/" element={<Info />} />
          <Route path="/dictionary" element={<Dictionary />} />
          
          <Route 
            path="/quiz" 
            element={<Quiz activeWords={quizWords} setActiveWords={setQuizWords} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;