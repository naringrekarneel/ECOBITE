import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export const Onboarding: React.FC = () => {
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [diet, setDiet] = useState('Omnivore');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      login(name, diet);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>Welcome to EcoBite</h1>
      <p style={{ color: '#A0A0A0', marginBottom: '32px' }}>Your personal sustainability coach.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
            What should we call you?
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sarah"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
            Dietary Preference
          </label>
          <select
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
          >
            <option value="Omnivore">Omnivore</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Pescatarian">Pescatarian</option>
          </select>
        </div>

        <button
          type="submit"
          style={{ marginTop: '24px', backgroundColor: '#2ECC71', color: 'white', padding: '16px', borderRadius: '999px', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          Get Started
        </button>
      </form>
    </div>
  );
};
