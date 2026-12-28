// The rule playground. The server decides; this file only edits the rules and shows the answer.
const playground = {};
{
    const yesNo = ['yes', 'no'];
    const samples = {
        'Online order': {type: 'Order', facts: {total: '120', items: '3', country: 'Syria', member: 'yes'},
            choices: {country: ['Syria', 'Germany', 'Japan'], member: yesNo},
            rules: [['total', 'GREATER_THAN', '100', 'Free delivery'], ['member', 'EQUALS', 'yes', 'Take 5% off'], ['items', 'GREATER_THAN', '10', 'Check the stock first']]},
        'Event booking': {type: 'Booking', facts: {age: '16', seats: '6', student: 'yes', day: 'weekday'},
            choices: {student: yesNo, day: ['weekday', 'weekend']},
            rules: [['age', 'LESS_THAN', '18', 'Give the youth price'], ['seats', 'GREATER_THAN', '5', 'Offer a group booking'], ['day', 'EQUALS', 'weekend', 'Suggest booking early']]},
        'Support ticket': {type: 'Ticket', facts: {priority: 'high', hours: '30', replies: '0', plan: 'free'},
            choices: {priority: ['low', 'normal', 'high'], plan: ['free', 'paid']},
            rules: [['priority', 'EQUALS', 'high', 'Tell the team lead'], ['hours', 'GREATER_THAN', '24', 'Move to the top of the list'], ['replies', 'LESS_THAN', '1', 'Send a first reply']]}
    };
    const operators = {EQUALS: ['is', '=='], NOT_EQUALS: ['is not', '!='], GREATER_THAN: ['is more than', '>'], LESS_THAN: ['is less than', '<']};
    const at = id => document.getElementById(id);
    const make = (tag, props = {}, ...children) => {
        const node = Object.assign(document.createElement(tag), props);
        node.append(...children);
        return node;
    };
    let name = Object.keys(samples)[0], facts, rules, latest = 0;
    const sample = () => samples[name];

    function picker(options, value, label, change) {
        const list = make('select', {ariaLabel: label}, ...options.map(([v, text]) => make('option', {value: v, textContent: text})));
        list.value = value;
        list.addEventListener('change', () => change(list.value));
        return list;
    }

    function valueBox(field, value, label, change) {
        const choices = sample().choices[field];
        if (choices) return picker(choices.map(c => [c, c]), value, label, change);
        const box = make('input', {type: 'number', value, ariaLabel: label, step: 'any'});
        box.addEventListener('input', () => change(box.value));
        return box;
    }

    function load(chosen) {
        name = chosen;
        facts = {...sample().facts};
        rules = sample().rules.map(([field, operator, value, then]) => ({field, operator, value, then}));
        at('samples').replaceChildren(...Object.keys(samples).map(key => {
            const button = make('button', {type: 'button', textContent: key, ariaPressed: String(key === name)});
            button.addEventListener('click', () => load(key));
            return button;
        }));
        at('facts').replaceChildren(...Object.keys(facts).map(field =>
            make('label', {}, field, valueBox(field, facts[field], field, v => { facts[field] = v; run(); }))));
        drawRules();
    }

    function drawRules() {
        at('rules').replaceChildren(...rules.map((rule, i) => {
            const set = (key, redraw) => v => { rule[key] = v; if (redraw) redraw(v); else run(); };
            const field = picker(Object.keys(facts).map(f => [f, f]), rule.field, `Rule ${i + 1} fact`, set('field', v => {
                rule.value = facts[v];
                if (sample().choices[v] && /THAN/.test(rule.operator)) rule.operator = 'EQUALS';
                drawRules();
            }));
            const allowed = Object.entries(operators).filter(([key]) => !sample().choices[rule.field] || !/THAN/.test(key));
            const operator = picker(allowed.map(([key, [words]]) => [key, words]), rule.operator, `Rule ${i + 1} comparison`, set('operator'));
            const value = valueBox(rule.field, rule.value, `Rule ${i + 1} value`, set('value'));
            const then = make('input', {value: rule.then, maxLength: 80, ariaLabel: `Rule ${i + 1} action`, className: 'then'});
            then.addEventListener('input', () => { rule.then = then.value; run(); });
            const remove = make('button', {type: 'button', className: 'remove', textContent: '×', ariaLabel: `Remove rule ${i + 1}`});
            remove.addEventListener('click', () => { rules.splice(i, 1); drawRules(); });
            operator.className = 'operator';
            value.className = 'value';
            return make('li', {}, make('span', {textContent: 'When', className: 'when'}), field, operator, value,
                make('span', {textContent: 'Then', className: 'then-word', style: 'grid-column:1'}), then, remove, make('p', {className: 'why'}));
        }));
        at('add-rule').disabled = rules.length >= 8;
        at('add-rule').textContent = rules.length >= 8 ? 'Eight rules is the limit' : 'Add a rule';
        run();
    }

    function drools() {
        const quote = text => JSON.stringify(text);
        return rules.map((r, i) => {
            const value = r.value !== '' && !isNaN(r.value) ? r.value : quote(r.value);
            return `rule ${quote(`${i + 1}. ${r.then}`)}\nwhen\n    ${sample().type}( ${r.field} ${operators[r.operator][1]} ${value} )\nthen\n    addAction(${quote(r.then)});\nend`;
        }).join('\n\n') || '// Add a rule to see it here';
    }

    playground.request = () => ({facts, rules});

    async function run() {
        at('drl').textContent = drools();
        const request = ++latest;
        const show = (items, none) => at('outcome').replaceChildren(...items.map(text => make('li', {textContent: text, className: none ? 'none' : ''})));
        const rows = [...at('rules').children];
        if (rules.some(r => !r.then.trim())) {
            rows.forEach((row, i) => { row.classList.remove('fired'); row.lastChild.textContent = rules[i].then.trim() ? '' : 'Write what should happen'; });
            return show(['One rule has no action yet'], true);
        }
        try {
            const answer = await callApi('POST', '/api/rules/run', JSON.stringify(playground.request()));
            if (request !== latest) return;
            if (!answer.ok) return show(['The server refused these rules. Check the values.'], true);
            show(answer.data.actions.length ? answer.data.actions : ['No rule fired, so nothing happens'], !answer.data.actions.length);
            answer.data.outcomes.forEach((o, i) => {
                rows[i].classList.toggle('fired', o.fired);
                rows[i].lastChild.textContent = `${o.fired ? 'Fired' : 'Did not fire'}: ${o.reason}`;
            });
        } catch {
            if (request === latest) show(['The server did not answer. Try again.'], true);
        }
    }

    at('add-rule').addEventListener('click', () => {
        const field = Object.keys(facts)[0];
        rules.push({field, operator: 'EQUALS', value: facts[field], then: 'My new action'});
        drawRules();
        at('rules').lastChild.querySelector('select').focus();
    });
    at('reset-rules').addEventListener('click', () => load(name));
    load(name);
}
