#!/usr/bin/env node
/* 部署到 GitHub Pages。token 从 ~/.workbuddy/gh-token.txt 读取，不会写入 .git 配置。 */
const {execSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = __dirname;
const token = fs.readFileSync(path.join(os.homedir(), '.workbuddy/gh-token.txt'), 'utf8').trim();
const repo = 'five-percent-change';
const user = 'Ninayan718';
const api = 'https://api.github.com';

function sh(cmd, quiet) {
  return execSync(cmd, {cwd: dir, encoding: 'utf8', stdio: quiet ? 'ignore' : 'inherit'});
}
function trySh(cmd) { try { sh(cmd, true); } catch (e) {} }

console.log('[1/4] 确保仓库存在...');
trySh(`curl -s -X POST -H "Authorization: token ${token}" -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" -d '{"name":"${repo}","private":false}' ${api}/user/repos`);

console.log('[2/4] 提交文件...');
if (!fs.existsSync(path.join(dir, '.git'))) sh('git init -b main');
sh('git add -A');
trySh(`git -c user.name="${user}" -c user.email="${user}@users.noreply.github.com" commit -m "update 5% change tool"`);

console.log('[3/4] 推送到 main...');
trySh('git remote remove origin');
sh(`git remote add origin https://x-access-token:${token}@github.com/${user}/${repo}.git`);
sh('git push -u origin main --force');
sh(`git remote set-url origin https://github.com/${user}/${repo}.git`);

console.log('[4/4] 开启 GitHub Pages...');
trySh(`curl -s -X POST -H "Authorization: token ${token}" -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" -d '{"source":{"branch":"main","path":"/"}}' ${api}/repos/${user}/${repo}/pages`);

console.log('\n完成：https://' + user.toLowerCase() + '.github.io/' + repo + '/');
