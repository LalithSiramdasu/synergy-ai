import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '../common/Button';

interface BatchUploadProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onSubmit: () => void;
  loading?: boolean;
  progress?: number;
}

export const BatchUpload = ({
  selectedFile,
  onFileSelect,
  onSubmit,
  loading,
  progress
}: BatchUploadProps) => {
  const onDrop = useCallback(
    (files: File[]) => {
      const next = files[0] || null;
      onFileSelect(next);
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    accept: { 'text/csv': ['.csv'] }
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-2xl border border-dashed p-6 text-center transition ${
          isDragActive
            ? 'border-brand-300 bg-brand-500/10'
            : 'border-white/20 bg-slate-950/40 hover:border-brand-300/50'
        }`}
      >
        <input {...getInputProps()} />
        <p className="text-sm text-slate-200">
          {selectedFile
            ? `Selected: ${selectedFile.name}`
            : 'Drag & drop CSV file here, or click to choose file (max 5 MB)'}
        </p>
      </div>

      {typeof progress === 'number' && loading ? (
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-indigo-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      <Button onClick={onSubmit} disabled={!selectedFile || loading}>
        {loading ? 'Uploading...' : 'Run Batch Prediction'}
      </Button>
    </div>
  );
};
