const fs = require('node:fs');
const id = (process.argv[2] || '').trim();
if (!/^[\w-]{20,}$/.test(id) || id === '1rcxfAOMTAtz-sS-1k925G1Mqh3Z5wunwm8QGGkU_foU') {
  console.error('Nhập Mã tập lệnh trong Cài đặt dự án Apps Script. ID bảng tính không dùng được.');
  process.exit(1);
}
const config = '.clasp.json';
if (fs.existsSync(config)) {
  if (JSON.parse(fs.readFileSync(config, 'utf8')).scriptId !== id) {
    console.error('Đã liên kết dự án khác. Kiểm tra .clasp.json trước khi đổi.');
    process.exit(1);
  }
} else {
  fs.writeFileSync(config, JSON.stringify({scriptId:id, rootDir:'.', scriptExtensions:['gs', 'js']}, null, 2) + '\n', {flag:'wx'});
}
console.log('Đã lưu liên kết cục bộ. Chưa gửi mã nguồn lên Google.');
