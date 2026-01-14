export class FrontendHelper {
  constructor() {
    this.isOpen = false;
    this.currentStep = 0;
    this.guides = {
      booking: [
        { title: 'Step 1', text: 'Fill in your personal information including name, phone, and email.' },
        { title: 'Step 2', text: 'Select the service you need from the dropdown menu.' },
        { title: 'Step 3', text: 'Choose your preferred date and time for the appointment.' },
        { title: 'Step 4', text: 'Add any additional notes or requirements.' },
        { title: 'Step 5', text: 'Click "Book Appointment" to submit your request.' }
      ],
      prescription: [
        { title: 'Step 1', text: 'Enter your contact information.' },
        { title: 'Step 2', text: 'Click or drag to upload your prescription image or PDF.' },
        { title: 'Step 3', text: 'Provide your delivery address in Abuja.' },
        { title: 'Step 4', text: 'Submit and wait for our pharmacist to review.' }
      ],
      payment: [
        { title: 'Bank Transfer', text: 'Transfer to our account and use your order ID as reference.' },
        { title: 'USSD', text: 'Dial the USSD code provided with the amount.' },
        { title: 'Confirmation', text: 'Send payment proof via WhatsApp for quick confirmation.' }
      ]
    };
  }

  createHelperUI() {
    const helperHTML = `
      <div id="helper-widget" class="fixed bottom-40 left-6 z-50">
        <button id="helper-toggle" class="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white p-4 rounded-full shadow-2xl transition-all duration-200 hover:scale-110">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </button>

        <div id="helper-panel" class="hidden absolute bottom-16 left-0 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
          <div class="bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-4">
            <div class="flex justify-between items-center">
              <h3 class="font-bold text-lg">Healthcare Assistant</h3>
              <button id="helper-close" class="hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
            <p class="text-sm text-white opacity-90 mt-1">How can I help you today?</p>
          </div>

          <div id="helper-content" class="p-4 max-h-96 overflow-y-auto">
            <div class="space-y-3">
              <button class="helper-action w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
                <div class="flex items-center">
                  <svg class="w-6 h-6 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  <div>
                    <p class="font-semibold text-gray-800">Book Appointment</p>
                    <p class="text-xs text-gray-600">Schedule a visit</p>
                  </div>
                </div>
              </button>

              <button class="helper-action w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all" data-action="prescription">
                <div class="flex items-center">
                  <svg class="w-6 h-6 text-secondary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                  </svg>
                  <div>
                    <p class="font-semibold text-gray-800">Upload Prescription</p>
                    <p class="text-xs text-gray-600">Send prescription digitally</p>
                  </div>
                </div>
              </button>

              <button class="helper-action w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all" data-action="services">
                <div class="flex items-center">
                  <svg class="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                  <div>
                    <p class="font-semibold text-gray-800">View Services</p>
                    <p class="text-xs text-gray-600">See pricing & details</p>
                  </div>
                </div>
              </button>

              <button class="helper-action w-full text-left p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all" data-action="portal">
                <div class="flex items-center">
                  <svg class="w-6 h-6 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                  <div>
                    <p class="font-semibold text-gray-800">Patient Portal</p>
                    <p class="text-xs text-gray-600">Access your records</p>
                  </div>
                </div>
              </button>

              <div class="mt-4 p-3 bg-blue-50 rounded-lg">
                <p class="text-xs text-blue-800">
                  <strong>Tip:</strong> Use voice commands by clicking the microphone button for hands-free navigation!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const helperContainer = document.createElement('div');
    helperContainer.innerHTML = helperHTML;
    document.body.appendChild(helperContainer);

    this.initializeEventListeners();
  }

  initializeEventListeners() {
    const toggleBtn = document.getElementById('helper-toggle');
    const closeBtn = document.getElementById('helper-close');
    const panel = document.getElementById('helper-panel');

    toggleBtn?.addEventListener('click', () => {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        panel?.classList.remove('hidden');
      } else {
        panel?.classList.add('hidden');
      }
    });

    closeBtn?.addEventListener('click', () => {
      this.isOpen = false;
      panel?.classList.add('hidden');
    });

    document.querySelectorAll('.helper-action').forEach((btn, index) => {
      btn.addEventListener('click', () => {
        const actions = [
          () => window.location.href = '/booking.html',
          () => window.location.href = '/prescription.html',
          () => window.location.href = '/services.html',
          () => window.location.href = '/portal.html'
        ];
        actions[index]?.();
      });
    });
  }

  showGuide(type) {
    const guide = this.guides[type];
    if (!guide) return;

    const content = document.getElementById('helper-content');
    if (!content) return;

    content.innerHTML = `
      <div class="space-y-4">
        ${guide.map((step, index) => `
          <div class="border-l-4 border-primary-500 pl-4 py-2">
            <h4 class="font-bold text-gray-800 mb-1">${step.title}</h4>
            <p class="text-sm text-gray-600">${step.text}</p>
          </div>
        `).join('')}
        <button id="back-to-menu" class="btn-outline w-full text-sm">
          Back to Menu
        </button>
      </div>
    `;

    document.getElementById('back-to-menu')?.addEventListener('click', () => {
      this.createHelperUI();
    });
  }
}

export const frontendHelper = new FrontendHelper();
