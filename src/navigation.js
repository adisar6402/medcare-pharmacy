import { patientPortal } from './patient-portal.js';

export function createNavigation(currentPage = '') {
  const patient = patientPortal.getCurrentPatient();
  const isLoggedIn = patientPortal.isLoggedIn();

  return `
    <nav class="bg-white shadow-lg fixed w-full top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center">
            <a href="/index.html" class="flex items-center">
              <svg class="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm0 14a6 6 0 110-12 6 6 0 010 12zm-1-5h2v2H9v-2zm0-6h2v4H9V5z"/>
              </svg>
              <span class="ml-2 text-xl font-bold text-gray-800">MedCare Pharmacy</span>
            </a>
          </div>

          <div id="mobile-menu-button" class="md:hidden">
            <button class="text-gray-700 hover:text-primary-600 focus:outline-none">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
          </div>

          <div id="desktop-menu" class="hidden md:flex items-center space-x-6">
            <a href="/index.html" class="nav-link ${currentPage === 'home' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium transition-colors">Home</a>
            <a href="/services.html" class="nav-link ${currentPage === 'services' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium transition-colors">Services</a>
            <a href="/booking.html" class="nav-link ${currentPage === 'booking' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium transition-colors">Book Appointment</a>
            <a href="/prescription.html" class="nav-link ${currentPage === 'prescription' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium transition-colors">Upload Prescription</a>
            <a href="/contact.html" class="nav-link ${currentPage === 'contact' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium transition-colors">Contact</a>
            ${isLoggedIn
              ? `<a href="/portal.html" class="btn-primary text-sm py-2 px-4">Portal</a>`
              : `<a href="/portal.html" class="btn-outline text-sm py-2 px-4">Login</a>`
            }
          </div>
        </div>

        <div id="mobile-menu" class="hidden md:hidden pb-4">
          <div class="flex flex-col space-y-3">
            <a href="/index.html" class="nav-link ${currentPage === 'home' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium py-2">Home</a>
            <a href="/services.html" class="nav-link ${currentPage === 'services' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium py-2">Services</a>
            <a href="/booking.html" class="nav-link ${currentPage === 'booking' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium py-2">Book Appointment</a>
            <a href="/prescription.html" class="nav-link ${currentPage === 'prescription' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium py-2">Upload Prescription</a>
            <a href="/contact.html" class="nav-link ${currentPage === 'contact' ? 'text-primary-600' : 'text-gray-700'} hover:text-primary-600 font-medium py-2">Contact</a>
            <a href="/portal.html" class="btn-primary text-center text-sm py-2 px-4 mt-2">${isLoggedIn ? 'Patient Portal' : 'Login'}</a>
          </div>
        </div>
      </div>
    </nav>
  `;
}

export function createFooter() {
  return `
    <footer class="bg-gray-900 text-white py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 class="text-xl font-bold mb-4">MedCare Pharmacy</h3>
            <p class="text-gray-400 text-sm leading-relaxed">Your trusted healthcare partner in FCT, Abuja. Providing quality pharmaceutical services and medical care.</p>
          </div>

          <div>
            <h4 class="text-lg font-semibold mb-4">Quick Links</h4>
            <ul class="space-y-2">
              <li><a href="/services.html" class="text-gray-400 hover:text-primary-400 transition-colors">Services</a></li>
              <li><a href="/booking.html" class="text-gray-400 hover:text-primary-400 transition-colors">Book Appointment</a></li>
              <li><a href="/prescription.html" class="text-gray-400 hover:text-primary-400 transition-colors">Upload Prescription</a></li>
              <li><a href="/portal.html" class="text-gray-400 hover:text-primary-400 transition-colors">Patient Portal</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-lg font-semibold mb-4">Contact</h4>
            <ul class="space-y-2 text-gray-400 text-sm">
              <li>FCT, Abuja, Nigeria</li>
              <li>Phone: +234 XXX XXX XXXX</li>
              <li>Email: info@medcarepharmacy.ng</li>
              <li>Open: Mon-Sat, 8AM-8PM</li>
            </ul>
          </div>

          <div>
            <h4 class="text-lg font-semibold mb-4">Emergency</h4>
            <a href="tel:+234XXXXXXXXX" class="btn-secondary inline-block mb-3 w-full text-center">
              <svg class="w-5 h-5 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/>
              </svg>
              Emergency Call
            </a>
            <p class="text-gray-400 text-xs">Available 24/7 for emergencies</p>
          </div>
        </div>

        <div class="border-t border-gray-800 mt-8 pt-8 text-center">
          <p class="text-gray-400 text-sm mb-4">
            <strong>Medical Disclaimer:</strong> This website provides information for general purposes only.
            It is not a substitute for professional medical advice. Always consult a qualified healthcare provider
            for diagnosis and treatment.
          </p>
          <p class="text-gray-500 text-sm">&copy; 2026 MedCare Pharmacy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `;
}

export function initializeMobileMenu() {
  const menuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }
}
