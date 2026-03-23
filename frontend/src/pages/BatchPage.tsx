import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card } from '../components/common/Card';
import { BatchUpload } from '../components/batch/BatchUpload';
import { BatchResultsTable } from '../components/batch/BatchResultsTable';
import { DownloadButton } from '../components/batch/DownloadButton';
import { useBatchPredict } from '../hooks/useBatch';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import { BatchIcon, SparkIcon, ChartIcon } from '../components/common/Icons';

export const BatchPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const batchMutation = useBatchPredict();

  const runBatch = async () => {
    if (!file) return;
    setProgress(0);
    await batchMutation.mutateAsync({ file, onProgress: setProgress });
  };

  const results = batchMutation.data?.results || [];
  const errors = results.filter((item) => item.error);
  const success = results.filter((item) => !item.error);

  return (
    <div className="space-y-5">
      <Helmet>
        <title>SynergyAI Studio • Batch</title>
      </Helmet>

      <Card>
        <h1 className="mb-1 text-2xl font-bold text-white">Batch Prediction</h1>
        <p className="mb-5 text-sm text-slate-300">
          Upload CSV and run high-throughput combination analysis.
        </p>

        <BatchUpload
          selectedFile={file}
          onFileSelect={setFile}
          onSubmit={runBatch}
          loading={batchMutation.isPending}
          progress={progress}
        />

        {batchMutation.isError ? (
          <p className="mt-4 rounded-lg border border-rose-300/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            {batchMutation.error.message}
          </p>
        ) : null}
      </Card>

      {batchMutation.data ? (
        <Card>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <BatchIcon className="h-3.5 w-3.5" /> Total
              </p>
              <p className="text-2xl font-bold text-white">
                <AnimatedCounter value={batchMutation.data.total} />
              </p>
            </div>
            <div className="rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <SparkIcon className="h-3.5 w-3.5" /> Successful
              </p>
              <p className="text-2xl font-bold text-emerald-200">
                <AnimatedCounter value={success.length} />
              </p>
            </div>
            <div className="rounded-xl border border-rose-300/30 bg-rose-500/10 p-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <ChartIcon className="h-3.5 w-3.5" /> Errors
              </p>
              <p className="text-2xl font-bold text-rose-200">
                <AnimatedCounter value={errors.length} />
              </p>
            </div>
          </div>

          <div className="mt-4">
            <DownloadButton csv={batchMutation.data.download_csv} />
          </div>

          <h2 className="mb-2 mt-5 text-lg font-semibold text-white">Result Preview</h2>
          <BatchResultsTable rows={results} />

          {errors.length > 0 ? (
            <div className="mt-4 rounded-xl border border-rose-300/30 bg-rose-500/10 p-3 text-sm text-rose-100">
              <h3 className="mb-2 font-semibold">Errors</h3>
              <ul className="list-disc space-y-1 pl-5">
                {errors.map((item, idx) => (
                  <li key={`${item.source_row}-${idx}`}>
                    Row {item.source_row}: {item.error}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
};
