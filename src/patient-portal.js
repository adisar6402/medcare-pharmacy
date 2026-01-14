export class PatientPortal {
  constructor() {
    this.storageKey = 'medcare_patient';
  }

  login(patientData) {
    localStorage.setItem(this.storageKey, JSON.stringify(patientData));
  }

  logout() {
    localStorage.removeItem(this.storageKey);
  }

  isLoggedIn() {
    return localStorage.getItem(this.storageKey) !== null;
  }

  getCurrentPatient() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : null;
  }

  updatePatient(updates) {
    const current = this.getCurrentPatient();
    if (current) {
      const updated = { ...current, ...updates };
      this.login(updated);
      return updated;
    }
    return null;
  }
}

export const patientPortal = new PatientPortal();
