import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/client';

const INDIAN_LOCATIONS = {
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Erode', 'Salem', 'Tirunelveli', 'Thanjavur'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'],
  'Karnataka': ['Bengaluru', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
  'Delhi': ['New Delhi', 'Noida', 'Gurgaon', 'Faridabad'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Allahabad'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur'],
  'Assam': ['Guwahati', 'Silchar'],
  'Other State': ['Other City']
};

const OCCUPATIONS = [
  'Tech/IT Professional',
  'Healthcare Professional',
  'Educator/Academic',
  'Government/Civil Service',
  'Business Owner/Entrepreneur',
  'Student',
  'Retired',
  'Manual Labor/Trade',
  'Homemaker',
  'Unemployed',
  'Other'
];

function AnimatedGenderRadio({ value, onChange }) {
  const genders = ['Male', 'Female', 'Other'];
  const getIcon = (g) => {
      if (g === 'Male') return '🧑';
      if (g === 'Female') return '👩';
      return '👤';
  };
  return (
      <div className="flex justify-between space-x-3 p-1 bg-gray-100 rounded-xl shadow-inner">
          {genders.map((g) => (
              <div
                  key={g}
                  className={`flex-1 p-3 text-center rounded-lg cursor-pointer transition-all duration-300 font-semibold text-lg ${
                      value === g
                          ? 'bg-cyan-600 text-white shadow-lg scale-105 ring-4 ring-cyan-300'
                          : 'text-gray-600 hover:bg-gray-200 hover:text-cyan-700'
                  }`}
                  onClick={() => onChange(g)}
              >
                  <span className="mr-2">{getIcon(g)}</span>{g}
              </div>
          ))}
      </div>
  );
}

export default function Register() {
    // ⭐ 1. ADD EMAIL TO STATE
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '', age: '', gender: '', state: '', city: '', occupation: '', pin: '', aadhaar: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const availableCities = useMemo(() => form.state ? INDIAN_LOCATIONS[form.state] || [] : [], [form.state]);

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleStateChange = e => setForm({ ...form, state: e.target.value, city: '' });

    const submit = async (e) => {
        e.preventDefault();

        // Client-side validation
        if (!form.age || parseInt(form.age) < 18) return alert('You must be 18 or older.');
        // ⭐ 2. VALIDATE EMAIL
        if (!form.email || !form.gender || !form.state || !form.city || !form.occupation || !form.pin || !form.aadhaar) return alert('All fields are required.');
        if (!/^\d{12}$/.test(form.aadhaar)) return alert('Aadhaar must be 12 digits.');
        if (form.pin.length < 4 || form.pin.length > 6) return alert('PIN must be 4-6 digits.');

        try {
            setIsLoading(true);
            const payload = {
                firstName: form.firstName,
                lastName: form.lastName,
                // ⭐ 3. INCLUDE EMAIL IN PAYLOAD
                email: form.email, 
                age: parseInt(form.age),
                gender: form.gender,
                state: form.state,
                city: form.city,
                occupation: form.occupation,
                pin: form.pin,
                aadhaar: form.aadhaar
            };

            const res = await API.post('/auth/register', payload);

            // Save token & voterId for auto login
            if (res.data.token) {
                localStorage.setItem('voter_token', res.data.token);
                localStorage.setItem('voter_id', res.data.voterId);
            }

            // ⭐ 4. UPDATE SUCCESS MESSAGE
            alert(`✅ Registered successfully! Your Voter ID: ${res.data.voterId}. A confirmation email has been sent.`);
            navigate('/login');

        } catch (err) {
            console.error('Registration Error:', err);
            alert(err.response?.data?.error || 'Registration failed. Aadhaar may already be registered.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputClasses = "p-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition duration-300 shadow-sm";
    const labelClasses = "block text-sm font-medium text-gray-700 mt-2";

    return (
        <div className="card bg-white p-6 sm:p-8 rounded-2xl shadow-2xl border-t-8 border-cyan-600 max-w-2xl mx-auto my-10 animate-fade-in">
            <h2 className="text-4xl font-extrabold mb-8 text-gray-800 text-center border-b pb-3">
                Secure Voter Registration 🇮🇳
            </h2>
            <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">

                {/* Name Fields */}
                <div>
                    <label className={labelClasses}>First Name</label>
                    <input name="firstName" placeholder="First Name" value={form.firstName} onChange={handleChange} required className={inputClasses + " w-full"} />
                </div>
                <div>
                    <label className={labelClasses}>Last Name</label>
                    <input name="lastName" placeholder="Last Name" value={form.lastName} onChange={handleChange} required className={inputClasses + " w-full"} />
                </div>

                {/* ⭐ 5. NEW EMAIL INPUT FIELD */}
                <div className="sm:col-span-2">
                    <label className={labelClasses}>Email Address (For Confirmation)</label>
                    <input name="email" type="email" placeholder="email@example.com" value={form.email} onChange={handleChange} required className={inputClasses + " w-full"} />
                </div>

                {/* Age & PIN */}
                <div>
                    <label className={labelClasses}>Age (Min. 18)</label>
                    <input name="age" type="number" min="18" placeholder="Age" value={form.age} onChange={handleChange} required className={inputClasses + " w-full"} />
                </div>
                <div>
                    <label className={labelClasses}>Security PIN (4-6 digits)</label>
                    <input name="pin" type="password" placeholder="PIN" value={form.pin} onChange={handleChange} required minLength={4} maxLength={6} className={inputClasses + " w-full"} />
                </div>

                {/* Aadhaar */}
                <div className="sm:col-span-2">
                    <label className={labelClasses}>Aadhaar Number</label>
                    <input name="aadhaar" placeholder="12-digit Aadhaar" value={form.aadhaar} onChange={handleChange} required maxLength={12} className={inputClasses + " w-full"} />
                </div>

                {/* Gender */}
                <div className="sm:col-span-2 mt-2">
                    <label className={labelClasses + " mb-3"}>Gender</label>
                    <AnimatedGenderRadio value={form.gender} onChange={(g) => setForm({ ...form, gender: g })} />
                </div>

                {/* Location */}
                <div>
                    <label className={labelClasses}>State</label>
                    <select name="state" value={form.state} onChange={handleStateChange} required className={inputClasses + " w-full"}>
                        <option value="" disabled>Select State</option>
                        {Object.keys(INDIAN_LOCATIONS).map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                </div>
                <div>
                    <label className={labelClasses}>City/District</label>
                    <select name="city" value={form.city} onChange={handleChange} required disabled={!form.state} className={inputClasses + " w-full"}>
                        <option value="" disabled>Select City</option>
                        {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                </div>

                {/* Occupation */}
                <div className="sm:col-span-2">
                    <label className={labelClasses}>Occupation</label>
                    <select name="occupation" value={form.occupation} onChange={handleChange} required className={inputClasses + " w-full"}>
                        <option value="" disabled>Select Occupation</option>
                        {OCCUPATIONS.map(occ => <option key={occ} value={occ}>{occ}</option>)}
                    </select>
                </div>

                {/* Submit */}
                <div className="sm:col-span-2 flex justify-center mt-6">
                    <button type="submit" disabled={isLoading} className={`text-white px-10 py-3 rounded-full font-extrabold text-lg shadow-xl ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-cyan-600 hover:bg-cyan-700'}`}>
                        {isLoading ? 'Registering...' : 'Complete Registration'}
                    </button>
                </div>
            </form>
        </div>
    );
}