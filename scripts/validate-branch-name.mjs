#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const BRANCH_TYPES = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
];
const MAIN_BRANCHES = new Set(['main', 'master']);
const BRANCH_PATTERN = new RegExp(`^(?:${BRANCH_TYPES.join('|')})/[a-z0-9]+(?:-[a-z0-9]+)*$`);
const MAX_BRANCH_LENGTH = 60;

function runGit(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function isRebaseInProgress() {
  try {
    const gitDir = runGit('rev-parse', '--git-dir');
    return existsSync(join(gitDir, 'rebase-merge')) || existsSync(join(gitDir, 'rebase-apply'));
  } catch {
    return false;
  }
}

const branch = process.argv[2] || runGit('rev-parse', '--abbrev-ref', 'HEAD');

if (!branch || branch === 'HEAD') {
  console.log('当前处于 detached HEAD，跳过分支名校验。');
  process.exit(0);
}

if (!process.argv[2] && isRebaseInProgress()) {
  console.log('rebase 进行中，跳过分支名校验。');
  process.exit(0);
}

if (MAIN_BRANCHES.has(branch)) {
  if (process.env.ALLOW_MAIN_COMMIT === '1') {
    console.warn('已通过 ALLOW_MAIN_COMMIT=1 跳过 main 分支保护，请确认这是受控操作。');
    process.exit(0);
  }
  console.error(`不能直接在 ${branch} 分支提交。请先创建 GitHub Flow 工作分支：`);
  console.error('  git switch -c feat/your-change');
  console.error('如确需受控提交，可显式设置 ALLOW_MAIN_COMMIT=1。');
  process.exit(1);
}

if (branch.length > MAX_BRANCH_LENGTH || !BRANCH_PATTERN.test(branch)) {
  console.error(`分支名 "${branch}" 不符合 GitHub Flow 规范。`);
  console.error('格式：<type>/<kebab-case-summary>，例如 feat/shell-menu-collapse。');
  console.error(`允许的 type：${BRANCH_TYPES.join(', ')}；总长度不超过 ${MAX_BRANCH_LENGTH}。`);
  process.exit(1);
}

console.log(`分支名校验通过：${branch}`);
