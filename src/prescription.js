import './style.css';
import { createNavigation, createFooter, initializeMobileMenu } from './navigation.js';
import { voiceCommands } from './voice-commands.js';
import { showNotification, validateEmail, validatePhone } from './utils.js';
import { supabase } from './supabase.js';
import { patientPortal } from './patient-portal.js';
import { generateQRCodeURL, getCurrentPageURL } from './qr-generator.js';

document.getElementById('navigation').innerHTML = createNavigation('prescription');
document.getElementById('footer').innerHTML = createFooter();

initializeMobileMenu();

const pageURL = getCurrentPageURL();
document.getElementById('page-url').textContent = pageURL;

const qrCodeURL = generateQRCodeURL(pageURL);
document.getElementById('qr-code').innerHTML = `<img src="${qrCodeURL}" alt="QR Code" class="w-64 h-64 mx-auto border-4 border-gray-200 rounded-lg">`;

const patient = patientPortal.getCurrentPatient();
if (patient) {
  document.getElementById('full_name').value = patient.full_name || '';
  document.getElementById('email').value = patient.email || '';
  document.getElementById('phone').value = patient.phone || '';
  document.getElementById('address').value = patient.address || '';
}

const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('prescription_file');
const filePreview = document.getElementById('file-preview');
const fileName = document.getElementById('file-name');
const fileSize = document.getElementById('file-size');
const removeFileBtn = document.getElementById('remove-file');

let selectedFile = null;

uploadArea.addEventListener('click', () => {
  fileInput.click();
});

uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('border-primary-500', 'bg-primary-50');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('border-primary-500', 'bg-primary-50');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('border-primary-500', 'bg-primary-50');
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFileSelect(files[0]);
  }
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFileSelect(e.target.files[0]);
  }
});

removeFileBtn.addEventListener('click', () => {
  selectedFile = null;
  fileInput.value = '';
  filePreview.classList.add('hidden');
  uploadArea.classList.remove('hidden');
});

function handleFileSelect(file) {
  const maxSize = 10 * 1024 * 1024;
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];

  if (!allowedTypes.includes(file.type)) {
    showNotification('Please upload a PNG, JPG, or PDF file', 'error');
    return;
  }

  if (file.size > maxSize) {
    showNotification('File size must be less than 10MB', 'error');
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  filePreview.classList.remove('hidden');
  uploadArea.classList.add('hidden');
}

document.getElementById('prescription-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!selectedFile) {
    showNotification('Please select a file to upload', 'error');
    return;
  }

  const formData = {
    full_name: document.getElementById('full_name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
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

  const submitBtn = document.getElementById('submit-btn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<svg class="animate-spin h-5 w-5 inline mr-2" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Uploading...';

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

    const fileExt = selectedFile.name.split('.').pop();
    const fileName = `${patientId}/${Date.now()}.${fileExt}`;

    const fileBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(selectedFile);
    });

    const fileUrl = `data:${selectedFile.type};base64,${fileBase64}`;

    const fileType = selectedFile.type.startsWith('image/') ? 'image' : 'pdf';

    const { data: prescription, error: prescriptionError } = await supabase
      .from('prescriptions')
      .insert([{
        patient_id: patientId,
        file_url: fileUrl,
        file_type: fileType,
        status: 'pending',
        notes: formData.notes,
      }])
      .select()
      .single();

    if (prescriptionError) throw prescriptionError;

    showNotification('Prescription uploaded successfully!', 'success');

    setTimeout(() => {
      window.location.href = '/portal.html';
    }, 2000);

  } catch (error) {
    console.error('Error uploading prescription:', error);
    showNotification('Failed to upload prescription. Please try again.', 'error');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg> Submit Prescription';
  }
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
