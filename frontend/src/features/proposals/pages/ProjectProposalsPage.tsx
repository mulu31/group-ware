import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GitPullRequest, Plus, AlertCircle, ArrowRight } from 'lucide-react';
import { proposalService, type ProposalItem } from '../services/proposalService.ts';
import { projectService, type ProjectItem } from '../../projects/services/projectService.ts';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SkeletonGrid,
  Textarea,
  WizardModal,
} from '../../../components/ui/index.ts';

const STATUS_BADGE: Record<
  ProposalItem['status'],
  'warning' | 'success' | 'danger' | 'neutral'
> = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
  WITHDRAWN: 'neutral',
  CONFLICTED: 'danger',
};

export function ProjectProposalsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();
  const toast = useToast();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [operation, setOperation] = useState<'CREATE' | 'UPDATE'>('CREATE');
  const [targetElementId, setTargetElementId] = useState('');
  const [elementType, setElementType] = useState('SECTION');
  const [elementTitle, setElementTitle] = useState('');
  const [contentText, setContentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const baseRoute = user?.role === 'INSTRUCTOR' ? '/instructor' : '/student';

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const [proj, list] = await Promise.all([
        projectService.getProject(projectId),
        proposalService.listByProject(projectId),
      ]);
      setProject(proj);
      setProposals(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load proposals.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSubmitWizard() {
    if (!projectId) return;
    setError(null);
    setSubmitting(true);

    try {
      const change =
        operation === 'CREATE'
          ? {
              operation: 'CREATE' as const,
              elementType,
              title: elementTitle,
              proposedContent: { text: contentText },
            }
          : {
              operation: 'UPDATE' as const,
              projectElementId: targetElementId,
              title: elementTitle || undefined,
              proposedContent: { text: contentText },
            };

      await proposalService.submitProposal(projectId, {
        title,
        description,
        changes: [change],
      });

      toast.success('Proposal Submitted', 'Eligible group members have been notified to vote.');
      setTitle('');
      setDescription('');
      setElementTitle('');
      setContentText('');
      setStep(0);
      setWizardOpen(false);
      await loadData();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to submit proposal.';
      setError(msg);
      toast.error('Submission Failed', msg);
    } finally {
      setSubmitting(false);
    }
  }

  const canProceedStep0 = title.trim().length >= 3 && description.trim().length >= 5;
  const canSubmitStep1 =
    contentText.trim().length > 0 &&
    (operation === 'CREATE' ? elementTitle.trim().length > 0 : targetElementId.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={`${baseRoute}/projects/${projectId}`}
            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            &larr; Back to Project Workspace
          </Link>
          <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Proposals {project ? `· ${project.title}` : ''}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review peer proposals or submit new changesets for strict-majority approval.
          </p>
        </div>

        {user?.role === 'STUDENT' && (
          <Button
            type="button"
            onClick={() => {
              setStep(0);
              setWizardOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            New Proposal
          </Button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={3} layout="list" />
      ) : proposals.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No proposals submitted for this project yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {proposals.map((p) => (
            <Card key={p.id} interactive>
              <CardContent className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <GitPullRequest className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">{p.title}</h3>
                    <Badge variant={STATUS_BADGE[p.status]}>{p.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Proposed by {p.createdBy.fullName} · Base v{p.baseProjectVersion} ·{' '}
                    {p.votingSummary.approvals}/{p.votingSummary.requiredApprovals} approvals
                    required
                  </p>
                </div>
                <Link
                  to={`${baseRoute}/proposals/${p.id}`}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Review &amp; Vote
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <WizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Submit Modification Proposal"
        steps={['Proposal Rationale', 'Element Changeset']}
        currentStep={step}
        onStepChange={setStep}
        onSubmit={handleSubmitWizard}
        submitLabel="Submit Proposal"
        loading={submitting}
        canProceed={step === 0 ? canProceedStep0 : canSubmitStep1}
      >
        {step === 0 ? (
          <div className="space-y-4">
            <Input
              id="propTitle"
              label="Proposal Title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Add System Architecture Section"
            />
            <Textarea
              id="propDesc"
              label="Rationale & Description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why this modification is needed..."
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                id="propOp"
                label="Change Operation"
                value={operation}
                onChange={(e) => setOperation(e.target.value as 'CREATE' | 'UPDATE')}
              >
                <option value="CREATE">CREATE New Element</option>
                <option value="UPDATE">UPDATE Existing Element</option>
              </Select>
              {operation === 'CREATE' ? (
                <Input
                  id="elType"
                  label="Element Type"
                  required
                  value={elementType}
                  onChange={(e) => setElementType(e.target.value)}
                />
              ) : (
                <Select
                  id="targetEl"
                  label="Target Element"
                  required
                  value={targetElementId}
                  onChange={(e) => setTargetElementId(e.target.value)}
                >
                  <option value="">Select element...</option>
                  {(project?.elements ?? []).map((el) => (
                    <option key={el.id} value={el.id}>
                      {el.title} (v{el.version})
                    </option>
                  ))}
                </Select>
              )}
            </div>
            <Input
              id="elTitle"
              label="Element Title"
              required={operation === 'CREATE'}
              value={elementTitle}
              onChange={(e) => setElementTitle(e.target.value)}
            />
            <Textarea
              id="elContent"
              label="Proposed Content"
              required
              rows={4}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Enter proposed content..."
            />
          </div>
        )}
      </WizardModal>
    </div>
  );
}
