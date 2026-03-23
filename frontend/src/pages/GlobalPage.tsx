import { Helmet } from 'react-helmet-async';
import { Card } from '../components/common/Card';
import { Loader } from '../components/common/Loader';
import { GlobalFeatureImportance } from '../components/global/GlobalFeatureImportance';
import { useGlobalImportance } from '../hooks/useGlobalImportance';
import { Button } from '../components/common/Button';

export const GlobalPage = () => {
  const query = useGlobalImportance();

  return (
    <div className="space-y-5">
      <Helmet>
        <title>SynergyAI Studio • Global Explainability</title>
      </Helmet>

      <Card>
        <h1 className="mb-1 text-2xl font-bold text-white">Global Feature Importance</h1>
        <p className="text-sm text-slate-300">
          Understand model-wide signals and cumulative contribution behavior.
        </p>
      </Card>

      {query.isLoading ? <Loader label="Loading global insights..." /> : null}
      {query.isError ? (
        <Card className="border-rose-200/30 bg-rose-500/5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-rose-100">Could not load global insights</p>
              <p className="text-xs text-rose-50/80">
                {query.error.message ||
                  'The endpoint responded with an error (e.g., 404 Not Found). Verify the API base URL and that /global_explain is available.'}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Check your backend route `/global_explain` and `VITE_API_BASE_URL` in `.env` or
                connect to the correct server, then retry.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => window.location.reload()}>
                Reload page
              </Button>
              <Button onClick={() => query.refetch()}>Retry</Button>
            </div>
          </div>
        </Card>
      ) : null}
      {query.data ? <GlobalFeatureImportance data={query.data} /> : null}
    </div>
  );
};
