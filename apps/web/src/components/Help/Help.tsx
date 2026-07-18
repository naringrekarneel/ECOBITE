import React from 'react';

export const Help: React.FC = () => {
  const steps = [
    {
      title: "1. Check your Dashboard",
      description: "Your home screen tracks your real-time Sustainability Score, Carbon Footprint, and Food Waste based on your logged meals.",
      icon: "🏠"
    },
    {
      title: "2. Manage your Inventory",
      description: "Keep track of everything in your fridge and pantry. We'll automatically warn you when items are about to expire so you don't waste them!",
      icon: "🛍️"
    },
    {
      title: "3. Log your Meals",
      description: "Tap 'Add to Meal' on any expiring item from your dashboard to log it. The Carbon Engine calculates the environmental impact of your food choices instantly.",
      icon: "🍽️"
    },
    {
      title: "4. Review your History",
      description: "Check the History tab to see detailed analytics of your past logs and watch your personal carbon footprint shrink over time.",
      icon: "⏱️"
    }
  ];

  return (
    <div style={{ padding: '24px', minHeight: '100vh', paddingBottom: '120px' }}>
      
      {/* Header */}
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 8px 0' }}>App Tutorial</h1>
        <p style={{ color: '#A0A0A0', margin: 0, fontSize: '16px', lineHeight: '1.5' }}>
          Welcome to EcoBite! Here is a quick guide on how to maximize your sustainability journey.
        </p>
      </header>

      {/* Tutorial Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {steps.map((step, index) => (
          <div key={index} style={{ 
            background: 'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)', 
            borderRadius: '20px', 
            padding: '20px', 
            border: '1px solid rgba(255,255,255,0.1)', 
            backdropFilter: 'blur(10px)',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start'
          }}>
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '16px', 
              background: 'rgba(46, 204, 113, 0.2)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '24px',
              flexShrink: 0
            }}>
              {step.icon}
            </div>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 8px 0', color: 'white' }}>{step.title}</h2>
              <p style={{ fontSize: '14px', color: '#A0A0A0', margin: 0, lineHeight: '1.5' }}>{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pro Tip */}
      <div style={{ 
        marginTop: '32px',
        background: 'rgba(52, 152, 219, 0.1)',
        border: '1px solid rgba(52, 152, 219, 0.3)',
        borderRadius: '16px',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{ fontSize: '24px' }}>💡</div>
        <div>
          <h3 style={{ fontSize: '14px', margin: '0 0 4px 0', color: '#3498DB' }}>Pro Tip</h3>
          <p style={{ fontSize: '12px', color: '#A0A0A0', margin: 0 }}>
            Eating plant-based meals drastically reduces your carbon footprint. Try swapping beef for lentils!
          </p>
        </div>
      </div>

    </div>
  );
};
