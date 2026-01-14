# MedCare Pharmacy - Modern Healthcare Platform

A comprehensive, mobile-first pharmacy and mini-clinic website built for FCT, Abuja, Nigeria. Features modern healthcare services with online appointment booking, prescription uploads, patient portal, payment instructions, and delivery tracking.

## Features

### Core Services
- **Medication Sales** - Prescription and OTC medications
- **Injection Services** - Professional administration (₦1,500)
- **Medical Consultations** - Basic healthcare consultations (₦3,000)
- **Health Screenings** - Blood pressure (₦500) and glucose checks (₦800)
- **Wound Care** - Professional wound dressing (₦2,500)

### Digital Features
- ✅ **Online Appointment Booking** - Schedule visits with instant confirmation
- ✅ **Prescription Upload** - Upload images/PDFs with QR code support
- ✅ **Patient Portal** - View appointments, prescriptions, and orders
- ✅ **Payment Instructions** - Bank transfer and USSD payment options
- ✅ **Delivery Tracking** - Real-time order status updates
- ✅ **Voice Commands** - Browser-based speech recognition for navigation
- ✅ **WhatsApp Integration** - Direct chat and quick messaging
- ✅ **Google Maps** - Location and navigation to pharmacy
- ✅ **Mobile-First Design** - Fully responsive across all devices

## Pages

1. **Home** (`/`) - Hero section, features, services overview
2. **Services** (`/services.html`) - Complete service listing with pricing
3. **Book Appointment** (`/booking.html`) - Online appointment booking form
4. **Upload Prescription** (`/prescription.html`) - Prescription upload with QR code
5. **Contact** (`/contact.html`) - Contact info, WhatsApp, Google Maps
6. **Patient Portal** (`/portal.html`) - Secure patient dashboard

## Tech Stack

- **Frontend**: HTML5, TailwindCSS, Vanilla JavaScript
- **Build Tool**: Vite
- **Database**: Supabase (PostgreSQL)
- **Authentication**: LocalStorage-based patient sessions
- **APIs**:
  - Supabase for data management
  - QRServer API for QR code generation
  - Web Speech API for voice commands

## Database Schema

### Tables
- `patients` - Patient information and profiles
- `services` - Available healthcare services
- `appointments` - Scheduled appointments
- `prescriptions` - Uploaded prescription files
- `orders` - Medication orders and delivery
- `payments` - Payment tracking and confirmation

All tables include Row Level Security (RLS) policies for data protection.

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Environment Variables

The `.env` file contains Supabase configuration:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_SUPABASE_ANON_KEY=your_anon_key
```

## Currency & Location

- **Location**: Federal Capital Territory (FCT), Abuja, Nigeria
- **Currency**: Nigerian Naira (₦)
- **Payment Methods**: Bank Transfer, USSD
- **Operating Hours**: Mon-Sat, 8AM-8PM (Emergency: 24/7)

## Key Features Explained

### Patient Portal
- Simple login using email (localStorage-based)
- View all appointments with status tracking
- Access uploaded prescriptions
- Track orders and delivery status
- View payment instructions

### Voice Commands
Uses browser Speech Recognition API. Supported commands:
- "Book appointment"
- "Upload prescription"
- "View services"
- "Contact us"
- "Patient portal"
- "Emergency"

### Payment System
Free-tier payment instructions displayed for:
- Bank transfer with account details
- USSD shortcodes
- WhatsApp confirmation for payment proof

### Delivery Tracking
Visual progress tracking with 4 stages:
1. Order Received
2. Preparing Order
3. Out for Delivery
4. Delivered

## Design

- **Color Scheme**: Soft blue/teal and green (medical theme)
- **Typography**: Inter font family
- **UI Components**: Cards, gradients, shadows, animations
- **Accessibility**: Large buttons, clear labels, mobile-friendly

## Medical Disclaimer

This website provides information for general purposes only. It is not a substitute for professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.

## Future Enhancements

- SMS notifications for appointments
- Online payment gateway integration
- Real-time pharmacist chat
- Medicine inventory management
- Prescription refill reminders
- Multi-language support (English/Hausa/Yoruba/Igbo)

## License

© 2026 MedCare Pharmacy. All rights reserved.
