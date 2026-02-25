import { useEffect, useState } from 'react';

function Dictionary() {
  const [words, setWords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch('/api/dictionary')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setWords(data);
      });
  }, []);

  const filteredWords = words.filter(word => {
    const search = searchTerm.toLowerCase();
    const engMatch = word.english.toLowerCase().includes(search);
    const rusMatch = word.russian && word.russian.some(r => r.toLowerCase().includes(search));
    return engMatch || rusMatch;
  });

  return (
    <div>
      <h1 style={{fontSize: '2.5rem'}}>Dictionary</h1>
      <div style={{maxWidth: '800px', margin: '0 auto 20px auto'}}>
        <input 
          type="text" 
          placeholder="Search word..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '15px', 
            width: '100%', 
            borderRadius: '12px', 
            border: '2px solid #000',
            fontSize: '1.1rem'
          }}
        />
      </div>

      <div className="dict-count">
        Found: {filteredWords.length}
      </div>

      <div className="dict-list">
        {filteredWords.map((item, index) => {
           const translations = item.russian || [];
           const displayList = translations.slice(0, 4);
           if (translations.length > 4) displayList.push("...");

           return (
            <div key={index} className="dict-item">
              <span className="dict-eng">{item.english}</span>
              <div className="dict-rus">
                {displayList.join(", ")}
              </div>
            </div>
           );
        })}
      </div>
    </div>
  );
}

export default Dictionary;