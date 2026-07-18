import React, { useState, useMemo } from 'react';
import { useAppData } from '../../hooks/useAppData';

export const CarbonDashboard: React.FC = () => {
  const { mealLogs, wasteLogs } = useAppData();
  const [timeframe, setTimeframe] = useState<'Week' | 'Month' | 'Year'>('Week');
  
  // Calculate dynamic weekly data
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map(day => ({ day, carbon: 0, waste: 0 }));
    
    mealLogs.forEach(log => {
      const dayIndex = new Date(log.date).getDay();
      data[dayIndex].carbon += log.carbonScore;
    });

    wasteLogs.forEach(log => {
      const dayIndex = new Date(log.date).getDay();
      // approximate waste weight if unit is known
      let weightKg = 0;
      if (log.unit === 'g' || log.unit === 'grams' || log.unit === 'ml') weightKg = log.quantity / 1000;
      else if (log.unit === 'kg') weightKg = log.quantity;
      else if (log.unit === 'lbs') weightKg = log.quantity * 0.453;
      else weightKg = log.quantity; // fallback
      
      data[dayIndex].waste += weightKg;
    });
    
    // Shift array to start with Monday
    const sun = data.shift();
    if(sun) data.push(sun);
    
    return data;
  }, [mealLogs, wasteLogs]);

  // Calculate dynamic category breakdown (simulated from names)
  const categoryBreakdown = useMemo(() => {
    let meat = 0, dairy = 0, grains = 0, produce = 0;
    mealLogs.forEach(log => {
      const n = log.name.toLowerCase();
      if (n.includes('beef') || n.includes('meat') || n.includes('chicken') || n.includes('fish')) meat += log.carbonScore;
      else if (n.includes('milk') || n.includes('cheese') || n.includes('dairy')) dairy += log.carbonScore;
      else if (n.includes('rice') || n.includes('grain') || n.includes('bread') || n.includes('pasta')) grains += log.carbonScore;
      else produce += log.carbonScore;
    });
    const total = meat + dairy + grains + produce;
    if (total === 0) return [];
    
    return [
      { category: 'Meat', percentage: Math.round((meat/total)*100), color: '#E74C3C' },
      { category: 'Dairy', percentage: Math.round((dairy/total)*100), color: '#F39C12' },
      { category: 'Grains', percentage: Math.round((grains/total)*100), color: '#F1C40F' },
      { category: 'Produce', percentage: Math.round((produce/total)*100), color: '#2ECC71' },
    ].filter(c => c.percentage > 0).sort((a,b) => b.percentage - a.percentage);
  }, [mealLogs]);

  const totalCarbon = weeklyData.reduce((acc, curr) => acc + curr.carbon, 0).toFixed(1);
  const totalWaste = weeklyData.reduce((acc, curr) => acc + curr.waste, 0).toFixed(1);
  const maxCarbon = Math.max(...weeklyData.map(d => d.carbon), 5); // Minimum height scale of 5

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh', paddingBottom: '80px' }}>
      
      {/* Header & Controls */}
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', margin: '0 0 16px 0' }}>Impact Report</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['Week', 'Month', 'Year'].map(t => (
            <button 
              key={t}
              onClick={() => setTimeframe(t as any)}
              style={{
                backgroundColor: timeframe === t ? '#3498DB' : 'rgba(255,255,255,0.1)',
                color: timeframe === t ? '#121212' : 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '999px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
        <div style={{ backgroundColor: 'rgba(46, 204, 113, 0.1)', padding: '16px', borderRadius: '16px' }}>
          <div style={{ fontSize: '12px', color: '#2ECC71', textTransform: 'uppercase', fontWeight: 'bold' }}>Total CO₂e</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', margin: '8px 0' }}>{totalCarbon} <span style={{ fontSize: '14px', fontWeight: 'normal' }}>kg</span></div>
          <div style={{ fontSize: '12px', color: '#A0A0A0' }}>-5% vs last {timeframe.toLowerCase()}</div>
        </div>
        
        <div style={{ backgroundColor: 'rgba(231, 76, 60, 0.1)', padding: '16px', borderRadius: '16px' }}>
          <div style={{ fontSize: '12px', color: '#E74C3C', textTransform: 'uppercase', fontWeight: 'bold' }}>Food Wasted</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', margin: '8px 0' }}>{totalWaste} <span style={{ fontSize: '14px', fontWeight: 'normal' }}>kg</span></div>
          <div style={{ fontSize: '12px', color: '#A0A0A0' }}>+2% vs last {timeframe.toLowerCase()}</div>
        </div>
      </div>

      {/* Bar Chart (CSS-based Mock) */}
      <section style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '16px', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '16px', margin: '0 0 24px 0' }}>Carbon Footprint Over Time</h2>
        
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '150px', gap: '8px' }}>
          {weeklyData.map((data) => {
            const heightPercent = (data.carbon / maxCarbon) * 100;
            return (
              <div key={data.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%' }}>
                {/* Bar Track */}
                <div style={{ width: '100%', maxWidth: '30px', height: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px 4px 0 0', display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
                  {/* Fill */}
                  <div style={{ 
                    width: '100%', 
                    height: `${heightPercent}%`, 
                    backgroundColor: data.carbon > 5 ? '#F39C12' : '#2ECC71', 
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.5s ease-out'
                  }} />
                </div>
                {/* Label */}
                <div style={{ fontSize: '10px', color: '#A0A0A0', marginTop: '8px' }}>{data.day}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Breakdown (Horizontal Bar) */}
      <section style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '24px', borderRadius: '16px' }}>
        <h2 style={{ fontSize: '16px', margin: '0 0 16px 0' }}>Emissions by Category</h2>
        
        {categoryBreakdown.length === 0 ? (
          <div style={{ color: '#A0A0A0', fontSize: '14px', fontStyle: 'italic' }}>Log a meal to see your emissions breakdown!</div>
        ) : (
          <>
            {/* Stacked Bar */}
            <div style={{ display: 'flex', height: '24px', borderRadius: '12px', overflow: 'hidden', marginBottom: '16px' }}>
              {categoryBreakdown.map(cat => (
                <div key={cat.category} style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }} />
              ))}
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {categoryBreakdown.map(cat => (
                <div key={cat.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: cat.color }} />
                    <span style={{ fontSize: '14px' }}>{cat.category}</span>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{cat.percentage}%</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

    </div>
  );
};
