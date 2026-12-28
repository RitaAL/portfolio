// Theme, quick menu, journey, projects, skills, API explorer and contact.
{
    const at = id => document.getElementById(id);
    const all = (selector, root = document) => [...root.querySelectorAll(selector)];
    const press = (buttons, chosen) => buttons.forEach(b => b.setAttribute('aria-pressed', b === chosen));

    let toastTimer;
    function toast(text) {
        at('toast').textContent = text;
        at('toast').classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => at('toast').classList.remove('show'), 2200);
    }

    async function copy(id) {
        try { await navigator.clipboard.writeText(at(id).textContent); toast('Copied'); }
        catch { toast('Copying is blocked here. Select the text instead.'); }
    }
    all('[data-copy]').forEach(b => b.addEventListener('click', () => copy(b.dataset.copy)));

    // theme
    const root = document.documentElement;
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const nameTheme = () => { at('theme').textContent = isDark() ? 'Light theme' : 'Dark theme'; };
    function switchTheme() {
        root.dataset.theme = isDark() ? 'light' : 'dark';
        try { localStorage.setItem('theme', root.dataset.theme); } catch { /* the choice just is not kept */ }
        nameTheme();
    }
    try { const kept = localStorage.getItem('theme'); if (kept) root.dataset.theme = kept; } catch { /* use the system theme */ }
    at('theme').addEventListener('click', switchTheme);
    nameTheme();

    // request journey
    const stops = all('.stops button'), panels = all('.stop');
    let playing = 0;
    function showStop(index) {
        stops.forEach((stop, i) => {
            stop.setAttribute('aria-selected', i === index);
            stop.tabIndex = i === index ? 0 : -1;
            stop.classList.toggle('past', i < index);
            panels[i].hidden = i !== index;
        });
        at('stop-panel').setAttribute('aria-labelledby', stops[index].id);
    }
    function stopPlaying() { clearInterval(playing); playing = 0; at('play').textContent = 'Play the journey'; }
    stops.forEach((stop, i) => {
        stop.addEventListener('click', () => { stopPlaying(); showStop(i); });
        stop.addEventListener('keydown', e => {
            const move = {ArrowRight: 1, ArrowLeft: -1}[e.key];
            if (!move) return;
            stopPlaying();
            const next = (i + move + stops.length) % stops.length;
            showStop(next);
            stops[next].focus();
        });
    });
    at('play').addEventListener('click', () => {
        if (playing) return stopPlaying();
        let index = 0;
        showStop(0);
        at('play').textContent = 'Stop';
        playing = setInterval(() => { if (++index >= stops.length) stopPlaying(); else showStop(index); }, 2600);
    });
    showStop(0);

    // projects
    const types = all('#project-types button');
    types.forEach(button => button.addEventListener('click', () => {
        press(types, button);
        all('.projects article').forEach(p => { p.hidden = !!button.dataset.type && p.dataset.type !== button.dataset.type; });
    }));

    // skills
    const skillButtons = all('#skill-list button');
    function showSkill(name) {
        const data = all('#skill-data > div').find(d => d.dataset.name === name);
        if (!data) return;
        press(skillButtons, skillButtons.find(b => b.dataset.skill === name));
        const places = all('i', data).map(i => i.textContent);
        at('skill-name').textContent = name;
        at('skill-group').textContent = places.length ? 'Where I used it:' : `Part of: ${data.dataset.group}. Listed on my CV, with no project linked here yet.`;
        at('skill-places').replaceChildren(...places.map(p => Object.assign(document.createElement('li'), {textContent: p})));
    }
    skillButtons.forEach(b => b.addEventListener('click', () => showSkill(b.dataset.skill)));
    all('.tools button').forEach(b => b.addEventListener('click', () => {
        at('skill-search').value = '';
        filterSkills();
        showSkill(b.dataset.skill);
        at('skills').scrollIntoView();
    }));
    function filterSkills() {
        const wanted = at('skill-search').value.trim().toLowerCase();
        let found = 0;
        all('.group').forEach(group => {
            const whole = group.querySelector('h3').textContent.toLowerCase().includes(wanted);
            const buttons = all('button', group);
            buttons.forEach(b => { b.hidden = !whole && !b.textContent.toLowerCase().includes(wanted); });
            const shown = buttons.filter(b => !b.hidden).length;
            group.hidden = !shown;
            found += shown;
        });
        at('no-skill').hidden = found > 0;
    }
    at('skill-search').addEventListener('input', filterSkills);
    showSkill('Spring Boot');

    // API explorer
    const calls = [
        ['Find a skill', 'GET', '/api/skills?q=java'],
        ['See my projects', 'GET', '/api/projects'],
        ['Read everything', 'GET', '/api/profile'],
        ['Run my rules', 'POST', '/api/rules/run']
    ];
    let sending = 0;
    async function send() {
        const method = at('method').textContent, path = at('path').value.trim();
        if (!path.startsWith('/api/')) { at('status').textContent = 'The address has to start with /api/'; return; }
        const mine = ++sending;
        at('status').textContent = 'Sending';
        try {
            const answer = await callApi(method, path, at('body').value);
            if (mine !== sending) return;
            at('status').textContent = `Status ${answer.status}, answered in ${answer.ms} ms`;
            at('response').textContent = typeof answer.data === 'string' ? answer.data : JSON.stringify(answer.data, null, 2);
            at('response').scrollTop = 0;
        } catch {
            if (mine === sending) at('status').textContent = 'The server did not answer. Try again.';
        }
    }
    at('calls').replaceChildren(...calls.map(([label, method, path]) => {
        const button = Object.assign(document.createElement('button'), {type: 'button', textContent: label});
        button.addEventListener('click', () => {
            press(all('#calls button'), button);
            at('method').textContent = method;
            at('path').value = path;
            at('body').hidden = method !== 'POST';
            at('body').value = method === 'POST' ? JSON.stringify(playground.request(), null, 2) : '';
            send();
        });
        return button;
    }));
    at('send').addEventListener('click', send);
    at('path').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    at('calls').firstChild.click();

    // contact
    at('message').addEventListener('submit', e => {
        e.preventDefault();
        const link = document.createElement('a');
        link.href = `${at('mail').getAttribute('href')}?subject=${encodeURIComponent('Hello from ' + at('from').value)}&body=${encodeURIComponent(at('text').value)}`;
        link.click();
        at('message-note').textContent = 'If your email app did not open, copy the address and write to me directly.';
    });

    // quick menu
    const go = id => () => at(id).scrollIntoView();
    const commands = [
        ['Work', go('work')], ['Rule playground', go('playground')], ['Follow one request', go('journey')], ['Projects', go('projects')],
        ['Skills', go('skills')], ['API', go('api')], ['Education', go('education')], ['Contact', go('contact')],
        ['Switch the theme', switchTheme], ['Copy my email address', () => copy('mail')],
        ['Open my CV', () => document.querySelector('.intro .quiet').click()],
        ['Open LinkedIn', () => at('linkedin').click()], ['Open GitHub', () => at('github').click()]
    ];
    let found = commands, chosen = 0;
    function drawMenu() {
        const wanted = at('menu-search').value.trim().toLowerCase();
        found = commands.filter(([label]) => label.toLowerCase().includes(wanted));
        chosen = Math.max(0, Math.min(chosen, found.length - 1));
        at('menu-list').replaceChildren(...found.map(([label], i) => {
            const item = Object.assign(document.createElement('li'), {textContent: label, role: 'option', id: 'command-' + i, ariaSelected: String(i === chosen)});
            item.addEventListener('click', () => choose(i));
            return item;
        }));
        if (found.length) at('menu-search').setAttribute('aria-activedescendant', 'command-' + chosen);
        at('menu-list').children[chosen]?.scrollIntoView({block: 'nearest'});
    }
    function choose(i) { const command = found[i]; at('menu').close(); if (command) command[1](); }
    function openMenu() { if (at('menu').open) return; at('menu-search').value = ''; chosen = 0; at('menu').showModal(); drawMenu(); }
    at('open-menu').addEventListener('click', openMenu);
    at('menu').addEventListener('click', e => { if (e.target === at('menu')) at('menu').close(); });
    at('menu-search').addEventListener('input', () => { chosen = 0; drawMenu(); });
    at('menu-search').addEventListener('keydown', e => {
        const move = {ArrowDown: 1, ArrowUp: -1}[e.key];
        if (move && found.length) { e.preventDefault(); chosen = (chosen + move + found.length) % found.length; drawMenu(); }
        if (e.key === 'Enter') { e.preventDefault(); choose(chosen); }
    });
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openMenu(); } });
}
