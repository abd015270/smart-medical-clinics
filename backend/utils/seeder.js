const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Category = require('../models/Category');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');

const categories = [
  { name: 'Pediatrics', nameAr: 'طب الأطفال', icon: 'baby', color: '#f59e0b', description: 'Child healthcare from birth to adolescence' },
  { name: 'Orthopedics', nameAr: 'العظام', icon: 'bone', color: '#8b5cf6', description: 'Bone, joint, and muscle conditions' },
  { name: 'Dental', nameAr: 'الأسنان', icon: 'tooth', color: '#06b6d4', description: 'Dental care and oral health' },
  { name: 'Cardiology', nameAr: 'القلب', icon: 'heart', color: '#ef4444', description: 'Heart and cardiovascular conditions' },
  { name: 'Dermatology', nameAr: 'الجلدية', icon: 'skin', color: '#ec4899', description: 'Skin, hair, and nail conditions' },
  { name: 'Ophthalmology', nameAr: 'العيون', icon: 'eye', color: '#14b8a6', description: 'Eye care and vision' },
  { name: 'Neurology', nameAr: 'الأعصاب', icon: 'brain', color: '#6366f1', description: 'Nervous system disorders' },
  { name: 'ENT', nameAr: 'أنف وأذن وحنجرة', icon: 'ear', color: '#f97316', description: 'Ear, nose, and throat conditions' },
  { name: 'Gynecology', nameAr: 'النساء والتوليد', icon: 'female', color: '#d946ef', description: 'Women\'s health and reproductive medicine' },
  { name: 'General Medicine', nameAr: 'الطب العام', icon: 'stethoscope', color: '#2563eb', description: 'General health consultations' },
];

const defaultWorkingHours = [
  { day: 'Sunday', isWorking: true, startTime: '09:00', endTime: '17:00' },
  { day: 'Monday', isWorking: true, startTime: '09:00', endTime: '17:00' },
  { day: 'Tuesday', isWorking: true, startTime: '09:00', endTime: '17:00' },
  { day: 'Wednesday', isWorking: true, startTime: '09:00', endTime: '17:00' },
  { day: 'Thursday', isWorking: true, startTime: '09:00', endTime: '17:00' },
  { day: 'Friday', isWorking: false, startTime: '09:00', endTime: '12:00' },
  { day: 'Saturday', isWorking: false, startTime: '09:00', endTime: '12:00' },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Clinic.deleteMany({}),
      Doctor.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create categories
    const createdCategories = await Category.insertMany(categories);
    console.log(`Created ${createdCategories.length} categories`);

    // Create admin user
    const admin = await User.create({
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@smartmedical.com',
      password: 'Admin@123456',
      role: 'admin',
      isEmailVerified: true,
    });

    // Create clinic manager
    const manager = await User.create({
      firstName: 'Ahmed',
      lastName: 'Hassan',
      email: 'manager@smartmedical.com',
      password: 'Manager@123456',
      role: 'clinic_manager',
      isEmailVerified: true,
      phone: '+970-599-123456',
    });

    // Create sample clinic
    const clinic = await Clinic.create({
      name: 'Al-Shifa Medical Center',
      description: 'A leading medical center providing comprehensive healthcare services with state-of-the-art facilities and experienced medical professionals.',
      manager: manager._id,
      categories: createdCategories.slice(0, 5).map((c) => c._id),
      location: {
        address: 'Main Street, Ramallah',
        city: 'Ramallah',
        country: 'Palestine',
        coordinates: { type: 'Point', coordinates: [35.2097, 31.9026] },
      },
      workingHours: [
        { day: 'Sunday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Monday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Tuesday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Wednesday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Thursday', isOpen: true, openTime: '08:00', closeTime: '20:00' },
        { day: 'Friday', isOpen: false, openTime: '09:00', closeTime: '13:00' },
        { day: 'Saturday', isOpen: true, openTime: '09:00', closeTime: '16:00' },
      ],
      phone: '+970-2-240-1234',
      email: 'info@alshifa.ps',
      emergencyAvailable: true,
      isVerified: true,
    });

    // Create doctor users
    const doctorUsers = await User.create([
      { firstName: 'Mohammad', lastName: 'Al-Rashid', email: 'doctor1@smartmedical.com', password: 'Doctor@123456', role: 'doctor', isEmailVerified: true, phone: '+970-599-111111' },
      { firstName: 'Sara', lastName: 'Ibrahim', email: 'doctor2@smartmedical.com', password: 'Doctor@123456', role: 'doctor', isEmailVerified: true, phone: '+970-599-222222' },
      { firstName: 'Khalid', lastName: 'Mansour', email: 'doctor3@smartmedical.com', password: 'Doctor@123456', role: 'doctor', isEmailVerified: true, phone: '+970-599-333333' },
    ]);

    // Create doctor profiles
    const doctors = await Doctor.create([
      {
        user: doctorUsers[0]._id,
        specialty: createdCategories.find((c) => c.name === 'Cardiology')._id,
        clinic: clinic._id,
        bio: 'Experienced cardiologist with over 15 years of practice.',
        experience: 15,
        consultationFee: 75,
        appointmentDuration: 30,
        workingHours: defaultWorkingHours,
        isVerified: true,
      },
      {
        user: doctorUsers[1]._id,
        specialty: createdCategories.find((c) => c.name === 'Pediatrics')._id,
        clinic: clinic._id,
        bio: 'Dedicated pediatrician specializing in child development.',
        experience: 10,
        consultationFee: 60,
        appointmentDuration: 20,
        workingHours: defaultWorkingHours,
        isVerified: true,
      },
      {
        user: doctorUsers[2]._id,
        specialty: createdCategories.find((c) => c.name === 'General Medicine')._id,
        clinic: clinic._id,
        bio: 'General practitioner with comprehensive medical knowledge.',
        experience: 8,
        consultationFee: 50,
        appointmentDuration: 15,
        workingHours: defaultWorkingHours,
        isVerified: true,
      },
    ]);

    // Link doctors to clinic
    await Clinic.findByIdAndUpdate(clinic._id, {
      doctors: doctors.map((d) => d._id),
    });

    // Create sample patient
    await User.create({
      firstName: 'Yusuf',
      lastName: 'Al-Ahmad',
      email: 'patient@smartmedical.com',
      password: 'Patient@123456',
      role: 'patient',
      nationalId: '123456789',
      phone: '+970-599-444444',
      dateOfBirth: new Date('1990-05-15'),
      isEmailVerified: true,
    });

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Test Accounts:');
    console.log('─────────────────────────────────────────');
    console.log('Admin:    admin@smartmedical.com     | Admin@123456');
    console.log('Manager:  manager@smartmedical.com   | Manager@123456');
    console.log('Doctor 1: doctor1@smartmedical.com   | Doctor@123456');
    console.log('Doctor 2: doctor2@smartmedical.com   | Doctor@123456');
    console.log('Patient:  patient@smartmedical.com   | Patient@123456');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('Seeder error:', err);
    process.exit(1);
  }
};

seedDatabase();
