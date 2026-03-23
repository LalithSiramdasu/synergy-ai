import { useState } from 'react';

import { predict } from '../services/api';
import { useAutocomplete } from '../hooks/useAutocomplete';

const initialFormState = {
  drug1_id: '',
  drug2_id: '',
  cell_line: ''
};

const interpretationClassMap = {
  synergistic: 'result-card__badge result-card__badge--synergistic',
  antagonistic: 'result-card__badge result-card__badge--antagonistic',
  additive: 'result-card__badge result-card__badge--additive'
};

function Predict() {
  const [formData, setFormData] = useState(initialFormState);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Autocomplete hooks
  const drug1Autocomplete = useAutocomplete('drug');
  const drug2Autocomplete = useAutocomplete('drug');
  const cellLineAutocomplete = useAutocomplete('cellLine');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));

    // Fetch suggestions
    if (name === 'drug1_id') {
      drug1Autocomplete.fetchSuggestions(value);
    } else if (name === 'drug2_id') {
      drug2Autocomplete.fetchSuggestions(value);
    } else if (name === 'cell_line') {
      cellLineAutocomplete.fetchSuggestions(value);
    }
  };

  const handleSuggestionSelect = (fieldName, suggestion) => {
    setFormData((current) => ({
      ...current,
      [fieldName]: suggestion.id
    }));

    if (fieldName === 'drug1_id') {
      drug1Autocomplete.clearSuggestions();
    } else if (fieldName === 'drug2_id') {
      drug2Autocomplete.clearSuggestions();
    } else if (fieldName === 'cell_line') {
      cellLineAutocomplete.clearSuggestions();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await predict(formData);
      setResult(response.data.data);
      drug1Autocomplete.clearSuggestions();
      drug2Autocomplete.clearSuggestions();
      cellLineAutocomplete.clearSuggestions();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <p className="eyebrow">Predict</p>
        <h2>Single Prediction</h2>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>drug1_id</span>
          <div className="autocomplete">
            <input
              name="drug1_id"
              value={formData.drug1_id}
              onChange={handleChange}
              placeholder="Enter drug1_id"
              autoComplete="off"
            />
            {drug1Autocomplete.suggestions.length > 0 && (
              <ul className="suggestion-list">
                {drug1Autocomplete.suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    onClick={() => handleSuggestionSelect('drug1_id', suggestion)}
                    className="suggestion-item"
                  >
                    {suggestion.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </label>

        <label className="field">
          <span>drug2_id</span>
          <div className="autocomplete">
            <input
              name="drug2_id"
              value={formData.drug2_id}
              onChange={handleChange}
              placeholder="Enter drug2_id"
              autoComplete="off"
            />
            {drug2Autocomplete.suggestions.length > 0 && (
              <ul className="suggestion-list">
                {drug2Autocomplete.suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    onClick={() => handleSuggestionSelect('drug2_id', suggestion)}
                    className="suggestion-item"
                  >
                    {suggestion.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </label>

        <label className="field">
          <span>cell_line</span>
          <div className="autocomplete">
            <input
              name="cell_line"
              value={formData.cell_line}
              onChange={handleChange}
              placeholder="Enter cell_line"
              autoComplete="off"
            />
            {cellLineAutocomplete.suggestions.length > 0 && (
              <ul className="suggestion-list">
                {cellLineAutocomplete.suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    onClick={() => handleSuggestionSelect('cell_line', suggestion)}
                    className="suggestion-item"
                  >
                    {suggestion.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </label>

        <button className="button" type="submit" disabled={loading}>
          {loading ? 'Predicting...' : 'Run Prediction'}
        </button>
      </form>

      {error ? <p className="feedback feedback--error">{error}</p> : null}

      {result ? (
        <section className="result-card">
          <div className="result-card__score">{Number(result.score).toFixed(3)}</div>
          <div className={interpretationClassMap[result.interpretation] || 'result-card__badge'}>
            {result.interpretation}
          </div>
          <dl className="result-card__details">
            <div className="metric-box">
              <dt>Drug 1</dt>
              <dd>{result.drug1_id}</dd>
            </div>
            <div className="metric-box">
              <dt>Drug 2</dt>
              <dd>{result.drug2_id}</dd>
            </div>
            <div className="metric-box">
              <dt>Cell Line</dt>
              <dd>{result.cell_line}</dd>
            </div>
            <div className="metric-box">
              <dt>Model</dt>
              <dd>{result.model_used}</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </section>
  );
}

export default Predict;
