import { useEffect, useState } from 'react';

function Info() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    fetch('/api/info')
      .then(res => res.json())
      .then(data => setInfo(data))
      .catch(err => console.error(err));
  }, []);

  if (!info) return <h2>Loading...</h2>;

  return (
    <div>
      <h1 style={{fontSize: '3.5rem', marginBottom: '30px', fontWeight: '900'}}>Pet Project English Learning App</h1>
      
      <div className="info-card">
        <div className="info-text-block">
          <p>
            This <strong>English Learning App</strong> is a dedicated space designed to enhance vocabulary through interactive methods. 
            This project was conceptualized and brought to life by <strong>{info.author}</strong>, driven by the desire to combine effective language learning techniques with modern software engineering practices.
          </p>
          <p>
            The core idea revolves around a seamless user experience where learning meets technology. 
            The entire <strong>Backend</strong> infrastructure, ensuring data integrity and fast response times, was meticulously architected and coded by <strong>{info.author}</strong>. 
            To complement this, the <strong>Frontend</strong> interface was generated using advanced AI assistance from <strong>Gemini 3 PRO</strong>, ensuring a responsive and aesthetic design.
          </p>
          <p style={{marginBottom: 0}}>
            This application serves not only as a tool for learning English words but also as a demonstration of a robust <strong>Full-Stack</strong> implementation, showcasing the power of integrating low-level performance languages with high-level web frameworks.
          </p>
        </div>
      </div>

      <div className="stack-grid">
        <div className="tech-card">
          <div className="card-title">Stack</div>
          <div className="card-content">C++, React+Vite, MongoDB</div>
        </div>
        
        <div className="tech-card">
          <div className="card-title">Library</div>
          <div className="card-content">Crow, nlohmann_json</div>
        </div>
        
        <div className="tech-card">
          <div className="card-title">Architecture</div>
          <div className="card-content">RESTful API, Monolith</div>
        </div>
      </div>
    </div>
  );
}

export default Info;