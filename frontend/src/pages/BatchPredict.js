import { useState } from 'react';

import { batchPredict } from '../services/api';

function BatchPredict() {
  const [file, setFile] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadCsv, setDownloadCsv] = useState(null);
  const [batchMetadata, setBatchMetadata] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResults([]);
    setDownloadCsv(null);
    setBatchMetadata(null);

    try {
      const response = await batchPredict(file);
      const responseData = response.data.data;
      setResults(responseData.results || []);
      setDownloadCsv(responseData.download_csv);
      setBatchMetadata({
        total: responseData.total,
        failed: responseData.failed,
        successful: (responseData.total || 0) - (responseData.failed || 0)
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!downloadCsv) return;

    const blob = new Blob([downloadCsv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch_results_${new Date().getTime()}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const successfulRows = results.filter((row) => !row.error);
  const errorRows = results.filter((row) => row.error);

  return (
    <section className="panel">
      <div className="panel__header">
        <p className="eyebrow">Batch</p>
        <h2>Batch Prediction</h2>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>CSV File</span>
          <input
            type="file"
            accept=".csv"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
        </label>

        <button className="button" type="submit" disabled={loading || !file}>
          {loading ? 'Uploading...' : 'Run Batch Prediction'}
        </button>
      </form>

      {error ? <p className="feedback feedback--error">{error}</p> : null}

      {batchMetadata && (
        <div className="summary-grid">
          <div className="metric-box">
            <span>Total Rows</span>
            <strong>{batchMetadata.total}</strong>
          </div>
          <div className="metric-box">
            <span>Successful</span>
            <strong className="status-positive">{batchMetadata.successful}</strong>
          </div>
          <div className="metric-box">
            <span>Failed</span>
            <strong className="status-negative">{batchMetadata.failed}</strong>
          </div>
        </div>
      )}

      {downloadCsv && (
        <div className="button-row">
          <button className="button" onClick={handleDownloadCsv}>
            Download Results CSV
          </button>
        </div>
      )}

      {successfulRows.length > 0 ? (
        <div className="table-wrapper">
          <h3>Successful Rows ({successfulRows.length})</h3>
          <table className="result-table">
            <thead>
              <tr>
                <th>Drug 1</th>
                <th>Drug 2</th>
                <th>Cell Line</th>
                <th className="cell-center">Score</th>
                <th className="cell-center">Type</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {successfulRows.map((row, index) => {
                const statusClass =
                  row.interpretation === 'synergistic'
                    ? 'status-positive'
                    : row.interpretation === 'antagonistic'
                      ? 'status-negative'
                      : 'status-neutral';

                return (
                  <tr key={`${row.drug1_id}-${row.drug2_id}-${index}`}>
                    <td>{row.drug1_id}</td>
                    <td>{row.drug2_id}</td>
                    <td>{row.cell_line}</td>
                    <td className={`cell-center ${statusClass}`}>{Number(row.score).toFixed(3)}</td>
                    <td className="cell-center">{row.interpretation}</td>
                    <td>
                      {row.explanation_summary
                        ? row.explanation_summary.substring(0, 80) + '...'
                        : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {errorRows.length > 0 ? (
        <div className="table-wrapper">
          <h3>Error Rows ({errorRows.length})</h3>
          <table className="result-table">
            <thead>
              <tr>
                <th>Drug 1</th>
                <th>Drug 2</th>
                <th>Cell Line</th>
                <th>Error</th>
              </tr>
            </thead>
            <tbody>
              {errorRows.map((row, index) => (
                <tr key={`${row.drug1_id}-${row.drug2_id}-${index}`}>
                  <td>{String(row.drug1_id ?? '')}</td>
                  <td>{String(row.drug2_id ?? '')}</td>
                  <td>{String(row.cell_line ?? '')}</td>
                  <td className="status-negative">{row.error}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

export default BatchPredict;
