import { Button } from '../common/Button';

export const DownloadButton = ({ csv }: { csv: string }) => {
  const handleDownload = () => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `synergy_batch_${Date.now()}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(anchor);
  };

  return <Button onClick={handleDownload}>Download Full Results CSV</Button>;
};
