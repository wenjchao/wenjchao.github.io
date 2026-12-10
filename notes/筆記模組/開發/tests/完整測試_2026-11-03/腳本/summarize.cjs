/* 把結果 JSON 摘要：去掉殘留 data-n/data-b 的雜訊（另計一次） */
const f = process.argv[2]; const r = require('./' + f); const stale = /殘留 data-[nb]/; let staleN = 0;
for (const x of r) { if (x.ok) continue; const info = (x.info || '') + '';
  if (/DOM/.test(x.name)) { const parts = info.split('、').filter(p => !stale.test(p)); if (parts.length < info.split('、').length) staleN++; if (!parts.length) continue; console.log('✗', x.name, '\n   ', [...new Set(parts.map(p => p.replace(/^步驟 \w+ 後：/, '')))].join('、').slice(0, 500)); }
  else console.log('✗', x.name, x.got !== undefined ? '\n    got ' + JSON.stringify(x.got).slice(0, 300) + '\n    exp ' + JSON.stringify(x.expect).slice(0, 300) : '', info ? '\n    ' + info.slice(0, 300) : ''); }
console.log('--- 另有殘留 data-n/data-b 的案例數：', staleN, '／總項目', r.length, '失敗', r.filter(x => !x.ok).length);
