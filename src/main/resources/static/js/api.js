// Every call to the server goes through here.
async function callApi(method, path, body) {
    const started = performance.now();
    const response = await fetch(path, method === 'POST'
        ? {method, headers: {'Content-Type': 'application/json'}, body}
        : {method});
    const text = await response.text();
    let data = text;
    try { data = JSON.parse(text); } catch { /* not JSON, show it as it is */ }
    return {ok: response.ok, status: response.status, ms: Math.round(performance.now() - started), data};
}
