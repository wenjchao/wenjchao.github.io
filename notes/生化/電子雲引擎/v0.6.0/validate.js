// usage: node validate.js <engine.js> <form.json>   — runs the pre-render checks and prints what they find
const [engine, file] = process.argv.slice(2);
require(require('path').resolve(engine));
const form = JSON.parse(require('fs').readFileSync(file, 'utf8'));
const issues = ECloud.validate(form);
const errs = issues.filter(x => x.level === 'error');
issues.forEach(x => console.log((x.level === 'error' ? 'ERROR ' : 'warn  ') + x.rule + '  ' + x.where + '  ' + x.msg));
console.log(errs.length ? errs.length + ' error(s): the model will not be drawn' : 'OK: no errors' + (issues.length ? ' (' + issues.length + ' warning(s))' : ''));
process.exit(errs.length ? 1 : 0);
