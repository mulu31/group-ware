import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GitPullRequest, History, Layers, ShieldAlert } from 'lucide-react';
import {
  projectService,
  type ProjectItem,
  type ProjectVersionItem,
} from '../services/projectService.ts';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { ApiError } from '../../../services/apiClient.ts';
import { Badge, Card, CardContent, SkeletonPageDetail } from '../../../components/ui/index.ts';

export function ProjectWorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();
  const baseRoute = user?.role === 'INSTRUCTOR' ? '/instructor' : '/student';
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [versions, setVersions] = useState<ProjectVersionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    let active = true;
    Promise.all([
      projectService.getProject(projectId),
      projectService.getProjectVersions(projectId),
    ])
      .then(([proj, hist]) => {
        if (active) {
          setProject(proj);
          setVersions(hist);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load workspace.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return <SkeletonPageDetail />;
  }

  if (error || !project) {
    return (
      <div
        role="alert"
        className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
      >
        {error || 'Project not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            {project.group.name}
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {project.title}
          </h1>
          {project.description && (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {project.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">Committed Version v{project.currentVersion}</Badge>
          <Badge variant="success">{project.status}</Badge>
          <Link
            to={`${baseRoute}/projects/${project.id}/proposals`}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            Proposals &amp; Voting
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-[3px] border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          Committed project elements are read-only. Modifications require a peer-approved proposal
          via the Propose–Approve–Commit workflow.
        </span>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Committed Project Elements
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(project.elements ?? []).map((el) => (
            <Card key={el.id} interactive>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="neutral">{el.elementType}</Badge>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Element v{el.version}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">{el.title}</h3>
                <pre className="overflow-x-auto rounded-[2px] bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  {JSON.stringify(el.content, null, 2)}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Version History
        </h2>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {versions.map((v) => (
              <li
                key={v.id}
                className="flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    v{v.versionNumber}
                  </span>
                  <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-700 dark:text-slate-300">{v.summary}</span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {v.committedBy.fullName} · {new Date(v.createdAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}
