const { createInterface } = require('node:readline/promises');
const { Writable } = require('node:stream');
const { readFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');

async function main() {
  if (!process.stdin.isTTY) throw Error('Cần chạy trong terminal tương tác.');
  const { scriptId } = require('../.clasp.json');
  const credentials = JSON.parse(readFileSync(join(homedir(), '.clasprc.json'), 'utf8')).tokens.default;
  const { google } = require('googleapis');
  const auth = new google.auth.OAuth2(credentials.client_id, credentials.client_secret);
  auth.setCredentials(credentials);
  const api = google.script({ version: 'v1', auth });
  let deployment;
  try {
    const { data } = await api.projects.deployments.list({ scriptId, pageSize: 100 });
    const setup = data.deployments?.find(d => d.deploymentConfig?.description === 'Cài PIN Chủ vựa');
    const web = setup?.entryPoints?.find(e => e.webApp?.entryPointConfig?.access === 'MYSELF')?.webApp;
    if (web && credentials.client_id.startsWith('1072944905499-')) {
      console.log('Mở trang riêng tư bằng tài khoản chủ sở hữu để cài hoặc đổi PIN:');
      console.log(web.url + '?setup=pin');
      return;
    }
    deployment = data.deployments?.find(d => d.deploymentConfig?.versionNumber &&
      d.entryPoints?.some(e => e.executionApi?.entryPointConfig?.access === 'MYSELF'));
  } catch {
    throw Error('Không đọc được danh sách triển khai. Kiểm tra đăng nhập clasp và kết nối.');
  }
  if (!deployment) throw Error('Chưa tìm thấy API Executable riêng tư. Xem gas:pin trong BACKEND.md.');
  const rl = createInterface({
    input: process.stdin, terminal: true,
    output: new Writable({ write(chunk, encoding, done) { done(); } })
  });
  rl.on('SIGINT', () => { rl.close(); process.exitCode = 130; });
  async function ask(label) {
    process.stdout.write(label);
    const value = await rl.question('');
    console.log();
    return value;
  }
  let pin, current;
  try {
    current = await ask('PIN hiện tại (bỏ trống nếu cài lần đầu): ');
    pin = await ask('PIN mới (6–8 chữ số, nhập ẩn): ');
    if (!/^\d{6,8}$/.test(pin)) throw Error('PIN cần từ 6 đến 8 chữ số.');
    if (pin !== await ask('Xác nhận PIN mới: ')) throw Error('PIN xác nhận không khớp.');
  } finally {
    rl.close();
  }
  let data;
  try {
    ({ data } = await api.scripts.run({ scriptId: deployment.deploymentId, requestBody: {
      function: 'configureAdminPin', parameters: [current, pin], devMode: true
    } }));
  } catch (err) {
    throw Error('Không xác nhận được kết quả từ Google (' + (err.response?.status || 'kết nối') +
      '). Xem phần gas:pin trong BACKEND.md.');
  }
  if (data.response?.result !== true) {
    const reason = data.error?.details?.[0]?.errorMessage || '';
    throw Error(reason.includes('PIN') ? reason : 'Không cài được PIN. Xem BACKEND.md.');
  }
  console.log('Đã lưu PIN mới và đăng xuất các phiên Chủ vựa.');
}

main().catch(err => {
  console.error(err.code ? 'Kiểm tra .clasp.json và đăng nhập clasp. Xem BACKEND.md.' : err.message);
  process.exitCode = 1;
});
