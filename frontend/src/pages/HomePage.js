import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { categoriesAPI, clinicsAPI } from '../services/api';
import {
  Search, MapPin, Star, ChevronRight, Shield, Clock, Award,
  Stethoscope, Heart, Brain, Eye, Baby, Bone, ArrowRight,
  Activity, Zap, Users, Building2
} from 'lucide-react';

const iconMap = { heart: Heart, brain: Brain, eye: Eye, baby: Baby, bone: Bone, stethoscope: Stethoscope };

const StatCard = ({ value, label, icon: Icon, color }) => (
  <div className="text-center">
    <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center mx-auto mb-3`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-0.5">{label}</p>
  </div>
);

const HomePage = () => {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [clinics, setClinics] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    categoriesAPI.getAll().then(({ data }) => setCategories(data.data || []));
    clinicsAPI.getAll({ limit: 6 }).then(({ data }) => setClinics(data.data || []));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/clinics?search=${search}`);
  };

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-blue-500 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span className="text-sm font-medium">AI-Powered Medical Platform</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Smart Healthcare <br />
              <span className="text-blue-200">At Your Fingertips</span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-10 leading-relaxed max-w-2xl">
              Book appointments online, find specialized doctors, and get AI-powered health guidance — all in one platform.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex gap-2 bg-white rounded-2xl p-2 shadow-2xl max-w-xl">
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search clinics, doctors, specialties..."
                  className="flex-1 text-gray-700 outline-none text-sm placeholder-gray-400"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors whitespace-nowrap">
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-3 mt-5">
              {['Cardiology', 'Pediatrics', 'Dental', 'General Medicine'].map((s) => (
                <Link key={s} to={`/doctors?specialty=${s}`}
                  className="text-sm text-blue-100 hover:text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors">
                  {s}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L60 50C120 40 240 20 360 15C480 10 600 20 720 25C840 30 960 30 1080 25C1200 20 1320 10 1380 5L1440 0V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard value="50+" label="Medical Clinics" icon={Building2} color="bg-blue-500" />
            <StatCard value="200+" label="Specialist Doctors" icon={Stethoscope} color="bg-green-500" />
            <StatCard value="10K+" label="Happy Patients" icon={Users} color="bg-purple-500" />
            <StatCard value="10" label="Specialties" icon={Activity} color="bg-orange-500" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Specialties</span>
            <h2 className="text-3xl font-bold text-gray-900 mt-2">Browse by Medical Category</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">Find the right specialist for your health needs across all major medical disciplines</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.slice(0, 10).map((cat) => {
              const IconComp = iconMap[cat.icon] || Stethoscope;
              return (
                <Link key={cat._id} to={`/doctors?specialty=${cat._id}`}
                  className="bg-white p-5 rounded-2xl text-center hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 border border-gray-100 group">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
                    style={{ backgroundColor: `${cat.color}15` }}>
                    <IconComp className="w-6 h-6" style={{ color: cat.color }} />
                  </div>
                  <p className="font-semibold text-gray-800 text-sm group-hover:text-primary-600 transition-colors">{cat.name}</p>
                  {cat.nameAr && <p className="text-xs text-gray-400 mt-0.5 font-arabic">{cat.nameAr}</p>}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Clinics */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Top Rated</span>
              <h2 className="text-3xl font-bold text-gray-900 mt-1">Featured Clinics</h2>
            </div>
            <Link to="/clinics"
              className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm group">
              View all <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinics.map((clinic) => (
              <Link key={clinic._id} to={`/clinics/${clinic._id}`}
                className="bg-white rounded-2xl border border-gray-100 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 overflow-hidden group">
                <div className="h-44 bg-gradient-to-br from-primary-100 to-blue-50 relative overflow-hidden">
                  {clinic.image ? (
                    <img src={clinic.image} alt={clinic.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Building2 className="w-16 h-16 text-primary-200" />
                    </div>
                  )}
                  {clinic.emergencyAvailable && (
                    <span className="absolute top-3 right-3 bg-red-500 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                      Emergency
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">{clinic.name}</h3>
                  <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{clinic.location?.address || clinic.location?.city}</span>
                  </div>
                  {clinic.rating > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(clinic.rating) ? 'text-yellow-400 fill-current' : 'text-gray-200'}`} />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500">{clinic.rating} ({clinic.reviewCount})</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(clinic.categories || []).slice(0, 3).map((cat) => (
                      <span key={cat._id} className="text-xs bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full font-medium">
                        {cat.name}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Why Choose Smart Medical?</h2>
            <p className="text-gray-500 mt-3">Advanced features designed for modern healthcare management</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Activity, color: 'bg-blue-500', title: 'AI Symptom Analysis', desc: 'Our AI analyzes your symptoms and recommends the right specialist and urgency level instantly.' },
              { icon: Zap, color: 'bg-red-500', title: 'Emergency System', desc: 'Request emergency care with one click. Clinics prepare before your arrival with a unique ER number.' },
              { icon: Shield, color: 'bg-green-500', title: 'Secure & Verified', desc: 'JWT-authenticated platform with verified doctors and clinics for your peace of mind.' },
              { icon: MapPin, color: 'bg-purple-500', title: 'Location-Based Search', desc: 'Find the nearest clinic to you using Google Maps integration and real-time directions.' },
              { icon: Clock, color: 'bg-orange-500', title: 'Real-Time Booking', desc: 'View live availability and book appointments instantly with automatic confirmation.' },
              { icon: Award, color: 'bg-teal-500', title: 'Online Payment', desc: 'Secure Stripe-powered payments with instant receipts and downloadable invoices.' },
            ].map((f) => (
              <div key={f.title} className="bg-white p-6 rounded-2xl border border-gray-100 hover:shadow-card transition-shadow">
                <div className={`w-11 h-11 ${f.color} rounded-xl flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-700 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Take Control of Your Health?</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of patients who manage their healthcare smarter with Smart Medical Clinics System.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register"
              className="bg-white text-primary-700 hover:bg-blue-50 px-8 py-3.5 rounded-2xl font-bold text-sm transition-colors shadow-lg">
              Create Free Account
            </Link>
            <Link to="/clinics"
              className="border-2 border-white/50 text-white hover:bg-white/10 px-8 py-3.5 rounded-2xl font-medium text-sm transition-colors flex items-center gap-2">
              Browse Clinics <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
