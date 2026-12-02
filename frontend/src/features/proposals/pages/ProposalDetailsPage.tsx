import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, RotateCcw } from 'lucide-react';
import { proposalService, type ProposalItem } from '../services/proposalService.ts';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  SkeletonPageDetail,
} from '../../../components/ui/index.ts';

export function ProposalDetailsPage() {
  const { proposalId } = useParams<{ proposalId: string }>();
  const { user } = useAuth();
  const toast = useToast();
  const [proposal, setProposal] = useState<ProposalItem | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  const [confirmAction, setConfirmAction] = useState<'REJECT' | 'WITHDRAW' | null>(null);

  const baseRoute = user?.role === 'INSTRUCTOR' ? '/instructor' : '/student';

  const loadProposal = useCallback(async () => {
    if (!proposalId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await proposalService.getById(proposalId);
      setProposal(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load proposal.');
    } finally {
      setLoading(false);
    }
  }, [proposalId]);

  useEffect(() => {
    void loadProposal();
  }, [loadProposal]);

  async function handleVote(decision: 'APPROVE' | 'REJECT') {
    if (!proposalId) return;
    setError(null);
    setActing(true);
    try {
      await proposalService.castVote(proposalId, {
        decision,
        comment: comment || undefined,
      });
      toast.success('Vote Recorded', `You voted ${decision} on this proposal.`);
      setComment('');
      setConfirmAction(null);
      await loadProposal();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to submit vote.';
      setError(msg);
      toast.error('Vote Failed', msg);
    } finally {
      setActing(false);
    }
  }

  async function handleWithdraw() {
    if (!proposalId) return;
    setError(null);
    setActing(true);
    try {
      await proposalService.withdrawProposal(proposalId);
      toast.info('Proposal Withdrawn', 'This proposal is now closed.');
      setConfirmAction(null);
      await loadProposal();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to withdraw proposal.';
      setError(msg);
      toast.error('Withdraw Failed', msg);
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return <SkeletonPageDetail />;
  }

  if (!proposal) {
    return (
      <div
        role="alert"
        className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
      >
        {error || 'Proposal not found.'}
      </div>
    );
  }

  const isCreator = user?.id === proposal.createdById;
  const hasVoted = proposal.votes.some((v) => v.voterId === user?.id);
  const canVote = user?.role === 'STUDENT' && proposal.status === 'PENDING' && !isCreator && !hasVoted;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`${baseRoute}/projects/${proposal.projectId}/proposals`}
          className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          &larr; Back to Project Proposals
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {proposal.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {proposal.description}
            </p>
          </div>
          <Badge variant={proposal.status === 'APPROVED' ? 'success' : 'neutral'}>
            Status: {proposal.status}
          </Badge>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {proposal.status === 'CONFLICTED' && (
        <div className="flex items-center gap-2 rounded-[3px] border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            This proposal conflicted with a newer committed project version and was not applied.
            Please submit a revised proposal against the latest version.
          </span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Proposed Changeset</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {proposal.changes.map((ch) => (
            <div
              key={ch.id}
              className="space-y-2 rounded-[3px] border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex items-center justify-between text-xs">
                <Badge variant="primary">{ch.operation}</Badge>
                <span className="text-slate-500 dark:text-slate-400">
                  {ch.elementType} · {ch.title}
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
                    Before
                  </p>
                  <pre className="overflow-x-auto rounded-[2px] bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                    {ch.beforeContent ? JSON.stringify(ch.beforeContent, null, 2) : '(New element)'}
                  </pre>
                </div>
                <div>
                  <p className="mb-1 text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
                    Proposed
                  </p>
                  <pre className="overflow-x-auto rounded-[2px] bg-indigo-50/60 p-2.5 text-xs text-slate-800 dark:bg-indigo-950/40 dark:text-indigo-200">
                    {ch.proposedContent ? JSON.stringify(ch.proposedContent, null, 2) : '(Deleted)'}
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Peer Voting</CardTitle>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Approvals: {proposal.votingSummary.approvals} / {proposal.votingSummary.requiredApprovals}{' '}
            required ({proposal.votingSummary.eligibleVoters} eligible voters, creator excluded)
          </span>
        </CardHeader>
        <CardContent className="space-y-4">
          {canVote && (
            <div className="space-y-3 rounded-[3px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional review comment..."
                className="w-full rounded-[3px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-3">
                <Button
                  type="button"
                  disabled={acting}
                  onClick={() => handleVote('APPROVE')}
                  className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Proposal
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={acting}
                  onClick={() => setConfirmAction('REJECT')}
                >
                  <XCircle className="h-4 w-4" />
                  Reject Proposal
                </Button>
              </div>
            </div>
          )}

          {isCreator && proposal.status === 'PENDING' && (
            <div className="flex items-center justify-between rounded-[3px] border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <span>You cannot vote on your own proposal under the strict-majority policy.</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={acting}
                onClick={() => setConfirmAction('WITHDRAW')}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Withdraw
              </Button>
            </div>
          )}

          {proposal.votes.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No votes cast yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {proposal.votes.map((v) => (
                <li key={v.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {v.voter.fullName}
                    </span>
                    {v.comment && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{v.comment}</p>
                    )}
                  </div>
                  <Badge variant={v.decision === 'APPROVE' ? 'success' : 'danger'}>
                    {v.decision}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        onConfirm={() =>
          confirmAction === 'REJECT' ? handleVote('REJECT') : handleWithdraw()
        }
        loading={acting}
        title={confirmAction === 'REJECT' ? 'Reject Proposal' : 'Withdraw Proposal'}
        description={
          confirmAction === 'REJECT'
            ? 'Are you sure you want to cast a REJECT vote? Votes are immutable once recorded.'
            : 'Withdraw this pending proposal? It will be closed and cannot be committed.'
        }
        confirmLabel={confirmAction === 'REJECT' ? 'Cast Reject Vote' : 'Withdraw Proposal'}
      />
    </div>
  );
}
