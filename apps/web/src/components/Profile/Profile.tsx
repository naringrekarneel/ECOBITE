import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export const Profile: React.FC = () => {
  const { user, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editDiet, setEditDiet] = useState(user?.dietaryPreference || 'Omnivore');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    login(editName, editDiet);
    setIsEditing(false);
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh', paddingBottom: '80px' }}>
      
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', margin: 0 }}>My Profile</h1>
        {!isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            style={{ background: 'none', border: 'none', color: '#3498DB', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Edit
          </button>
        )}
      </header>

      {isEditing ? (
        <form onSubmit={handleSave} style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '16px', marginBottom: '32px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
              required
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>Dietary Preference</label>
            <select
              value={editDiet}
              onChange={(e) => setEditDiet(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
            >
              <option value="Omnivore">Omnivore</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Pescatarian">Pescatarian</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              type="button" 
              onClick={() => setIsEditing(false)}
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #A0A0A0', backgroundColor: 'transparent', color: 'white', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button 
              type="submit"
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#2ECC71', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '40px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#2ECC71', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 'bold', marginBottom: '16px' }}>
            {user?.name?.[0]?.toUpperCase() || 'E'}
          </div>
          <h2 style={{ fontSize: '24px', margin: '0 0 4px 0' }}>{user?.name || 'Eco-Warrior'}</h2>
          <p style={{ color: '#A0A0A0', margin: 0 }}>{user?.dietaryPreference || 'Omnivore'}</p>
        </div>
      )}

      {/* Lifetime Impact Stats */}
      <section style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Lifetime Impact</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '4px' }}>🌍</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>142 kg</div>
            <div style={{ fontSize: '12px', color: '#A0A0A0' }}>CO₂e Saved</div>
          </div>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '4px' }}>💧</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>3,400 L</div>
            <div style={{ fontSize: '12px', color: '#A0A0A0' }}>Water Saved</div>
          </div>
        </div>
      </section>

      {/* Badges / Achievements */}
      <section>
        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Achievements</h3>
        <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
          
          <div style={{ minWidth: '100px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', textAlign: 'center', border: '1px solid #F1C40F' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🌱</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#F1C40F' }}>First Sprout</div>
            <div style={{ fontSize: '10px', color: '#A0A0A0' }}>Logged 7 days</div>
          </div>
          
          <div style={{ minWidth: '100px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🚫</div>
            <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Zero Waste</div>
            <div style={{ fontSize: '10px', color: '#A0A0A0' }}>No waste in 1mo</div>
          </div>

        </div>
      </section>

    </div>
  );
};
