import './style.css';
import { createNavigation, createFooter, initializeMobileMenu } from './navigation.js';
import { voiceCommands } from './voice-commands.js';
import { showNotification, formatNaira, formatDate, formatTime } from './utils.js';
import { supabase } from './supabase.js';
import { patientPortal } from './patient-portal.js';

document.getElementById('navigation').innerHTML = createNavigation('portal');
document.getElementById('footer').innerHTML = createFooter();

initializeMobileMenu();

const loginSection = document.getElementById('login-section');
const portalSection = document.getElementById('portal-section');

function checkLogin() {
  if (patientPortal.isLoggedIn()) {
    showPortal();
  } else {
    showLogin();
  }
}

function showLogin() {
  loginSection.classList.remove('hidden');
  portalSection.classList.add('hidden');
}

function showPortal() {
  loginSection.classList.add('hidden');
  portalSection.classList.remove('hidden');
  loadPortalData();
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();

  try {
    const { data: patient, error } = await supabase
      .from('patients')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) throw error;

    if (patient) {
      patientPortal.login(patient);
      showNotification('Login successful!', 'success');
      showPortal();
    } else {
      showNotification('No account found with this email. Please book an appointment first.', 'error');
    }
  } catch (error) {
    console.error('Login error:', error);
    showNotification('Login failed. Please try again.', 'error');
  }
});

document.getElementById('logout-btn').addEventListener('click', () => {
  patientPortal.logout();
  showNotification('Logged out successfully', 'success');
  showLogin();
});

async function loadPortalData() {
  const patient = patientPortal.getCurrentPatient();
  document.getElementById('patient-name').textContent = patient.full_name;

  await Promise.all([
    loadAppointments(patient.id),
    loadPrescriptions(patient.id),
    loadOrders(patient.id)
  ]);
}

async function loadAppointments(patientId) {
  try {
    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('*, services(*)')
      .eq('patient_id', patientId)
      .order('appointment_date', { ascending: false });

    if (error) throw error;

    document.getElementById('appointments-count').textContent = appointments?.length || 0;

    const appointmentsList = document.getElementById('appointments-list');
    if (appointments && appointments.length > 0) {
      appointmentsList.innerHTML = appointments.map(apt => {
        const statusColors = {
          pending: 'bg-yellow-100 text-yellow-800',
          confirmed: 'bg-blue-100 text-blue-800',
          completed: 'bg-green-100 text-green-800',
          cancelled: 'bg-red-100 text-red-800'
        };

        return `
          <div class="border-b border-gray-200 last:border-0 py-6">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-800 mb-2">${apt.services?.name || 'Service'}</h3>
                <div class="space-y-1 text-sm text-gray-600">
                  <p>
                    <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    ${formatDate(apt.appointment_date)} at ${formatTime(apt.appointment_time)}
                  </p>
                  ${apt.services?.price_naira ? `<p class="font-semibold text-primary-600">${formatNaira(apt.services.price_naira)}</p>` : ''}
                  ${apt.notes ? `<p class="text-gray-500 italic">${apt.notes}</p>` : ''}
                </div>
              </div>
              <div class="mt-4 md:mt-0 md:ml-6">
                <span class="px-4 py-2 rounded-full text-sm font-semibold ${statusColors[apt.status] || statusColors.pending}">
                  ${apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      appointmentsList.innerHTML = '<p class="text-gray-500 text-center py-8">No appointments found. <a href="/booking.html" class="text-primary-600 font-semibold hover:underline">Book one now</a></p>';
    }
  } catch (error) {
    console.error('Error loading appointments:', error);
    showNotification('Failed to load appointments', 'error');
  }
}

async function loadPrescriptions(patientId) {
  try {
    const { data: prescriptions, error } = await supabase
      .from('prescriptions')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    document.getElementById('prescriptions-count').textContent = prescriptions?.length || 0;

    const prescriptionsList = document.getElementById('prescriptions-list');
    if (prescriptions && prescriptions.length > 0) {
      prescriptionsList.innerHTML = prescriptions.map(presc => {
        const statusColors = {
          pending: 'bg-yellow-100 text-yellow-800',
          reviewed: 'bg-blue-100 text-blue-800',
          fulfilled: 'bg-green-100 text-green-800'
        };

        return `
          <div class="border-b border-gray-200 last:border-0 py-6">
            <div class="flex flex-col md:flex-row md:items-start md:justify-between">
              <div class="flex-1">
                <div class="flex items-center mb-3">
                  <svg class="w-10 h-10 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <div>
                    <p class="text-sm text-gray-600">Uploaded ${formatDate(presc.created_at)}</p>
                    <p class="text-xs text-gray-500">${presc.file_type.toUpperCase()}</p>
                  </div>
                </div>
                ${presc.notes ? `<p class="text-sm text-gray-600 mb-2"><strong>Notes:</strong> ${presc.notes}</p>` : ''}
                <button onclick="window.open('${presc.file_url}', '_blank')" class="text-primary-600 font-semibold hover:text-primary-700 text-sm">
                  View File →
                </button>
              </div>
              <div class="mt-4 md:mt-0 md:ml-6">
                <span class="px-4 py-2 rounded-full text-sm font-semibold ${statusColors[presc.status] || statusColors.pending}">
                  ${presc.status.charAt(0).toUpperCase() + presc.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      prescriptionsList.innerHTML = '<p class="text-gray-500 text-center py-8">No prescriptions found. <a href="/prescription.html" class="text-primary-600 font-semibold hover:underline">Upload one now</a></p>';
    }
  } catch (error) {
    console.error('Error loading prescriptions:', error);
    showNotification('Failed to load prescriptions', 'error');
  }
}

async function loadOrders(patientId) {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, prescriptions(*)')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    document.getElementById('orders-count').textContent = orders?.length || 0;

    const ordersList = document.getElementById('orders-list');
    if (orders && orders.length > 0) {
      ordersList.innerHTML = orders.map(order => {
        const deliveryStatuses = {
          received: { label: 'Order Received', color: 'text-blue-600', progress: 25 },
          preparing: { label: 'Preparing Order', color: 'text-yellow-600', progress: 50 },
          out_for_delivery: { label: 'Out for Delivery', color: 'text-purple-600', progress: 75 },
          delivered: { label: 'Delivered', color: 'text-green-600', progress: 100 }
        };

        const paymentStatusColors = {
          pending: 'bg-yellow-100 text-yellow-800',
          confirmed: 'bg-blue-100 text-blue-800',
          completed: 'bg-green-100 text-green-800'
        };

        const currentStatus = deliveryStatuses[order.delivery_status] || deliveryStatuses.received;

        return `
          <div class="border-2 border-gray-200 rounded-lg p-6 mb-6 hover:shadow-lg transition-shadow">
            <div class="flex justify-between items-start mb-4">
              <div>
                <h3 class="text-lg font-bold text-gray-800 mb-1">Order #${order.id.slice(0, 8)}</h3>
                <p class="text-sm text-gray-600">${formatDate(order.created_at)}</p>
              </div>
              <span class="px-4 py-2 rounded-full text-sm font-semibold ${paymentStatusColors[order.payment_status]}">
                Payment: ${order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
              </span>
            </div>

            <div class="mb-6">
              <div class="flex justify-between items-center mb-2">
                <span class="text-sm font-semibold ${currentStatus.color}">${currentStatus.label}</span>
                <span class="text-sm text-gray-600">${currentStatus.progress}%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="bg-gradient-to-r from-primary-600 to-secondary-600 h-3 rounded-full transition-all duration-500" style="width: ${currentStatus.progress}%"></div>
              </div>

              <div class="grid grid-cols-4 gap-2 mt-4 text-xs">
                <div class="text-center ${order.delivery_status === 'received' || order.delivery_status === 'preparing' || order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'text-primary-600 font-semibold' : 'text-gray-400'}">
                  <div class="w-8 h-8 mx-auto mb-1 rounded-full ${order.delivery_status === 'received' || order.delivery_status === 'preparing' || order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'bg-primary-600 text-white' : 'bg-gray-300'} flex items-center justify-center">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
                  </div>
                  Received
                </div>
                <div class="text-center ${order.delivery_status === 'preparing' || order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'text-primary-600 font-semibold' : 'text-gray-400'}">
                  <div class="w-8 h-8 mx-auto mb-1 rounded-full ${order.delivery_status === 'preparing' || order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'bg-primary-600 text-white' : 'bg-gray-300'} flex items-center justify-center">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
                  </div>
                  Preparing
                </div>
                <div class="text-center ${order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'text-primary-600 font-semibold' : 'text-gray-400'}">
                  <div class="w-8 h-8 mx-auto mb-1 rounded-full ${order.delivery_status === 'out_for_delivery' || order.delivery_status === 'delivered' ? 'bg-primary-600 text-white' : 'bg-gray-300'} flex items-center justify-center">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
                  </div>
                  Out
                </div>
                <div class="text-center ${order.delivery_status === 'delivered' ? 'text-green-600 font-semibold' : 'text-gray-400'}">
                  <div class="w-8 h-8 mx-auto mb-1 rounded-full ${order.delivery_status === 'delivered' ? 'bg-green-600 text-white' : 'bg-gray-300'} flex items-center justify-center">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
                  </div>
                  Delivered
                </div>
              </div>
            </div>

            <div class="bg-gray-50 rounded-lg p-4 mb-4">
              <div class="flex justify-between items-center mb-2">
                <span class="text-sm text-gray-600">Total Amount:</span>
                <span class="text-xl font-bold text-primary-600">${formatNaira(order.total_amount_naira)}</span>
              </div>
              <div class="text-sm text-gray-600">
                <p><strong>Delivery Address:</strong> ${order.delivery_address}</p>
              </div>
            </div>

            ${order.payment_status === 'pending' ? `
              <button onclick="showPaymentInstructions('${order.id}', ${order.total_amount_naira})" class="btn-primary w-full">
                Complete Payment
              </button>
            ` : ''}
          </div>
        `;
      }).join('');
    } else {
      ordersList.innerHTML = '<p class="text-gray-500 text-center py-8">No orders found.</p>';
    }
  } catch (error) {
    console.error('Error loading orders:', error);
    showNotification('Failed to load orders', 'error');
  }
}

window.showPaymentInstructions = function(orderId, amount) {
  const paymentModal = document.getElementById('payment-modal');
  const paymentContent = document.getElementById('payment-content');

  paymentContent.innerHTML = `
    <div class="space-y-6">
      <div class="text-center p-6 bg-primary-50 rounded-lg">
        <p class="text-sm text-gray-600 mb-2">Total Amount</p>
        <p class="text-3xl font-bold text-primary-600">${formatNaira(amount)}</p>
      </div>

      <div class="border-2 border-gray-200 rounded-lg p-6">
        <h4 class="font-bold text-gray-800 mb-4 flex items-center">
          <svg class="w-6 h-6 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
          </svg>
          Bank Transfer
        </h4>
        <div class="space-y-2 text-sm">
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">Bank Name:</span>
            <span class="font-semibold">First Bank of Nigeria</span>
          </div>
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">Account Name:</span>
            <span class="font-semibold">MedCare Pharmacy Ltd</span>
          </div>
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">Account Number:</span>
            <span class="font-semibold text-lg">1234567890</span>
          </div>
          <div class="flex justify-between py-2">
            <span class="text-gray-600">Reference:</span>
            <span class="font-semibold text-primary-600">${orderId.slice(0, 8)}</span>
          </div>
        </div>
      </div>

      <div class="border-2 border-gray-200 rounded-lg p-6">
        <h4 class="font-bold text-gray-800 mb-4 flex items-center">
          <svg class="w-6 h-6 mr-2 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
          </svg>
          USSD Code
        </h4>
        <div class="bg-gray-50 rounded-lg p-4 text-center">
          <p class="text-sm text-gray-600 mb-2">Dial on your phone:</p>
          <p class="text-2xl font-bold text-gray-800 mb-4">*894*${amount}#</p>
          <p class="text-xs text-gray-500">Follow the prompts to complete payment</p>
        </div>
      </div>

      <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
        <p class="text-sm text-yellow-800">
          <strong>Note:</strong> After making payment, please send your payment receipt to our WhatsApp for confirmation.
        </p>
      </div>

      <div class="flex gap-4">
        <a href="https://wa.me/234XXXXXXXXX?text=Payment%20for%20Order%20${orderId.slice(0, 8)}" target="_blank" class="btn-secondary flex-1 text-center">
          Send Receipt via WhatsApp
        </a>
        <button onclick="closePaymentModal()" class="btn-outline flex-1">
          Close
        </button>
      </div>
    </div>
  `;

  paymentModal.classList.remove('hidden');
  paymentModal.classList.add('flex');
};

window.closePaymentModal = function() {
  const paymentModal = document.getElementById('payment-modal');
  paymentModal.classList.add('hidden');
  paymentModal.classList.remove('flex');
};

document.getElementById('close-payment-modal').addEventListener('click', () => {
  window.closePaymentModal();
});

const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    const tabName = button.getAttribute('data-tab');

    tabButtons.forEach(btn => btn.classList.remove('active', 'border-2', 'border-primary-500'));
    tabContents.forEach(content => content.classList.add('hidden'));

    button.classList.add('active', 'border-2', 'border-primary-500');
    document.getElementById(`${tabName}-content`).classList.remove('hidden');
  });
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

checkLogin();
