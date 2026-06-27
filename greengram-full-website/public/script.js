const chatBox = document.getElementById('chatBox');
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addMessage(text, type) {
  chatBody.innerHTML += `<div class="msg ${type}">${escapeHtml(text)}</div>`;
  chatBody.scrollTop = chatBody.scrollHeight;
}

function toggleChat() {
  chatBox.classList.toggle('open');
}

function sendMessage(event) {
  event.preventDefault();
  document.getElementById('formMsg').innerText = 'Thank you. We will contact you soon.';
}

function fallbackReply(question) {
  const q = question.toLowerCase();
  if (q.includes('epr')) {
    return 'EPR means Extended Producer Responsibility. GreenGram aims to support brands through plastic waste recovery, sorting, recycling linkage and documentation support.';
  }
  if (q.includes('product') || q.includes('tile') || q.includes('paver') || q.includes('flake') || q.includes('board')) {
    return 'Our planned products include plastic flakes, plastic tiles, paver blocks and plastic boards.';
  }
  if (q.includes('contact') || q.includes('phone') || q.includes('email')) {
    return 'You can contact GreenGram Recycling at greengramrecycling@gmail.com or +91 9187355866.';
  }
  if (q.includes('partner') || q.includes('collaborate') || q.includes('work together')) {
    return 'Happy to collaborate. We are looking for partners in waste management, recycling, EPR and sustainability.';
  }
  if (q.includes('location') || q.includes('where') || q.includes('mandya')) {
    return 'GreenGram Recycling is based in Mandya, Karnataka.';
  }
  return 'GreenGram Recycling works on waste collection, sorting, recycling, EPR support and recycled products.';
}

async function chatReply() {
  const question = chatInput.value.trim();
  if (!question) return;

  addMessage(question, 'user');
  chatInput.value = '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question })
    });

    if (!response.ok) throw new Error('Chat API failed');
    const data = await response.json();
    addMessage(data.reply || fallbackReply(question), 'bot');
  } catch (error) {
    addMessage(fallbackReply(question), 'bot');
  }
}

chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') chatReply();
});
