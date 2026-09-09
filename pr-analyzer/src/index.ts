import { createClient, getChangedFiles, createReview } from './github.js';
import { calculateRisk } from './risk.js';

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  const pullNumber = Number(process.env.PR_NUMBER);

  if (!token || !repository || !Number.isInteger(pullNumber) || pullNumber <= 0) {
    throw new Error('Missing GITHUB_TOKEN, GITHUB_REPOSITORY, or PR_NUMBER.');
  }

  const [owner, repo] = repository.split('/');

  if (!owner || !repo) {
    throw new Error('GITHUB_REPOSITORY must look like owner/repository.');
  }

  const client = createClient(token);

  const files = await getChangedFiles(client, owner, repo, pullNumber);

  const findings = calculateRisk(
    files.map(file => ({
      filename: file.filename,
      additions: file.additions,
      deletions: file.deletions,
    })),
  );

  const riskLevel = findings.some(finding => finding.severity === 'critical')
    ? 'Critical'
    : findings.some(finding => finding.severity === 'high')
      ? 'High'
      : findings.some(finding => finding.severity === 'medium')
        ? 'Medium'
        : 'Low';

  const summary = [
    '## PR Risk Analysis',
    '',
    `**Risk level:** ${riskLevel}`,
    `**Changed files:** ${files.length}`,
    `**Risk findings:** ${findings.length}`,
    '',
    '### Findings',
    findings.length === 0
      ? '- No significant risks detected.'
      : findings
          .map(
            finding =>
              `- **${finding.severity.toUpperCase()}** [${finding.category}] ${finding.message}${
                finding.file ? ` in \`${finding.file}\`` : ''
              }`,
          )
          .join('\n'),
    '',
    '### Recommendations',
    '- Review authentication and authorization changes carefully.',
    '- Verify database, schema, migration, and configuration changes.',
    '- Test affected User Management flows manually.',
  ].join('\n');

  const inlineComments = findings
    .filter(finding => finding.file && finding.line)
    .map(finding => ({
      path: finding.file!,
      line: finding.line!,
      body: `**${finding.severity.toUpperCase()}** [${finding.category}] ${finding.message}`,
    }));

  await createReview(
    client,
    owner,
    repo,
    pullNumber,
    summary,
    inlineComments,
  );

  console.log(`Posted review with ${findings.length} findings`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
