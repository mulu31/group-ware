import { Decimal } from 'decimal.js';
import { prisma } from '../../database/prisma.js';

export async function getStudentDashboard(userId: string) {
  const memberships = await prisma.groupMember.findMany({
    where: { userId, leftAt: null },
    include: {
      group: {
        include: {
          members: {
            where: { leftAt: null },
            include: { user: { select: { id: true, fullName: true } } },
          },
          projects: {
            select: { id: true, title: true, status: true, currentVersion: true },
          },
        },
      },
    },
  });

  const groupIds = memberships.map((m) => m.groupId);
  const projectIds = memberships.flatMap((m) => m.group.projects.map((p) => p.id));

  const [proposals, eligibleContribs, recentActivity, publishedAssessments] = await Promise.all([
    prisma.proposal.findMany({
      where: { projectId: { in: projectIds } },
      select: { id: true, status: true, title: true, projectId: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contributionRecord.findMany({
      where: {
        status: 'ELIGIBLE',
        assignment: { projectId: { in: projectIds } },
      },
      include: {
        user: { select: { id: true, fullName: true } },
        category: { select: { defaultWeight: true } },
      },
    }),
    prisma.activityEvent.findMany({
      where: { projectId: { in: projectIds } },
      include: { actor: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 15,
    }),
    prisma.assessment.findMany({
      where: { status: 'PUBLISHED', groupId: { in: groupIds } },
      include: {
        assignment: { select: { id: true, title: true } },
        results: { where: { userId } },
      },
      orderBy: { publishedAt: 'desc' },
    }),
  ]);

  // Validated contribution leaderboard (from ELIGIBLE contributions only)
  const scoreMap = new Map<string, { userId: string; fullName: string; validatedScore: Decimal }>();
  for (const m of memberships) {
    for (const gm of m.group.members) {
      if (!scoreMap.has(gm.userId)) {
        scoreMap.set(gm.userId, {
          userId: gm.userId,
          fullName: gm.user.fullName,
          validatedScore: new Decimal(0),
        });
      }
    }
  }

  for (const c of eligibleContribs) {
    const entry = scoreMap.get(c.userId) ?? {
      userId: c.userId,
      fullName: c.user.fullName,
      validatedScore: new Decimal(0),
    };
    entry.validatedScore = entry.validatedScore.plus(
      new Decimal(c.units.toString()).times(c.category.defaultWeight.toString())
    );
    scoreMap.set(c.userId, entry);
  }

  const totalValidated = Array.from(scoreMap.values()).reduce(
    (sum, item) => sum.plus(item.validatedScore),
    new Decimal(0)
  );

  const leaderboard = Array.from(scoreMap.values())
    .map((item) => ({
      userId: item.userId,
      fullName: item.fullName,
      validatedScore: item.validatedScore.toFixed(2),
      contributionPercentage: totalValidated.gt(0)
        ? item.validatedScore.div(totalValidated).times(100).toFixed(2)
        : '0.00',
    }))
    .sort((a, b) => Number(b.validatedScore) - Number(a.validatedScore));

  const proposalStats = {
    total: proposals.length,
    pending: proposals.filter((p) => p.status === 'PENDING').length,
    approved: proposals.filter((p) => p.status === 'APPROVED').length,
    rejected: proposals.filter((p) => p.status === 'REJECTED').length,
    conflicted: proposals.filter((p) => p.status === 'CONFLICTED').length,
  };

  return {
    groups: memberships.map((m) => m.group),
    proposalStats,
    leaderboard,
    recentActivity,
    publishedAssessments,
  };
}

export async function getInstructorDashboard() {
  const [groupCount, projectCount, assignmentCount, pendingReviewCount, proposals, groups, assessments] =
    await Promise.all([
      prisma.group.count(),
      prisma.project.count(),
      prisma.assignment.count(),
      prisma.contributionRecord.count({ where: { status: { in: ['PENDING', 'NEEDS_REVIEW'] } } }),
      prisma.proposal.findMany({ select: { status: true } }),
      prisma.group.findMany({
        include: {
          members: { where: { leftAt: null }, select: { id: true } },
          projects: {
            include: {
              assignments: {
                include: {
                  contributions: {
                    where: { status: 'ELIGIBLE' },
                    include: { category: { select: { defaultWeight: true } } },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.assessment.findMany({
        where: { status: 'PUBLISHED' },
        include: {
          assignment: { select: { title: true } },
          group: { select: { name: true } },
        },
        orderBy: { publishedAt: 'desc' },
        take: 10,
      }),
    ]);

  const groupComparisons = groups.map((g) => {
    let score = new Decimal(0);
    for (const p of g.projects) {
      for (const a of p.assignments) {
        for (const c of a.contributions) {
          score = score.plus(
            new Decimal(c.units.toString()).times(c.category.defaultWeight.toString())
          );
        }
      }
    }
    return {
      groupId: g.id,
      groupName: g.name,
      memberCount: g.members.length,
      validatedScore: Number(score.toFixed(2)),
    };
  });

  const proposalStats = {
    total: proposals.length,
    pending: proposals.filter((p) => p.status === 'PENDING').length,
    approved: proposals.filter((p) => p.status === 'APPROVED').length,
    rejected: proposals.filter((p) => p.status === 'REJECTED').length,
    conflicted: proposals.filter((p) => p.status === 'CONFLICTED').length,
  };

  return {
    summary: {
      groupCount,
      projectCount,
      assignmentCount,
      pendingReviewCount,
    },
    proposalStats,
    groupComparisons,
    recentPublishedAssessments: assessments,
  };
}

export async function getAdminDashboard() {
  const [totalUsers, activeUsers, roleCounts, recentAuditLogs, groupCount, projectCount] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.groupBy({
        by: ['role'],
        _count: { role: true },
      }),
      prisma.auditLog.findMany({
        include: { actor: { select: { id: true, fullName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.group.count(),
      prisma.project.count(),
    ]);

  return {
    summary: {
      totalUsers,
      activeUsers,
      groupCount,
      projectCount,
    },
    roleDistribution: roleCounts.map((r) => ({ role: r.role, count: r._count.role })),
    recentAuditLogs,
  };
}
