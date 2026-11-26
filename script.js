const editor = document.getElementById('editor');
const wordCount = document.getElementById('word-count');
const charCount = document.getElementById('char-count');
const saveStatus = document.getElementById('save-status');

window.onload = () => {
  const savedContent = localStorage.getItem('edytor_tekst');
  if (savedContent) {
    editor.innerHTML = savedContent;
  }
  updateStats();
};

editor.addEventListener('input', () => {
  localStorage.setItem('edytor_tekst', editor.innerHTML);
  saveStatus.textContent = 'Zapisano automatycznie';
  updateStats();
});

function format(command, value = null) {
  document.execCommand(command, false, value);
  editor.focus();
}

function updateStats() {
  const text = editor.innerText.trim();
  charCount.textContent = text.length;
  wordCount.textContent = text === '' ? 0 : text.split(/\s+/).length;
}

function clearEditor() {
  if (confirm('Czy na pewno chcesz wyczyścić cały tekst?')) {
    editor.innerHTML = '';
    localStorage.removeItem('edytor_tekst');
    updateStats();
  }
}

function downloadTxt() {
  const blob = new Blob([editor.innerText], { type: 'text/plain;charset=utf-8' });
  downloadFile(blob, 'dokument.txt');
}

function downloadHtml() {
  const blob = new Blob([editor.innerHTML], { type: 'text/html;charset=utf-8' });
  downloadFile(blob, 'dokument.html');
}

function downloadFile(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}
