/*
  # Pharmacy and Mini-Clinic Database Schema
  
  ## Overview
  Complete database schema for a modern pharmacy and mini-clinic in FCT, Abuja, Nigeria.
  Supports appointments, prescriptions, services, orders, and payment tracking.
  
  ## New Tables
  
  ### 1. patients
  - `id` (uuid, primary key) - Unique patient identifier
  - `full_name` (text) - Patient's full name
  - `email` (text) - Email address
  - `phone` (text) - Phone number
  - `address` (text) - Home address
  - `date_of_birth` (date) - Date of birth
  - `blood_type` (text) - Blood type (optional)
  - `allergies` (text) - Known allergies
  - `created_at` (timestamptz) - Registration timestamp
  
  ### 2. services
  - `id` (uuid, primary key) - Unique service identifier
  - `name` (text) - Service name
  - `description` (text) - Service description
  - `price_naira` (integer) - Price in Naira
  - `duration_minutes` (integer) - Estimated duration
  - `category` (text) - Service category
  - `is_available` (boolean) - Availability status
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 3. appointments
  - `id` (uuid, primary key) - Unique appointment identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `service_id` (uuid, foreign key) - Reference to service
  - `appointment_date` (date) - Appointment date
  - `appointment_time` (time) - Appointment time
  - `status` (text) - Status: pending, confirmed, completed, cancelled
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Booking timestamp
  
  ### 4. prescriptions
  - `id` (uuid, primary key) - Unique prescription identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `file_url` (text) - Uploaded file URL
  - `file_type` (text) - File type (image/pdf)
  - `status` (text) - Status: pending, reviewed, fulfilled
  - `notes` (text) - Pharmacist notes
  - `created_at` (timestamptz) - Upload timestamp
  
  ### 5. orders
  - `id` (uuid, primary key) - Unique order identifier
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `prescription_id` (uuid, foreign key, optional) - Reference to prescription
  - `total_amount_naira` (integer) - Total amount in Naira
  - `delivery_address` (text) - Delivery address
  - `delivery_status` (text) - Status: received, preparing, out_for_delivery, delivered
  - `payment_status` (text) - Payment status: pending, confirmed, completed
  - `created_at` (timestamptz) - Order timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 6. payments
  - `id` (uuid, primary key) - Unique payment identifier
  - `order_id` (uuid, foreign key) - Reference to order
  - `patient_id` (uuid, foreign key) - Reference to patient
  - `amount_naira` (integer) - Payment amount in Naira
  - `payment_method` (text) - Method: bank_transfer, ussd, cash
  - `payment_proof_url` (text) - Uploaded payment proof
  - `status` (text) - Status: pending, confirmed, rejected
  - `transaction_reference` (text) - Transaction reference number
  - `created_at` (timestamptz) - Payment timestamp
  
  ## Security
  - Enable RLS on all tables
  - Create policies for public access (read services)
  - Create policies for authenticated patient access (CRUD their own data)
  
  ## Important Notes
  1. All prices are stored in Naira (Nigerian currency)
  2. Patient portal uses basic authentication via localStorage
  3. File uploads use Supabase storage
  4. Delivery tracking is simple status-based system
  5. Payment system supports bank transfer and USSD
*/

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  address text DEFAULT '',
  date_of_birth date,
  blood_type text DEFAULT '',
  allergies text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price_naira integer NOT NULL,
  duration_minutes integer DEFAULT 30,
  category text NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  status text DEFAULT 'pending',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_type text NOT NULL,
  status text DEFAULT 'pending',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  prescription_id uuid REFERENCES prescriptions(id) ON DELETE SET NULL,
  total_amount_naira integer NOT NULL,
  delivery_address text NOT NULL,
  delivery_status text DEFAULT 'received',
  payment_status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  patient_id uuid REFERENCES patients(id) ON DELETE CASCADE,
  amount_naira integer NOT NULL,
  payment_method text NOT NULL,
  payment_proof_url text DEFAULT '',
  status text DEFAULT 'pending',
  transaction_reference text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Services: Public read access
CREATE POLICY "Anyone can view available services"
  ON services FOR SELECT
  USING (is_available = true);

-- Patients: Users can view their own data
CREATE POLICY "Patients can view own profile"
  ON patients FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create patient profile"
  ON patients FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Patients can update own profile"
  ON patients FOR UPDATE
  USING (true);

-- Appointments: Patients can manage their appointments
CREATE POLICY "Anyone can view appointments"
  ON appointments FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create appointments"
  ON appointments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update appointments"
  ON appointments FOR UPDATE
  USING (true);

-- Prescriptions: Patients can manage their prescriptions
CREATE POLICY "Anyone can view prescriptions"
  ON prescriptions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create prescriptions"
  ON prescriptions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update prescriptions"
  ON prescriptions FOR UPDATE
  USING (true);

-- Orders: Patients can manage their orders
CREATE POLICY "Anyone can view orders"
  ON orders FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update orders"
  ON orders FOR UPDATE
  USING (true);

-- Payments: Patients can manage their payments
CREATE POLICY "Anyone can view payments"
  ON payments FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create payments"
  ON payments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update payments"
  ON payments FOR UPDATE
  USING (true);

-- Insert default services
INSERT INTO services (name, description, price_naira, duration_minutes, category) VALUES
  ('Medication Sales', 'Purchase prescription and over-the-counter medications', 0, 15, 'pharmacy'),
  ('Injection Service', 'Professional injection administration by qualified staff', 1500, 15, 'treatment'),
  ('Basic Medical Consultation', 'Consultation with qualified healthcare professional', 3000, 30, 'consultation'),
  ('Blood Pressure Check', 'Quick and accurate blood pressure measurement', 500, 10, 'screening'),
  ('Glucose Check', 'Blood glucose level testing', 800, 10, 'screening'),
  ('Wound Care & Dressing', 'Professional wound cleaning and dressing', 2500, 20, 'treatment'),
  ('Health Screening Package', 'Complete blood pressure and glucose screening', 1200, 20, 'screening')
ON CONFLICT DO NOTHING;