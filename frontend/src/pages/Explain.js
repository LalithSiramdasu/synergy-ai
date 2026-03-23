import { useState } from 'react';

import { explain } from '../services/api';
import { useAutocomplete } from '../hooks/useAutocomplete';

const initialFormState = {
  drug1_id: '',
  drug2_id: '',
  cell_line: ''
};

function Explain() {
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
      const response = await explain(formData);
      const payload = response.data.data;
      const topFeatures = [...payload.top_features].sort(
        (left, right) => Math.abs(right.value) - Math.abs(left.value)
      );
      setResult({ ...payload, top_features: topFeatures });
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
        <p className="eyebrow">Explain</p>
        <h2>SHAP Explainability</h2>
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
          {loading ? 'Explaining...' : 'Get Explanation'}
        </button>
      </form>

      {error ? <p className="feedback feedback--error">{error}</p> : null}

      {result ? (
        <section className="panel panel--nested">
          {result.summary && (
            <div className="summary-card">
              <h3>Summary</h3>
              <p>{result.summary.headline}</p>
              {result.summary.bullets && result.summary.bullets.length > 0 && (
                <ul>
                  {result.summary.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="result-meta">
            <div className="metric-box">
              <span>Base Value</span>
              <strong>{Number(result.base_value).toFixed(3)}</strong>
            </div>
            <div className="metric-box">
              <span>Prediction</span>
              <strong>{Number(result.prediction).toFixed(3)}</strong>
            </div>
            {result.explanation_method && (
              <div className="metric-box">
                <span>Method</span>
                <strong>{result.explanation_method}</strong>
              </div>
            )}
          </div>

          {result.grouped_contributions && result.grouped_contributions.length > 0 && (
            <div className="group-table-wrap">
              <h3>Feature Groups</h3>
              <table className="result-table">
                <thead>
                  <tr>
                    <th>Group</th>
                    <th className="cell-center">Net Value</th>
                    <th className="cell-center">Features</th>
                    <th>Top Feature</th>
                  </tr>
                </thead>
                <tbody>
                  {result.grouped_contributions.map((group) => {
                    const statusClass =
                      group.net_value > 0
                        ? 'status-positive'
                        : group.net_value < 0
                          ? 'status-negative'
                          : 'status-neutral';

                    return (
                      <tr key={group.group}>
                        <td>{group.group}</td>
                        <td className={`cell-center ${statusClass}`}>
                          {Number(group.net_value).toFixed(3)}
                        </td>
                        <td className="cell-center">{group.feature_count}</td>
                        <td>
                          {group.top_feature ? (
                            <span title={group.top_feature.feature}>
                              {group.top_feature.short_label}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div>
            <h3>Top Features</h3>
            <ul className="feature-list">
              {result.top_features.map((feature) => (
                <li key={feature.feature} className="feature-list__item">
                  <div>
                    <div className="feature-title">{feature.short_label || feature.feature}</div>
                    {feature.group && <div className="feature-subtitle">{feature.group}</div>}
                  </div>
                  <strong
                    className={
                      feature.value > 0
                        ? 'status-positive'
                        : feature.value < 0
                          ? 'status-negative'
                          : 'status-neutral'
                    }
                  >
                    {Number(feature.value).toFixed(4)}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </section>
  );
}

export default Explain;
