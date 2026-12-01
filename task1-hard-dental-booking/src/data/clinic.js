export const STAFF = [
  {
    id: 'dr-rosetta',
    name: 'Dr. Alex Rosetta',
    role: 'General Dentist',
    email: 'alex.rosetta@brightsmile.clinic',
    experience: 12,
    rating: 4.9,
    hue: 252,
  },
  {
    id: 'dr-july',
    name: 'Dr. Maria July',
    role: 'Orthodontist',
    email: 'maria.july@brightsmile.clinic',
    experience: 9,
    rating: 4.8,
    hue: 330,
  },
  {
    id: 'dr-novak',
    name: 'Dr. Daniel Novak',
    role: 'Oral Surgeon',
    email: 'daniel.novak@brightsmile.clinic',
    experience: 15,
    rating: 5.0,
    hue: 170,
  },
]

export const SERVICES = [
  {
    id: 'hygiene',
    name: 'Oral Hygiene',
    description: 'Professional cleaning, scaling and polishing.',
    duration: 60,
    price: 50,
    icon: 'sparkle',
  },
  {
    id: 'implants',
    name: 'Dental Implants',
    description: 'Consultation and implant placement session.',
    duration: 90,
    price: 120,
    icon: 'tooth',
  },
  {
    id: 'analysis',
    name: 'Full Analysis',
    description: 'X-ray, check-up and personalised treatment plan.',
    duration: 30,
    price: 180,
    icon: 'scan',
  },
  {
    id: 'whitening',
    name: 'Teeth Whitening',
    description: 'In-office LED whitening, up to 8 shades brighter.',
    duration: 45,
    price: 95,
    icon: 'sun',
  },
]

/** Clinic opening hours used to generate appointment slots. */
export const SCHEDULE = {
  openHour: 9,
  closeHour: 18,
  slotMinutes: 30,
  /** 0 = Sunday. The clinic is closed on Sundays. */
  closedWeekdays: [0],
  /** How far ahead (in days) a patient can book. */
  bookingWindowDays: 60,
}

export const STEPS = [
  { id: 'staff', label: 'Specialist', hint: 'Choose your dentist' },
  { id: 'service', label: 'Service', hint: 'What do you need?' },
  { id: 'datetime', label: 'Date & Time', hint: 'Pick a free slot' },
  { id: 'details', label: 'Your details', hint: 'Confirm booking' },
]
