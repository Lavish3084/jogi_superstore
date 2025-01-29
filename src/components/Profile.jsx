import React, { useState } from 'react';
import { User, Edit, MapPin, CreditCard, Bell } from 'lucide-react';

function Profile() {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    addresses: [
      { id: 1, label: 'Home', address: '123 Main St, Cityville, State 12345' },
      { id: 2, label: 'Work', address: '456 Business Ave, Townsburg, State 67890' }
    ],
    savedPayments: [
      { id: 1, last4: '4567', type: 'Visa' }
    ]
  });

  const [editMode, setEditMode] = useState(false);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <div className="text-center mb-6">
            <div className="mx-auto w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center">
              <User className="text-primary" size={64} />
            </div>
            <h2 className="text-2xl font-bold mt-4">{profile.name}</h2>
            <p className="text-gray-600">{profile.email}</p>
          </div>
          <nav className="space-y-2">
            {[
              { icon: <User />, label: 'Personal Info' },
              { icon: <MapPin />, label: 'Addresses' },
              { icon: <CreditCard />, label: 'Payment Methods' },
              { icon: <Bell />, label: 'Notifications' }
            ].map((item, index) => (
              <button 
                key={index} 
                className="w-full text-left p-3 hover:bg-gray-100 rounded-lg flex items-center"
              >
                {item.icon}
                <span className="ml-3">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Profile Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white shadow-md rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-primary">Personal Information</h3>
              <button 
                onClick={() => setEditMode(!editMode)}
                className="text-primary flex items-center"
              >
                <Edit className="mr-2" /> {editMode ? 'Cancel' : 'Edit'}
              </button>
            </div>
            {editMode ? (
              <form className="space-y-4">
                <input 
                  type="text" 
                  defaultValue={profile.name}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Full Name"
                />
                <input 
                  type="email" 
                  defaultValue={profile.email}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Email Address"
                />
                <input 
                  type="tel" 
                  defaultValue={profile.phone}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Phone Number"
                />
                <button 
                  type="submit" 
                  className="bg-primary text-white px-6 py-3 rounded-full"
                >
                  Save Changes
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-gray-600">Full Name</label>
                  <p className="font-semibold">{profile.name}</p>
                </div>
                <div>
                  <label className="text-gray-600">Email</label>
                  <p className="font-semibold">{profile.email}</p>
                </div>
                <div>
                  <label className="text-gray-600">Phone</label>
                  <p className="font-semibold">{profile.phone}</p>
                </div>
              </div>
            )}
          </div>

          {/* Addresses Section */}
          <div className="bg-white shadow-md rounded-lg p-6">
            <h3 className="text-2xl font-bold text-primary mb-6">Saved Addresses</h3>
            {profile.addresses.map(address => (
              <div 
                key={address.id} 
                className="bg-gray-100 p-4 rounded-lg mb-4 flex justify-between items-center"
              >
                <div>
                  <h4 className="font-semibold">{address.label}</h4>
                  <p className="text-gray-600">{address.address}</p>
                </div>
                <button className="text-primary">Edit</button>
              </div>
            ))}
            <button className="w-full bg-gray-200 py-3 rounded-lg hover:bg-gray-300">
              + Add New Address
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;