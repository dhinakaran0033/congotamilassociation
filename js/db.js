/* CTA data client. Talks to the PHP/MySQL API in /api (books, announcements, events).
   Pages use CTADB.collection(name) -> { list(), add(data), remove(id) }.
   add() sends multipart form data, so File objects (images, PDFs) upload as-is. */
(function () {
  const call = async (url, opts) => {
    let res, data;
    try { res = await fetch(url, { credentials: 'same-origin', ...opts }); } catch (e) { throw new Error('Cannot reach the server. Open the site through http://localhost/ (XAMPP), not as a file.'); }
    try { data = await res.json(); } catch (e) { throw new Error('Server error (' + res.status + '). Is PHP running?'); }
    if (!res.ok) throw new Error(data.error || 'Server error (' + res.status + ')');
    return data;
  };

  const collection = name => {
    const url = 'api/' + name + '.php';
    return {
      list: () => call(url),
      add: data => {
        const fd = new FormData();
        Object.entries(data).forEach(([k, v]) => { if (v != null) fd.append(k, v); });
        return call(url, { method: 'POST', body: fd });
      },
      update: (id, data) => {
        const fd = new FormData();
        Object.entries(data).forEach(([k, v]) => { if (v != null) fd.append(k, v); });
        return call(url + '?id=' + encodeURIComponent(id), { method: 'POST', body: fd });
      },
      remove: id => call(url + '?id=' + encodeURIComponent(id), { method: 'DELETE' })
    };
  };

  window.CTADB = { collection, call };
})();
