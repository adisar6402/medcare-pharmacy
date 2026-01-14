import './style.css';
import { createNavigation, createFooter, initializeMobileMenu } from './navigation.js';
import { voiceCommands } from './voice-commands.js';
import { showNotification, formatNaira } from './utils.js';
import { supabase } from './supabase.js';

document.getElementById('navigation').innerHTML = createNavigation('services');
document.getElementById('footer').innerHTML = createFooter();

initializeMobileMenu();

async function loadServices() {
  try {
    const { data: services, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_available', true)
      .order('price_naira', { ascending: true });

    if (error) throw error;

    const servicesGrid = document.getElementById('services-grid');
    if (services && services.length > 0) {
      servicesGrid.innerHTML = services.map(service => {
        const categoryIcons = {
          pharmacy: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>',
          treatment: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>',
          consultation: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>',
          screening: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>',
        };

        const icon = categoryIcons[service.category] || categoryIcons.treatment;

        return `
          <div class="card hover:scale-105 transform">
            <div class="text-primary-600 mb-4">
              <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                ${icon}
              </svg>
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">${service.name}</h3>
            <p class="text-gray-600 mb-4 leading-relaxed">${service.description}</p>
            ${service.price_naira > 0
              ? `<p class="text-2xl font-bold text-primary-600 mb-3">${formatNaira(service.price_naira)}</p>`
              : '<p class="text-lg font-semibold text-gray-600 mb-3">Variable Pricing</p>'
            }
            <div class="text-sm text-gray-500 mb-4">
              <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              ${service.duration_minutes} minutes
            </div>
            <a href="/booking.html?service=${service.id}" class="btn-primary inline-block w-full text-center">
              Book Now
            </a>
          </div>
        `;
      }).join('');
    } else {
      servicesGrid.innerHTML = '<p class="text-gray-600 text-center col-span-full">No services available at the moment.</p>';
    }
  } catch (error) {
    console.error('Error loading services:', error);
    showNotification('Failed to load services', 'error');
  }
}

loadServices();

const voiceButton = document.getElementById('voice-assistant-button');
if (voiceButton) {
  voiceButton.addEventListener('click', () => {
    if (!voiceCommands.isSupported()) {
      showNotification('Voice commands not supported in this browser', 'error');
      return;
    }

    showNotification('Listening... Try saying "Book appointment" or "Contact us"', 'info');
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
