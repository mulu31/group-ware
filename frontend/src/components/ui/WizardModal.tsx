import type { ReactNode } from 'react';
import { Modal } from './Modal.tsx';
import { Button } from './Button.tsx';

interface WizardModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  steps: string[];
  currentStep: number;
  onStepChange: (step: number) => void;
  onSubmit: () => void | Promise<void>;
  submitLabel?: string;
  loading?: boolean;
  canProceed?: boolean;
  children: ReactNode;
}

export function WizardModal({
  open,
  onClose,
  title,
  steps,
  currentStep,
  onStepChange,
  onSubmit,
  submitLabel = 'Submit',
  loading = false,
  canProceed = true,
  children,
}: WizardModalProps) {
  const isLast = currentStep === steps.length - 1;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="lg"
      footer={
        <div className="flex w-full items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => (currentStep > 0 ? onStepChange(currentStep - 1) : onClose())}
            disabled={loading}
          >
            {currentStep > 0 ? 'Back' : 'Cancel'}
          </Button>
          {isLast ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={loading}
              disabled={!canProceed}
              onClick={() => void onSubmit()}
            >
              {submitLabel}
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!canProceed}
              onClick={() => onStepChange(currentStep + 1)}
            >
              Next Step
            </Button>
          )}
        </div>
      }
    >
      <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {steps.map((label, idx) => {
          const active = idx === currentStep;
          const done = idx < currentStep;
          return (
            <div key={label} className="flex flex-1 items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-xs font-bold ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {idx + 1}
              </span>
              <span
                className={`truncate text-xs font-medium ${
                  active
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
      {children}
    </Modal>
  );
}
