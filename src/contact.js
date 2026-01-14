import './style.css';
import { createNavigation, createFooter, initializeMobileMenu } from './navigation.js';
import { voiceCommands } from './voice-commands.js';
import { showNotification } from './utils.js';

document.getElementById('navigation').innerHTML = createNavigation('contact');
document.getElementById('footer').innerHTML = createFooter();

initializeMobileMenu();

document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const form = e.target;
  const name = form.querySelector('input[type="text"]').value;
  const email = form.querySelector('input[type="email"]').value;
  const message = form.querySelector('textarea').value;

  const whatsappMessage = `Hello, my name is ${name} (${email}). ${message}`;
  const encodedMessage = encodeURIComponent(whatsappMessage);
  const whatsappURL = `https://wa.me/234XXXXXXXXX?text=${encodedMessage}`;

  window.open(whatsappURL, '_blank');
  showNotification('Opening WhatsApp...', 'success');
});

const voiceButton = document.getElementById('voice-assistant-button');
if (voiceButton) {
  voiceButton.addEventListener('click', () => {
    if (!voiceCommands.isSupported()) {
      showNotification('Voice commands not supported in this browser', 'error');
      return;
    }

    showNotification('Listening... Try saying a command', 'info');
    voiceButton.classList.add('animate-pulse');

    voiceCommands.startListening(
      (result) => {
        voiceButton.classList.remove('animate-pulse');
        if (result.action === 'navigate') {
          showNotification(`Navigating to ${result.url}`, 'success');
          setTimeout(() => {
            window.location.href = result.url;
          }, 1000);
        } else if (result.action === 'call') {
          window.location.href = result.number;
        } else {
          showNotification(`Command not recognized: "${result.transcript}"`, 'error');
        }
      },
      (error) => {
        voiceButton.classList.remove('animate-pulse');
        showNotification(`Voice error: ${error}`, 'error');
      }
    );
  });
}
