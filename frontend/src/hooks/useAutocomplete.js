import { useState, useCallback } from 'react';
import { getDrugs, getCellLines } from '../services/api';

/**
 * Custom hook for autocomplete functionality.
 * Fetches suggestions and provides filtering logic.
 */
export function useAutocomplete(type) {
  // type: "drug" | "cellLine"
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSuggestions = useCallback(
    async (query) => {
      if (!query || query.length < 1) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        let data;
        if (type === 'drug') {
          const response = await getDrugs(query);
          data = response.data.data.drugs || [];
        } else if (type === 'cellLine') {
          const response = await getCellLines();
          const cellLines = response.data.data.cell_lines || [];
          // Filter cell lines by query
          data = cellLines
            .filter(
              (line) => line && line.toLowerCase && line.toLowerCase().includes(query.toLowerCase())
            )
            .map((line) => ({
              id: line,
              name: line
            }));
        }

        setSuggestions(data);
      } catch (err) {
        console.error(`Autocomplete error for ${type}:`, err);
        setError(err.response?.data?.message || err.message);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [type]
  );

  const handleSelect = useCallback((item) => {
    setSuggestions([]);
    return item.id;
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    fetchSuggestions,
    handleSelect,
    clearSuggestions
  };
}
