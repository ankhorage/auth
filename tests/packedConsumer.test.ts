import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, test } from 'bun:test';

/*** Run a command and report its output when the packed-consumer boundary fails. */
const runAsync = async (command: string[], cwd: string): Promise<void> => {
  const process = Bun.spawn(command, { cwd, stderr: 'pipe', stdout: 'pipe' });
  const exitCode = await process.exited;

  if (exitCode === 0) return;

  throw new Error(
    `${command.join(' ')} failed:\n${await new Response(process.stdout).text()}${await new Response(process.stderr).text()}`,
  );
};

test('packed fresh consumer imports and type-checks the public entrypoints', async () => {
  const consumerDirectory = await mkdtemp(join(tmpdir(), 'ankhorage-auth-consumer-'));

  try {
    await runAsync(
      ['bun', 'pm', 'pack', '--destination', consumerDirectory, '--quiet'],
      process.cwd(),
    );
    const packedFiles = await Array.fromAsync(
      new Bun.Glob('*.tgz').scan({ cwd: consumerDirectory }),
    );
    const packedTarball = packedFiles.at(0);

    expect(packedTarball).toBeDefined();
    await writeFile(join(consumerDirectory, 'package.json'), '{"type":"module"}\n');
    await runAsync(['bun', 'add', `./${packedTarball}`], consumerDirectory);
    await runAsync(['bun', 'add', '--dev', 'typescript'], consumerDirectory);
    const packageManifestPath = join(
      consumerDirectory,
      'node_modules',
      '@ankhorage',
      'auth',
      'package.json',
    );
    const requireFromAuth = createRequire(packageManifestPath);
    expect(requireFromAuth.resolve('@ankhorage/contracts/auth')).toContain('@ankhorage/contracts');
    const packageManifest = JSON.parse(await readFile(packageManifestPath, 'utf8')) as {
      readonly dependencies: Readonly<Record<string, string>>;
    };
    expect(Object.keys(packageManifest.dependencies).sort()).toEqual([
      '@ankhorage/contracts',
      '@ankhorage/store',
    ]);
    expect(packageManifest.dependencies['@ankhorage/contracts']).toBe('26.0.0');
    expect(packageManifest.dependencies['@ankhorage/store']).toMatch(/^\^0\.2\.\d+$/);
    await writeFile(
      join(consumerDirectory, 'consumer.ts'),
      `import type {
  AuthPort,
  AuthorizationAttempt,
  AuthorizationAttemptPersistencePort,
  ConsumeAuthorizationAttemptResult,
  CreateAuthorizationAttemptResult,
  CreateSessionResult,
  DurableSession,
  EncryptedPayload,
  ReadSessionResult,
  RevokeSessionResult,
  RotateSessionResult,
  SessionPersistencePort,
  SessionSubject,
} from '@ankhorage/auth';
import { CAPABILITIES } from '@ankhorage/auth/capabilities';
import type {
  AuthorizationAttempt as PersistenceAuthorizationAttempt,
  AuthorizationAttemptPersistencePort as PersistenceAuthorizationAttemptPersistencePort,
  ConsumeAuthorizationAttemptResult as PersistenceConsumeAuthorizationAttemptResult,
  CreateAuthorizationAttemptResult as PersistenceCreateAuthorizationAttemptResult,
  CreateSessionResult as PersistenceCreateSessionResult,
  DurableSession as PersistenceDurableSession,
  EncryptedPayload as PersistenceEncryptedPayload,
  ReadSessionResult as PersistenceReadSessionResult,
  RevokeSessionResult as PersistenceRevokeSessionResult,
  RotateSessionResult as PersistenceRotateSessionResult,
  SessionPersistencePort as PersistenceSessionPersistencePort,
  SessionSubject as PersistenceSessionSubject,
} from '@ankhorage/auth/persistence';
import packageManifest from '@ankhorage/auth/package.json' with { type: 'json' };

type ConsumerAuthPort = AuthPort;
type ConsumerRootPersistenceContracts = [
  AuthorizationAttempt,
  AuthorizationAttemptPersistencePort,
  ConsumeAuthorizationAttemptResult,
  CreateAuthorizationAttemptResult,
  CreateSessionResult,
  DurableSession,
  EncryptedPayload,
  ReadSessionResult,
  RevokeSessionResult,
  RotateSessionResult,
  SessionPersistencePort,
  SessionSubject,
];
type ConsumerPersistenceEntrypointContracts = [
  PersistenceAuthorizationAttempt,
  PersistenceAuthorizationAttemptPersistencePort,
  PersistenceConsumeAuthorizationAttemptResult,
  PersistenceCreateAuthorizationAttemptResult,
  PersistenceCreateSessionResult,
  PersistenceDurableSession,
  PersistenceEncryptedPayload,
  PersistenceReadSessionResult,
  PersistenceRevokeSessionResult,
  PersistenceRotateSessionResult,
  PersistenceSessionPersistencePort,
  PersistenceSessionSubject,
];
if (CAPABILITIES.length !== 9 || packageManifest.name !== '@ankhorage/auth') throw new Error('public entrypoint failed');
void (undefined as ConsumerAuthPort | undefined);
void (undefined as ConsumerRootPersistenceContracts | ConsumerPersistenceEntrypointContracts | undefined);
`,
    );
    await runAsync(['bun', 'consumer.ts'], consumerDirectory);
    await runAsync(
      [
        'bun',
        'run',
        'tsc',
        '--noEmit',
        '--module',
        'NodeNext',
        '--moduleResolution',
        'NodeNext',
        '--strict',
        '--skipLibCheck',
        'consumer.ts',
      ],
      consumerDirectory,
    );
  } finally {
    await rm(consumerDirectory, { force: true, recursive: true });
  }
}, 30_000);
