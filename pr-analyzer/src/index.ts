import { createClient, getChangedFiles, createReview } from './github.js';
import { calculateRisk } from './risk.js';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN!;
const REPO = process.env.GITHUB_REPOSITORY!;
const PR_NUMBER = Number(process.env.PR_NUMBER!);

async function main() {
  const [owner, repo] = REPO.split('/');
  const client = createClient(GITHUB_TOKEN);

  const files = await getChangedFiles(client, owner, repo, PR_NUMBER);
  const riskFindings = calculateRisk(files);

  const summary = [
    `PR #${PR_NUMBER} in ${REPO}`,
    `Changed files: ${files.length}`,
    `Risk findings: ${riskFindings.length}`,
    '',
    'Changed files:',
    files.map(f => ({
      path: f.filename,
      additions: f.additions,
      deletions: f.deletions,
      status: f.status,
    })),
    '',
    'Risk findings:',
    riskFindings.map(f => ({
      file: f.file,
      line: f.line,
      severity: f.severity,
      reason: f.reason,
    })),
  ];

  const riskLevel = riskFindings.some(f => f.severity === 'critical')
    ? 'critical'
    : riskFindings.some(f => f.severity === 'high')
      ? 'high'
      : riskFindings.some(f => f.severity === 'medium')
        ? 'medium'
        : 'low';

  const comment = [
    `## PR Risk Analysis`,
    `**Risk level:** ${riskLevel}`,
    `**Changed files:** ${files.length}`,
    `**Risk findings:** ${riskFindings.length}`,
    '',
    '### Findings',
    riskFindings.length === 0
      ? '- No risky patterns detected.'
      : riskFindings
          .map(
            f =>
              `- **${f.severity}** in \`${f.file}:${f.line}\` — ${f.reason}`,
          )
          .join('\n'),
  ].join('\n');

  await createReview(client, owner, repo, PR_NUMBER, comment);

  console.log(JSON.stringify({ riskLevel, filesCount: files.length, findingsCount: riskFindings.length }));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
