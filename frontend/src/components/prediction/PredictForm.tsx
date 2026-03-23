import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import type { Drug, PredictionPayload } from '../../types/api';
import { Button } from '../common/Button';

interface PredictFormProps {
  drugs: Drug[];
  cellLines: string[];
  onSubmit: (payload: PredictionPayload) => Promise<void> | void;
  loading?: boolean;
  submitLabel?: string;
  initialValues?: PredictionPayload;
}

export const PredictForm = ({
  drugs,
  cellLines,
  onSubmit,
  loading,
  submitLabel = 'Run Prediction',
  initialValues
}: PredictFormProps) => {
  const { register, handleSubmit, watch } = useForm<PredictionPayload>({
    defaultValues: initialValues || {
      drug1_id: '',
      drug2_id: '',
      cell_line: ''
    }
  });

  const drug1Filter = watch('drug1_id')?.toLowerCase() || '';
  const drug2Filter = watch('drug2_id')?.toLowerCase() || '';

  const filteredDrug1 = useMemo(
    () =>
      drugs
        .filter(
          (item) => item.name.toLowerCase().includes(drug1Filter) || item.id.includes(drug1Filter)
        )
        .slice(0, 15),
    [drug1Filter, drugs]
  );

  const filteredDrug2 = useMemo(
    () =>
      drugs
        .filter(
          (item) => item.name.toLowerCase().includes(drug2Filter) || item.id.includes(drug2Filter)
        )
        .slice(0, 15),
    [drug2Filter, drugs]
  );

  return (
    <form className="grid gap-5" onSubmit={handleSubmit((payload) => onSubmit(payload))}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm text-slate-200">
          <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Drug 1 ID</span>
          <input
            {...register('drug1_id', { required: true })}
            list="drug1-options"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-white/90 shadow-inner outline-none transition focus:-translate-y-[1px] focus:border-brand-300/60 focus:shadow-[0_10px_30px_rgba(125,164,255,0.18)]"
            placeholder="e.g. 740"
          />
          <datalist id="drug1-options">
            {filteredDrug1.map((drug) => (
              <option key={drug.id} value={drug.id}>
                {drug.name}
              </option>
            ))}
          </datalist>
        </label>

        <label className="grid gap-2 text-sm text-slate-200">
          <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Drug 2 ID</span>
          <input
            {...register('drug2_id', { required: true })}
            list="drug2-options"
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-white/90 shadow-inner outline-none transition focus:-translate-y-[1px] focus:border-brand-300/60 focus:shadow-[0_10px_30px_rgba(125,164,255,0.18)]"
            placeholder="e.g. 362856"
          />
          <datalist id="drug2-options">
            {filteredDrug2.map((drug) => (
              <option key={drug.id} value={drug.id}>
                {drug.name}
              </option>
            ))}
          </datalist>
        </label>
      </div>

      <label className="grid gap-2 text-sm text-slate-200">
        <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Cell Line</span>
        <input
          {...register('cell_line', { required: true })}
          list="cell-line-options"
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-white/90 shadow-inner outline-none transition focus:-translate-y-[1px] focus:border-brand-300/60 focus:shadow-[0_10px_30px_rgba(125,164,255,0.18)]"
          placeholder="e.g. OVCAR-3"
        />
        <datalist id="cell-line-options">
          {cellLines.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </label>

      <div className="flex items-center justify-between gap-3">
        <div className="text-xs uppercase tracking-[0.24em] text-slate-500">
          SynergyAI Prediction
        </div>
        <Button type="submit" disabled={loading} className="px-5 py-3 shadow-glow">
          {loading ? 'Processing...' : submitLabel}
        </Button>
      </div>
    </form>
  );
};
