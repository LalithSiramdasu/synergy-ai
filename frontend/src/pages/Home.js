import { useNavigate } from 'react-router-dom';
import DNAVisualization from '../components/DNAVisualization';

function Home() {
  const navigate = useNavigate();

  return (
    <section className="home-hero">
      <DNAVisualization className="dna-visualization--background" />
      <div className="home-hero__overlay"></div>

      <div className="home-hero__content panel panel--hero">
        <p className="eyebrow">Home</p>
        <h1>Drug Synergy Prediction</h1>
        <p className="hero-subtitle">
          Run single predictions, inspect SHAP explanations, and process batch CSV uploads from one
          React interface.
        </p>
        <div className="hero-tags">
          <span className="hero-tag">XGBoost Inference</span>
          <span className="hero-tag">SHAP Explainability</span>
          <span className="hero-tag">Batch CSV Pipeline</span>
        </div>
        <div className="button-row">
          <button className="button" type="button" onClick={() => navigate('/predict')}>
            Start Prediction
          </button>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => navigate('/explain')}
          >
            Open Explainability
          </button>
        </div>
      </div>
    </section>
  );
}

export default Home;
