import './style.css';
import { createNavigation, createFooter, initializeMobileMenu } from './navigation.js';
import { voiceCommands } from './voice-commands.js';
import { showNotification, validateEmail, validatePhone } from './utils.js';
import { supabase } from './supabase.js';
import { patientPortal } from './patient-portal.js';

document.getElementById('navigation').innerHTML = createNavigation('booking');
document.getElementById('footer').innerHTML = createFooter();

initializeMobileMenu();

const today = new Date().toISOString().split('T')[0];
document.getElementById('appointment_date').setAttribute('min', today);

async function loadServices() {
  try {
    const { data: services, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_available', true)
      .order('name', { ascending: true });

    if (error) throw error;

    const serviceSelect = document.getElementById('service_id');
    if (services && services.length > 0) {
      serviceSelect.innerHTML = '<option value="">Select a service</option>' +
        services.map(service => `
          <option value="${service.id}">
            ${service.name}${service.price_naira > 0 ? ` - ₦${service.price_naira.toLocaleString()}` : ''}
          </option>
        `).join('');

      const urlParams = new URLSearchParams(window.location.search);
      const serviceParam = urlParams.get('service');
      if (serviceParam) {
        serviceSelect.value = serviceParam;
      }
    }
  } catch (error) {
    console.error('Error loading services:', error);
    showNotification('Failed to load services', 'error');
  }
}

loadServices();

const patient = patientPortal.getCurrentPatient();
if (patient) {
  document.getElementById('full_name').value = patient.full_name || '';
  document.getElementById('email').value = patient.email || '';
  document.getElementById('phone').value = patient.phone || '';
  document.getElementById('address').value = patient.address || '';
}

document.getElementById('booking-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    full_name: document.getElementById('full_name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    service_id: document.getElementById('service_id').value,
    appointment_date: document.getElementById('appointment_date').value,
    appointment_time: document.getElementById('appointment_time').value,
    address: document.getElementById('address').value.trim(),
    notes: document.getElementById('notes').value.trim(),
  };

  if (!validateEmail(formData.email)) {
    showNotification('Please enter a valid email address', 'error');
    return;
  }

  if (!validatePhone(formData.phone)) {
    showNotification('Please enter a valid Nigerian phone number', 'error');
    return;
  }

  try {
    let patientId = patient?.id;

    if (!patientId) {
      const { data: existingPatient } = await supabase
        .from('patients')
        .select('*')
        .eq('email', formData.email)
        .maybeSingle();

      if (existingPatient) {
        patientId = existingPatient.id;
        patientPortal.login(existingPatient);
      } else {
        const { data: newPatient, error: patientError } = await supabase
          .from('patients')
          .insert([{
            full_name: formData.full_name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
          }])
          .select()
          .single();

        if (patientError) throw patientError;

        patientId = newPatient.id;
        patientPortal.login(newPatient);
      }
    }

    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .insert([{
        patient_id: patientId,
        service_id: formData.service_id,
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        notes: formData.notes,
        status: 'pending',
      }])
      .select()
      .single();

    if (appointmentError) throw appointmentError;

    showNotification('Appointment booked successfully!', 'success');

    setTimeout(() => {
      window.location.href = '/portal.html';
    }, 2000);

  } catch (error) {
    console.error('Error booking appointment:', error);
    showNotification('Failed to book appointment. Please try again.', 'error');
  }
});

const voiceButton = document.getElementById('voice-assistant-button');
if (voiceButton) {
  voiceButton.addEventListener('click', () => {
    if (!voiceCommands.isSupported()) {
      showNotification('Voice commands not supported in this browser', 'error');
      return;
    }

    showNotification('Listening... Try saying a command like "Upload prescription"', 'info');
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
