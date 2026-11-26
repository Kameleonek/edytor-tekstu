const pagesContainer = document.getElementById('pages-container');
const pageCount = document.getElementById('page-count');
const wordCount = document.getElementById('word-count');
const charCount = document.getElementById('char-count');
const saveStatus = document.getElementById('save-status');

function initEditor() {
  let savedPages = null;
  try {
    savedPages = JSON.parse(localStorage.getItem('edytor_strony'));
  } catch (e) {
    savedPages = null;
  }

  if (Array.isArray(savedPages) && savedPages.length > 0) {
    pagesContainer.innerHTML = '';
    savedPages.forEach(content => createPage(content));
  } else {
    const existingPage = document.querySelector('.page');
    if (existingPage) {
      attachPageEvents(existingPage);
    } else {
      createPage('');
    }
  }
  updateStats();
}

function createPage(content = '') {
  const page = document.createElement('div');
  page.className = 'page';
  page.contentEditable = 'true';
  page.spellcheck = true;
  page.innerHTML = content;
  pagesContainer.appendChild(page);
  attachPageEvents(page);
  updateStats();
  return page;
}

function attachPageEvents(page) {
  page.addEventListener('input', () => {
    checkOverflow(page);
    saveDocument();
    updateStats();
  });

  page.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && page.innerText.trim() === '' && pagesContainer.children.length > 1) {
      const prevPage = page.previousElementSibling;
      if (prevPage) {
        e.preventDefault();
        page.remove();
        focusEnd(prevPage);
        saveDocument();
        updateStats();
      }
    }
  });
}

function checkOverflow(page) {
  while (page.scrollHeight > page.clientHeight) {
    let nextPage = page.nextElementSibling;
    if (!nextPage) {
      nextPage = createPage();
    }

    const lastChild = page.lastChild;
    if (!lastChild) break;

    if (lastChild.nodeType === Node.TEXT_NODE) {
      const words = lastChild.textContent.split(' ');
      if (words.length > 1) {
        const lastWord = words.pop();
        lastChild.textContent = words.join(' ');
        nextPage.prepend(document.createTextNode(lastWord + ' '));
        focusStart(nextPage);
      } else {
        nextPage.prepend(lastChild);
        focusEnd(nextPage);
      }
    } else {
      nextPage.prepend(lastChild);
      focusEnd(nextPage);
    }
  }
}

function focusStart(el) {
  el.focus();
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

function focusEnd(el) {
  el.focus();
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}

function format(command, value = null) {
  document.execCommand(command, false, value);
}

function saveDocument() {
  const pages = Array.from(document.querySelectorAll('.page')).map(p => p.innerHTML);
  localStorage.setItem('edytor_strony', JSON.stringify(pages));
  saveStatus.textContent = 'Zapisano automatycznie';
}

function updateStats() {
  const pages = document.querySelectorAll('.page');
  pageCount.textContent = pages.length;

  const fullText = Array.from(pages).map(p => p.innerText).join(' ').trim();
  charCount.textContent = fullText.length;
  wordCount.textContent = fullText === '' ? 0 : fullText.split(/\s+/).length;
}

function clearEditor() {
  if (confirm('Czy na pewno chcesz wyczyścić cały dokument?')) {
    pagesContainer.innerHTML = '';
    createPage();
    localStorage.removeItem('edytor_strony');
    updateStats();
  }
}

function getAllHtml() {
  return Array.from(document.querySelectorAll('.page')).map(p => p.innerHTML).join('<br><hr><br>');
}

function getAllText() {
  return Array.from(document.querySelectorAll('.page')).map(p => p.innerText).join('\n\n--- Nowa strona ---\n\n');
}

function downloadTxt() {
  const blob = new Blob([getAllText()], { type: 'text/plain;charset=utf-8' });
  downloadFile(blob, 'dokument.txt');
}

function downloadHtml() {
  const blob = new Blob([getAllHtml()], { type: 'text/html;charset=utf-8' });
  downloadFile(blob, 'dokument.html');
}

function downloadDoc() {
  const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://w3.org'><head><meta charset='utf-8'></head><body>";
  const footer = "</body></html>";
  const sourceHTML = header + getAllHtml() + footer;

  const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
  downloadFile(blob, 'dokument.doc');
}

function downloadFile(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

initEditor();

function downloadDoc() {
  const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://w3.org'><head><meta charset='utf-8'></head><body>";
  const footer = "</body></html>";
  const sourceHTML = header + editor.innerHTML + footer;

  const blob = new Blob(['\ufeff', sourceHTML], {
    type: 'application/msword'
  });

  downloadFile(blob, 'dokument.doc');
}

