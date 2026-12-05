// patchNotes.js - Load and display multi-version patch notes modal
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btn-patch-notes');
  const modal = document.getElementById('patch-notes-modal');
  const close = document.getElementById('patch-notes-close');
  const body = document.getElementById('patch-notes-body');

  if (!btn || !modal || !close || !body) return;

  const jsonPath = /\/(desktop|mobile)\//.test(window.location.pathname) ? '../patch_notes.json' : 'patch_notes.json';

  function renderPatchNotes(data) {
    body.innerHTML = '';
    const entries = Array.isArray(data) ? [...data].reverse() : (data ? [data] : []);
    if (!entries.length) {
      body.textContent = '등록된 패치 내역이 없습니다.';
      return;
    }

    entries.forEach((entry, index) => {
      const section = document.createElement('div');
      section.style.marginBottom = index < entries.length - 1 ? '16px' : '0';
      section.style.paddingBottom = index < entries.length - 1 ? '12px' : '0';
      if (index < entries.length - 1) {
        section.style.borderBottom = '1px solid rgba(148, 163, 184, 0.25)';
      }

      const header = document.createElement('h3');
      header.style.display = 'flex';
      header.style.alignItems = 'center';
      header.style.gap = '8px';
      header.style.margin = '0 0 8px 0';
      header.style.fontSize = '15px';

      const verText = document.createElement('span');
      verText.textContent = `${index === 0 ? '✨ ' : ''}${entry.version || 'v1.0.0'} (${entry.date || ''})`;
      header.appendChild(verText);

      if (index === 0) {
        const latestBadge = document.createElement('span');
        latestBadge.textContent = 'LATEST';
        latestBadge.style.fontSize = '10px';
        latestBadge.style.fontWeight = '700';
        latestBadge.style.padding = '2px 6px';
        latestBadge.style.borderRadius = '999px';
        latestBadge.style.background = 'rgba(99, 102, 241, 0.18)';
        latestBadge.style.color = '#6366f1';
        header.appendChild(latestBadge);
      }

      section.appendChild(header);

      const ul = document.createElement('ul');
      ul.style.margin = '0';
      ul.style.paddingLeft = '20px';
      (entry.notes || []).forEach((note) => {
        const li = document.createElement('li');
        li.textContent = note;
        li.style.marginBottom = '4px';
        ul.appendChild(li);
      });
      section.appendChild(ul);
      body.appendChild(section);
    });
  }

  function loadPatchNotes() {
    fetch(`${jsonPath}?t=${Date.now()}`, { cache: 'no-store' })
      .then((resp) => resp.json())
      .then((data) => renderPatchNotes(data))
      .catch((e) => {
        body.textContent = '패치 노트를 불러오는 중 오류 발생.';
        console.error(e);
      });
  }

  loadPatchNotes();

  btn.addEventListener('click', () => {
    loadPatchNotes();
    modal.style.display = 'flex';
  });
  close.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
});
