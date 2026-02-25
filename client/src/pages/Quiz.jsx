import { useEffect, useState, useRef } from 'react';

function QuizCard({ word, onCorrect, onSkip, isSelected }) { 
  const [isFlipped, setIsFlipped] = useState(false);
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("neutral"); 
  const [isExiting, setIsExiting] = useState(false); 
  const [attempts, setAttempts] = useState(3); 
  const [showAnswer, setShowAnswer] = useState(false); 
  const [correctText, setCorrectText] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isFlipped && !showAnswer && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 150);
    }
  }, [isFlipped, showAnswer]);

  useEffect(() => {
    if (isSelected && !isFlipped) {
      const handleEnterOpen = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          setIsFlipped(true);
        }
      };
      window.addEventListener('keydown', handleEnterOpen);
      return () => window.removeEventListener('keydown', handleEnterOpen);
    }
  }, [isSelected, isFlipped]);

  const checkAnswer = async (e) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (!answer.trim()) return; 

    try {
      const response = await fetch('/api/quiz/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eng_word: word,
          rus_word: answer,
          attempts: attempts 
        })
      });
      
      const result = await response.json();
      
      if (result.status === 'correct') {
        setStatus("correct");
        setTimeout(() => {
          setIsExiting(true);
          setTimeout(() => onCorrect(word), 400); 
        }, 300);
      } 
      else if (result.status === 'failed') {
        setStatus("incorrect");
        const text = result.translations ? result.translations.join(" / ") : "No data";
        setCorrectText(text);
        setShowAnswer(true);
      } 
      else {
        setStatus("incorrect");
        if (result.attempts !== undefined) setAttempts(result.attempts);
        setTimeout(() => setStatus("neutral"), 1000);
      }
    } catch (err) { console.error(err); }
  };

  const handleInputKeyDown = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') checkAnswer(e);
  };

  return (
    <div 
      className={`flip-card ${isFlipped ? 'flipped' : ''} ${isExiting ? 'exiting' : ''} ${isSelected ? 'selected' : ''}`} 
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className="flip-card-inner">
        <div className="flip-card-front">
          <p>{word}</p>
        </div>

        <div className="flip-card-back">
          <div className="quiz-word-back">{word}</div>
          
          {!showAnswer ? (
            <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', boxSizing: 'border-box' }}>
              <div className="attempts-left">Attempts left: {attempts}</div>
              <input 
                ref={inputRef}
                type="text" 
                placeholder="Type translation..." 
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleInputKeyDown}
                style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    borderColor: status === 'incorrect' ? 'red' : status === 'correct' ? 'green' : 'var(--border)',
                    backgroundColor: status === 'incorrect' ? '#fee2e2' : status === 'correct' ? '#dcfce7' : 'white'
                }}
                autoComplete="off"
              />
              <button onClick={checkAnswer}>Check</button>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500" onClick={(e) => e.stopPropagation()} style={{ width: '100%', boxSizing: 'border-box' }}>
              <div style={{color: '#666', fontSize: '0.9rem', marginBottom: '5px'}}>Correct was:</div>
              <div className="correct-answer-display">{correctText}</div>
              <button 
                onClick={() => { setIsExiting(true); setTimeout(() => onSkip(word), 400); }} 
                className="mt-4"
                style={{backgroundColor: '#000', color: '#fff'}}
              >
                Next Word
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Quiz({ activeWords, setActiveWords }) {
  const fetchingRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (activeWords.length === 0) fetchNewBatch(3);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (document.activeElement.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setSelectedIndex(prev => (prev + 1) % (activeWords.length || 1));
      else if (e.key === 'ArrowLeft') setSelectedIndex(prev => (prev - 1 + activeWords.length) % (activeWords.length || 1));
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeWords]);

  const fetchNewBatch = (count) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    fetch('/api/quiz')
      .then(res => res.json())
      .then(data => {
        const incoming = Array.isArray(data) ? data : Object.values(data);
        
        setActiveWords(prev => {
           const currentWordTexts = new Set(prev.map(w => w.text));
           const newItems = [];
           let slotsNeeded = 3 - prev.length;
           
           for (let item of incoming) {
             if (newItems.length >= slotsNeeded) break;
             if (!currentWordTexts.has(item.word)) {
                newItems.push({ 
                    id: item.id || (Date.now() + Math.random()), 
                    text: item.word 
                });
             }
           }
           return [...prev, ...newItems];
        });
      })
      .finally(() => fetchingRef.current = false);
  };

  const handleCorrect = (wordText) => {
    setActiveWords(prev => prev.filter(w => w.text !== wordText));
    setTimeout(() => fetchNewBatch(1), 50);
  };

  const handleSkip = (wordText) => {
    setActiveWords(prev => prev.filter(w => w.text !== wordText));
    setTimeout(() => fetchNewBatch(1), 50);
  };

  return (
    <div>
      <h1 style={{fontSize: '3.5rem', marginBottom: '5px', fontWeight: '900'}}>Quiz Mode</h1>
      <div className="quiz-grid">
        {activeWords.length > 0 ? (
            activeWords.map((item, index) => (
               <QuizCard 
                 key={item.id} 
                 word={item.text} 
                 onCorrect={handleCorrect} 
                 onSkip={handleSkip}
                 isSelected={index === selectedIndex}
               />
            ))
        ) : (
            <div style={{marginTop: '50px'}}>
                <h2>All words learned! 🎉</h2>
                <button onClick={() => window.location.reload()} style={{maxWidth: '200px', marginTop: '20px'}}>Restart Quiz</button>
            </div>
        )}
      </div>
    </div>
  );
}

export default Quiz;