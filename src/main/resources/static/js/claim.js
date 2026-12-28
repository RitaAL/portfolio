{
    const form = document.getElementById('claim');
    const verdict = document.getElementById('verdict');
    const rules = document.querySelectorAll('#rules li');
    const field = id => document.getElementById(id);
    let latest = 0;

    async function checkClaim(claim) {
        const response = await fetch('/api/claims/check', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(claim)
        });
        if (!response.ok) throw new Error(`Check failed: ${response.status}`);
        return response.json();
    }

    async function update() {
        if (!field('age').checkValidity()) {
            verdict.textContent = 'Enter an age from 0 to 120';
            verdict.dataset.decision = 'REVIEW';
            rules.forEach(rule => rule.classList.remove('fired'));
            latest++;
            return;
        }
        const request = ++latest;
        try {
            const result = await checkClaim({
                service: field('service').value,
                sex: field('sex').value,
                age: Number(field('age').value),
                approved: field('approved').checked
            });
            if (request !== latest) return;
            verdict.textContent = result.message;
            verdict.dataset.decision = result.decision;
            result.rules.forEach((rule, i) => rules[i].classList.toggle('fired', rule.fired));
        } catch {
            if (request !== latest) return;
            verdict.textContent = 'The check did not run. Try again.';
            verdict.dataset.decision = 'REVIEW';
        }
    }

    form.addEventListener('input', update);
    form.addEventListener('submit', event => {
        event.preventDefault();
        update();
    });
    update();
}
