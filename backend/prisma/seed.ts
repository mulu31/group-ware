import 'dotenv/config';
import argon2 from 'argon2';
import { PrismaClient, UserRole, AccountStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || 'Groupware@2026!';
  const passwordHash = await argon2.hash(defaultPassword, { type: argon2.argon2id });

  // 1. Seed Users across all roles & statuses
  const userInputs = [
    {
      email: 'admin@ambou.edu.et',
      fullName: 'System Administrator',
      role: UserRole.SYSTEM_ADMIN,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'instructor@ambou.edu.et',
      fullName: 'Dr. Abebe Bikila',
      role: UserRole.INSTRUCTOR,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'instructor2@ambou.edu.et',
      fullName: 'Prof. Tigist Alemu',
      role: UserRole.INSTRUCTOR,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student1@ambou.edu.et',
      fullName: 'Chaltu Gemechu',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student2@ambou.edu.et',
      fullName: 'Dawit Tadesse',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student3@ambou.edu.et',
      fullName: 'Eleni Mekonnen',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student4@ambou.edu.et',
      fullName: 'Fikadu Bekele',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student5@ambou.edu.et',
      fullName: 'Genet Hailu',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student6@ambou.edu.et',
      fullName: 'Henok Girma',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student7@ambou.edu.et',
      fullName: 'Kalkidan Tesfaye',
      role: UserRole.STUDENT,
      status: AccountStatus.ACTIVE,
    },
    {
      email: 'student8@ambou.edu.et',
      fullName: 'Lema Worku',
      role: UserRole.STUDENT,
      status: AccountStatus.INACTIVE,
    },
  ];

  const userMap = new Map<string, string>();
  for (const u of userInputs) {
    const record = await prisma.user.upsert({
      where: { email: u.email },
      update: { fullName: u.fullName, role: u.role, status: u.status },
      create: {
        email: u.email,
        fullName: u.fullName,
        passwordHash,
        role: u.role,
        status: u.status,
      },
    });
    userMap.set(u.email, record.id);
  }

  // 2. Seed Activity Categories
  const categoryInputs = [
    {
      code: 'PROPOSAL',
      name: 'Proposal Submission',
      description: 'Submitting a structured project modification proposal',
      defaultWeight: '1.0000',
    },
    {
      code: 'MODIFICATION',
      name: 'Committed Modification',
      description: 'Approved and committed project element changes',
      defaultWeight: '3.0000',
    },
    {
      code: 'REVIEW',
      name: 'Peer Review',
      description: 'Substantive peer review of a team proposal',
      defaultWeight: '1.5000',
    },
    {
      code: 'APPROVAL',
      name: 'Proposal Approval',
      description: 'Governance vote approving a valid proposal',
      defaultWeight: '0.5000',
    },
    {
      code: 'REJECTION',
      name: 'Proposal Rejection',
      description: 'Governance vote rejecting a flawed proposal with review rationale',
      defaultWeight: '0.5000',
    },
    {
      code: 'RESEARCH',
      name: 'Research Evidence',
      description: 'Documented research or supporting evidence contribution',
      defaultWeight: '2.0000',
    },
  ];

  const catMap = new Map<string, string>();
  for (const cat of categoryInputs) {
    const record = await prisma.activityCategory.upsert({
      where: { code: cat.code },
      update: {
        name: cat.name,
        description: cat.description,
        defaultWeight: cat.defaultWeight,
      },
      create: cat,
    });
    catMap.set(cat.code, record.id);
  }

  // 3. Seed realistic multi-perspective academic scenario if not already present
  const existingAlpha = await prisma.group.findFirst({
    where: { name: 'SE-401 Group Alpha' },
  });

  if (existingAlpha) {
    console.log('Seed completed: users, categories, and existing demo scenario verified.');
    return;
  }

  const adminId = userMap.get('admin@ambou.edu.et')!;
  const inst1Id = userMap.get('instructor@ambou.edu.et')!;
  const inst2Id = userMap.get('instructor2@ambou.edu.et')!;
  const s1Id = userMap.get('student1@ambou.edu.et')!;
  const s2Id = userMap.get('student2@ambou.edu.et')!;
  const s3Id = userMap.get('student3@ambou.edu.et')!;
  const s4Id = userMap.get('student4@ambou.edu.et')!;
  const s5Id = userMap.get('student5@ambou.edu.et')!;
  const s6Id = userMap.get('student6@ambou.edu.et')!;
  const s7Id = userMap.get('student7@ambou.edu.et')!;

  // Group Alpha (4 students)
  const groupAlpha = await prisma.group.create({
    data: {
      name: 'SE-401 Group Alpha',
      description: 'Software Engineering Senior Design — Section A',
      createdById: inst1Id,
      status: 'ACTIVE',
      members: {
        create: [
          { userId: s1Id, memberRole: 'LEADER' },
          { userId: s2Id, memberRole: 'MEMBER' },
          { userId: s3Id, memberRole: 'MEMBER' },
          { userId: s4Id, memberRole: 'MEMBER' },
        ],
      },
    },
  });

  // Group Beta (3 active students)
  const groupBeta = await prisma.group.create({
    data: {
      name: 'SE-401 Group Beta',
      description: 'Software Engineering Senior Design — Section B',
      createdById: inst1Id,
      status: 'ACTIVE',
      members: {
        create: [
          { userId: s5Id, memberRole: 'LEADER' },
          { userId: s6Id, memberRole: 'MEMBER' },
          { userId: s7Id, memberRole: 'MEMBER' },
        ],
      },
    },
  });

  // Group Gamma (Instructor 2)
  await prisma.group.create({
    data: {
      name: 'IT-302 Security Research',
      description: 'Information Security Case Study Team',
      createdById: inst2Id,
      status: 'ACTIVE',
      members: {
        create: [
          { userId: s1Id, memberRole: 'MEMBER' },
          { userId: s5Id, memberRole: 'LEADER' },
        ],
      },
    },
  });

  // Project Alpha (v3 with 3 committed elements)
  const projectAlpha = await prisma.project.create({
    data: {
      groupId: groupAlpha.id,
      title: 'GROUPWARE Academic Governance Portal',
      description: 'Democratic proposal approval and evidence-based assessment platform.',
      status: 'ACTIVE',
      currentVersion: 3,
      elements: {
        create: [
          {
            elementType: 'OVERVIEW',
            title: 'Project Charter & Scope',
            content: {
              objectives: 'Eliminate free-riding via peer-reviewed commits and weighted grading.',
              institution: 'Ambo University',
            },
            version: 2,
          },
          {
            elementType: 'ARCHITECTURE',
            title: 'Modular Monolith Design',
            content: {
              backend: 'Express + TypeScript + Prisma + PostgreSQL',
              frontend: 'React + Tailwind + Recharts',
            },
            version: 1,
          },
          {
            elementType: 'REQUIREMENTS',
            title: 'Strict Majority Governance Rules',
            content: {
              rule: 'Approvals > EligibleVoters / 2 (creator excluded)',
              atomicity: 'PostgreSQL SERIALIZABLE / FOR UPDATE transaction',
            },
            version: 1,
          },
        ],
      },
    },
    include: { elements: true },
  });

  const alphaAssign1 = await prisma.assignment.create({
    data: {
      projectId: projectAlpha.id,
      createdById: inst1Id,
      title: 'Phase 1: Requirements & Architecture',
      description: 'Deliverable covering SRS, BRS, and database ER design.',
      maximumMarks: '50.00',
      status: 'GRADED',
    },
  });

  const alphaAssign2 = await prisma.assignment.create({
    data: {
      projectId: projectAlpha.id,
      createdById: inst1Id,
      title: 'Phase 2: Governance & Assessment Engine',
      description: 'Full implementation of Propose–Approve–Commit and automated grading.',
      maximumMarks: '100.00',
      status: 'ACTIVE',
    },
  });

  // Project Beta
  const projectBeta = await prisma.project.create({
    data: {
      groupId: groupBeta.id,
      title: 'Smart Campus Attendance System',
      description: 'QR-verified lecture attendance and analytics dashboard.',
      status: 'ACTIVE',
      currentVersion: 1,
      elements: {
        create: [
          {
            elementType: 'OVERVIEW',
            title: 'System Overview',
            content: { summary: 'Mobile-friendly QR check-in for university lectures.' },
            version: 1,
          },
        ],
      },
    },
  });

  await prisma.assignment.create({
    data: {
      projectId: projectBeta.id,
      createdById: inst1Id,
      title: 'Prototype Milestone 1',
      maximumMarks: '50.00',
      status: 'ACTIVE',
    },
  });

  // Proposals for Project Alpha (APPROVED, PENDING, REJECTED, CONFLICTED)
  const propApproved = await prisma.proposal.create({
    data: {
      projectId: projectAlpha.id,
      createdById: s1Id,
      baseProjectVersion: 1,
      status: 'APPROVED',
      title: 'Define Modular Monolith Architecture',
      description: 'Establish Express + Prisma + PostgreSQL architecture baseline.',
      decidedAt: new Date(Date.now() - 86400_000 * 5),
      committedAt: new Date(Date.now() - 86400_000 * 5),
      changes: {
        create: {
          operation: 'CREATE',
          elementType: 'ARCHITECTURE',
          title: 'Modular Monolith Design',
          proposedContent: { backend: 'Express + TypeScript + Prisma + PostgreSQL' },
        },
      },
      votes: {
        create: [
          { voterId: s2Id, decision: 'APPROVE', comment: 'Clean separation of concerns.' },
          { voterId: s3Id, decision: 'APPROVE', comment: 'Matches design.md.' },
        ],
      },
    },
  });

  await prisma.projectVersion.createMany({
    data: [
      {
        projectId: projectAlpha.id,
        versionNumber: 1,
        committedById: inst1Id,
        summary: 'Initial project creation',
        snapshot: { elements: [] },
      },
      {
        projectId: projectAlpha.id,
        versionNumber: 2,
        proposalId: propApproved.id,
        committedById: s1Id,
        summary: propApproved.title,
        snapshot: { elements: projectAlpha.elements },
      },
    ],
  });

  // Pending Proposal for Project Alpha
  await prisma.proposal.create({
    data: {
      projectId: projectAlpha.id,
      createdById: s2Id,
      baseProjectVersion: 3,
      status: 'PENDING',
      title: 'Add SSE Real-Time Event Specification',
      description: 'Document Server-Sent Events contract for live dashboard updates.',
      changes: {
        create: {
          operation: 'UPDATE',
          projectElementId: projectAlpha.elements[1].id,
          elementType: 'ARCHITECTURE',
          title: 'Modular Monolith Design',
          baseElementVersion: 1,
          beforeContent: { backend: 'Express + TypeScript + Prisma + PostgreSQL' },
          proposedContent: {
            backend: 'Express + TypeScript + Prisma + PostgreSQL + SSE',
            frontend: 'React + Tailwind + Recharts',
          },
        },
      },
      votes: {
        create: [{ voterId: s1Id, decision: 'APPROVE', comment: 'Good addition for Phase 7.' }],
      },
    },
  });

  // Rejected Proposal for Project Alpha
  await prisma.proposal.create({
    data: {
      projectId: projectAlpha.id,
      createdById: s4Id,
      baseProjectVersion: 2,
      status: 'REJECTED',
      title: 'Remove Peer Review Requirement for Minor Edits',
      description: 'Allow direct edits without voting for typo fixes.',
      decidedAt: new Date(Date.now() - 86400_000 * 3),
      changes: {
        create: {
          operation: 'UPDATE',
          projectElementId: projectAlpha.elements[2].id,
          elementType: 'REQUIREMENTS',
          title: 'Strict Majority Governance Rules',
          baseElementVersion: 1,
          beforeContent: { rule: 'Approvals > EligibleVoters / 2' },
          proposedContent: { rule: 'Optional voting' },
        },
      },
      votes: {
        create: [
          { voterId: s1Id, decision: 'REJECT', comment: 'Violates BR-03 governance.' },
          { voterId: s2Id, decision: 'REJECT', comment: 'All edits must go through proposals.' },
        ],
      },
    },
  });

  // ActivityEvents & ContributionRecords across statuses
  const ae1 = await prisma.activityEvent.create({
    data: {
      actorId: s1Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign1.id,
      eventType: 'PROPOSAL_COMMITTED',
      resourceType: 'Proposal',
      resourceId: propApproved.id,
      metadata: { versionNumber: 2 },
    },
  });
  const ae2 = await prisma.activityEvent.create({
    data: {
      actorId: s2Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign1.id,
      eventType: 'PROPOSAL_COMMITTED',
      resourceType: 'Proposal',
      resourceId: propApproved.id,
      metadata: { role: 'Architecture co-author' },
    },
  });
  const ae3 = await prisma.activityEvent.create({
    data: {
      actorId: s3Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign1.id,
      eventType: 'PROPOSAL_APPROVED_VOTE',
      resourceType: 'ProposalVote',
      resourceId: propApproved.id,
      metadata: {},
    },
  });
  const ae4 = await prisma.activityEvent.create({
    data: {
      actorId: s4Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign1.id,
      eventType: 'PROPOSAL_SUBMITTED',
      resourceType: 'Proposal',
      resourceId: propApproved.id,
      metadata: {},
    },
  });
  const aePending = await prisma.activityEvent.create({
    data: {
      actorId: s2Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign2.id,
      eventType: 'PROPOSAL_SUBMITTED',
      resourceType: 'Proposal',
      resourceId: projectAlpha.id,
      metadata: { title: 'Add SSE Real-Time Event Specification' },
    },
  });

  await prisma.contributionRecord.create({
    data: {
      activityEventId: ae1.id,
      userId: s1Id,
      assignmentId: alphaAssign1.id,
      categoryId: catMap.get('MODIFICATION')!,
      units: '1.5000',
      status: 'ELIGIBLE',
      validations: {
        create: {
          reviewerId: inst1Id,
          decision: 'APPROVED',
          reason: 'Core architecture specification committed and verified.',
        },
      },
    },
  });

  await prisma.contributionRecord.create({
    data: {
      activityEventId: ae2.id,
      userId: s2Id,
      assignmentId: alphaAssign1.id,
      categoryId: catMap.get('MODIFICATION')!,
      units: '1.0000',
      status: 'ELIGIBLE',
      validations: {
        create: {
          reviewerId: inst1Id,
          decision: 'APPROVED',
          reason: 'Verified database schema contribution.',
        },
      },
    },
  });

  await prisma.contributionRecord.create({
    data: {
      activityEventId: ae3.id,
      userId: s3Id,
      assignmentId: alphaAssign1.id,
      categoryId: catMap.get('REVIEW')!,
      units: '1.0000',
      status: 'ELIGIBLE',
      validations: {
        create: {
          reviewerId: inst1Id,
          decision: 'APPROVED',
          reason: 'Substantive peer review comments verified.',
        },
      },
    },
  });

  await prisma.contributionRecord.create({
    data: {
      activityEventId: ae4.id,
      userId: s4Id,
      assignmentId: alphaAssign1.id,
      categoryId: catMap.get('PROPOSAL')!,
      units: '1.0000',
      status: 'REJECTED',
      validations: {
        create: {
          reviewerId: inst1Id,
          decision: 'REJECTED',
          reason: 'Proposal attempted to bypass core governance rule.',
        },
      },
    },
  });

  // Pending contribution for Instructor Review Queue
  await prisma.contributionRecord.create({
    data: {
      activityEventId: aePending.id,
      userId: s2Id,
      assignmentId: alphaAssign2.id,
      categoryId: catMap.get('PROPOSAL')!,
      units: '1.0000',
      status: 'PENDING',
    },
  });

  // Published Assessment & Immutable Snapshot for Phase 1
  const policy1 = await prisma.assessmentPolicy.create({
    data: {
      assignmentId: alphaAssign1.id,
      version: 1,
      name: 'Standard Weighted Rubric v1',
      status: 'ACTIVE',
      calculationConfig: {
        roundingPolicy: 'HALF_UP_2DP_LARGEST_REMAINDER',
        calculationVersion: '1.0.0',
      },
      weights: {
        create: [
          { categoryId: catMap.get('MODIFICATION')!, weight: '3.0000' },
          { categoryId: catMap.get('REVIEW')!, weight: '1.5000' },
          { categoryId: catMap.get('PROPOSAL')!, weight: '1.0000' },
        ],
      },
    },
  });

  const assessment1 = await prisma.assessment.create({
    data: {
      assignmentId: alphaAssign1.id,
      groupId: groupAlpha.id,
      policyId: policy1.id,
      status: 'PUBLISHED',
      maximumMarks: '50.00',
      publishedAt: new Date(Date.now() - 86400_000 * 2),
      publishedById: inst1Id,
      results: {
        create: [
          {
            userId: s1Id,
            contributionScore: '4.5000',
            contributionPercentage: '50.0000',
            awardedMarks: '25.00',
          },
          {
            userId: s2Id,
            contributionScore: '3.0000',
            contributionPercentage: '33.3333',
            awardedMarks: '16.67',
          },
          {
            userId: s3Id,
            contributionScore: '1.5000',
            contributionPercentage: '16.6667',
            awardedMarks: '8.33',
          },
          {
            userId: s4Id,
            contributionScore: '0.0000',
            contributionPercentage: '0.0000',
            awardedMarks: '0.00',
          },
        ],
      },
    },
    include: { results: true },
  });

  await prisma.assessmentSnapshot.create({
    data: {
      assessmentId: assessment1.id,
      snapshotVersion: 1,
      calculationVersion: '1.0.0',
      policySnapshot: { name: policy1.name, version: 1 },
      membershipSnapshot: [
        { userId: s1Id, fullName: 'Chaltu Gemechu', memberRole: 'LEADER' },
        { userId: s2Id, fullName: 'Dawit Tadesse', memberRole: 'MEMBER' },
        { userId: s3Id, fullName: 'Eleni Mekonnen', memberRole: 'MEMBER' },
        { userId: s4Id, fullName: 'Fikadu Bekele', memberRole: 'MEMBER' },
      ],
      inputSnapshot: { totalEligibleScore: '9.0000' },
      outputSnapshot: assessment1.results,
    },
  });

  // Notifications & AuditLogs
  await prisma.notification.createMany({
    data: [
      {
        recipientId: s1Id,
        type: 'ASSESSMENT_PUBLISHED',
        title: 'Assessment Results Published',
        message: 'Individual marks for "Phase 1: Requirements & Architecture" are now available.',
        resourceType: 'Assessment',
        resourceId: assessment1.id,
      },
      {
        recipientId: s3Id,
        type: 'NEW_PROPOSAL',
        title: 'New Proposal Submitted',
        message: 'Dawit Tadesse submitted "Add SSE Real-Time Event Specification".',
        resourceType: 'Project',
        resourceId: projectAlpha.id,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        actorId: adminId,
        action: 'SYSTEM_SEED_COMPLETED',
        entityType: 'System',
        metadata: { groups: 3, users: userInputs.length },
      },
      {
        actorId: inst1Id,
        action: 'ASSESSMENT_PUBLISHED',
        entityType: 'Assessment',
        entityId: assessment1.id,
        metadata: { assignment: alphaAssign1.title },
      },
    ],
  });

  // Security Recovery Hints for Students & Instructors (answer: "ambo")
  const defaultHintAnswerHash = await argon2.hash('ambo', { type: argon2.argon2id });
  const hintEmails = [
    'instructor@ambou.edu.et',
    'instructor2@ambou.edu.et',
    'student1@ambou.edu.et',
    'student2@ambou.edu.et',
    'student3@ambou.edu.et',
    'student4@ambou.edu.et',
    'student5@ambou.edu.et',
    'student6@ambou.edu.et',
    'student7@ambou.edu.et',
  ];

  for (const email of hintEmails) {
    const uid = userMap.get(email);
    if (!uid) continue;
    const existingCount = await prisma.userSecurityHint.count({ where: { userId: uid } });
    if (existingCount === 0) {
      await prisma.userSecurityHint.createMany({
        data: [
          {
            userId: uid,
            question: 'What city is your university located in?',
            answerHash: defaultHintAnswerHash,
          },
          {
            userId: uid,
            question: 'What was your childhood nickname?',
            answerHash: defaultHintAnswerHash,
          },
        ],
      });
    }
  }

  // Additional detailed multi-paragraph proposals & supervision records
  const richProposal1 = await prisma.proposal.create({
    data: {
      projectId: projectAlpha.id,
      createdById: s1Id,
      baseProjectVersion: 2,
      title: 'Refine PostgreSQL Row-Level Locking & Transaction Boundaries',
      description:
        'Updated the concurrency specification after load-testing revealed potential race conditions when two peers submit the final majority vote simultaneously.\n\nThis revision documents SELECT ... FOR UPDATE row locking on the Proposal row inside prisma.$transaction and adds deterministic version-conflict detection before committing element snapshots.',
      status: 'APPROVED',
      decidedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      committedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      changes: {
        create: [
          {
            operation: 'UPDATE',
            elementType: 'ARCHITECTURE',
            title: 'Concurrency & Transaction Control',
            beforeContent: {
              body: 'Proposals are committed using standard Prisma updates after checking vote counts in the service layer.',
            },
            proposedContent: {
              body: 'Proposals acquire an exclusive PostgreSQL row lock (SELECT ... FOR UPDATE) inside prisma.$transaction. Version mismatches against project.currentVersion transition the proposal to CONFLICTED without mutating committed elements.',
            },
          },
        ],
      },
    },
  });

  const richActivity1 = await prisma.activityEvent.create({
    data: {
      actorId: s1Id,
      projectId: projectAlpha.id,
      assignmentId: alphaAssign1.id,
      eventType: 'PROPOSAL_COMMITTED',
      resourceType: 'Proposal',
      resourceId: richProposal1.id,
      metadata: {
        proposalId: richProposal1.id,
        summary: 'Transactional row-level locking specification committed after 3/3 peer votes.',
      },
    },
  });

  const modCat = await prisma.activityCategory.findUnique({ where: { code: 'MODIFICATION' } });
  if (modCat) {
    const richContrib = await prisma.contributionRecord.create({
      data: {
        activityEventId: richActivity1.id,
        userId: s1Id,
        assignmentId: alphaAssign1.id,
        categoryId: modCat.id,
        units: '2.0000',
        status: 'ELIGIBLE',
      },
    });
    await prisma.contributionValidation.create({
      data: {
        contributionRecordId: richContrib.id,
        reviewerId: inst1Id,
        decision: 'APPROVED',
        reason:
          'Verified against PostgreSQL concurrency integration tests. Clear before-and-after architectural improvement eliminating race conditions.',
      },
    });
  }

  await prisma.proposal.create({
    data: {
      projectId: projectAlpha.id,
      createdById: s3Id,
      baseProjectVersion: 2,
      title: 'Add Offline Service Worker Caching Strategy for Campus Wi-Fi',
      description:
        'Introduced stale-while-revalidate caching for static assets and network-first fallback for read-only dashboard payloads.\n\nEnsures students can review their published assessment breakdowns and group membership even during intermittent campus connectivity.',
      status: 'PENDING',
      changes: {
        create: [
          {
            operation: 'CREATE',
            elementType: 'REQUIREMENT',
            title: 'PWA Offline Resilience Policy',
            beforeContent: null,
            proposedContent: {
              body: 'Static shell and localization bundles use stale-while-revalidate caching; authenticated mutations are blocked cleanly with an Offline Mode indicator.',
            },
          },
        ],
      },
    },
  });

  // Additional audit logs for rich timeline
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: s2Id,
        action: 'PROPOSAL_VOTED',
        entityType: 'Proposal',
        entityId: richProposal1.id,
        metadata: { decision: 'APPROVE', comment: 'Confirmed lock ordering prevents deadlocks.' },
      },
      {
        actorId: s5Id,
        action: 'GROUP_MEMBER_ADDED',
        entityType: 'GroupMember',
        metadata: { group: 'Team Beta', role: 'LEADER' },
      },
      {
        actorId: s6Id,
        action: 'PROPOSAL_CREATED',
        entityType: 'Proposal',
        metadata: { project: 'Distributed Cache Monitor' },
      },
    ],
  });

  console.log('Seed completed: multi-perspective users, security hints, rich changelogs, groups, projects, proposals, contributions, and assessments ready.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
