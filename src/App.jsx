import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function App() {
  // State management (Input variables)
  const [radius, setRadius] = useState(50); // Nozzle radius r0 (um)
  const [velocity, setVelocity] = useState(2.0); // Ejection velocity U (m/s)
  const [surfaceTension, setSurfaceTension] = useState(0.03); // Surface tension gamma (N/m)
  const [density, setDensity] = useState(1000); // Density rho (kg/m^3)

  // Rayleigh-Plateau instability spectrum calculation function
  const calculateSpectrum = () => {
    let data = [];
    const r0_m = radius * 1e-6; // Convert um to m
    
    let maxOmega = 0;
    let maxK = 0;

    // Calculate growth rate (omega) by varying dimensionless wavenumber (k*r0) from 0.01 to 0.99
    for (let kr0 = 0.01; kr0 < 1; kr0 += 0.02) {
      // Approximation of Bessel function ratio I1(x)/I0(x) roughly as (x/2)
      const besselRatio = kr0 / 2; 
      
      // Rayleigh's linear stability dispersion relation
      const omegaSquared = (surfaceTension / (density * Math.pow(r0_m, 3))) * kr0 * besselRatio * (1 - Math.pow(kr0, 2));
      const omega = Math.sqrt(Math.max(0, omegaSquared));
      
      if (omega > maxOmega) {
        maxOmega = omega;
        maxK = kr0;
      }

      data.push({ 
        kr0: parseFloat(kr0.toFixed(2)), 
        omega: omega 
      });
    }
    
    // Calculate breakup time and safe standoff distance
    const t_breakup = maxOmega > 0 ? (1 / maxOmega) : 0; // seconds (s)
    const l_breakup = velocity * t_breakup * 1000; // millimeters (mm)

    return { data, maxOmega, maxK, t_breakup, l_breakup };
  };

  const result = calculateSpectrum();

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Header section (Title and Student ID/Name) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '2px solid #333', paddingBottom: '15px', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ margin: 0, lineHeight: '1.4', wordBreak: 'keep-all', fontSize: '2rem' }}>
          Photoresist (PR) Dispensing Jet Instability Simulator
        </h1>
        <h2 style={{ margin: 0, color: '#555', fontSize: '1.3rem', whiteSpace: 'nowrap' }}>
          2024310748 안소윤
        </h2>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', marginTop: '20px' }}>
        {/* Left: Process Variables Setup Panel */}
        <div style={{ flex: 1, padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
          <h3>Process Variables (Design Exploration)</h3>
          <div style={{ marginBottom: '15px' }}>
            <label>Nozzle Radius (r₀): {radius} μm</label><br/>
            <input type="range" min="10" max="100" value={radius} onChange={(e) => setRadius(Number(e.target.value))} style={{width: '100%'}}/>
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>Ejection Velocity (U): {velocity} m/s</label><br/>
            <input type="range" min="0.5" max="5.0" step="0.1" value={velocity} onChange={(e) => setVelocity(Number(e.target.value))} style={{width: '100%'}}/>
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label>Surface Tension (γ): {surfaceTension} N/m</label><br/>
            <input type="range" min="0.01" max="0.07" step="0.01" value={surfaceTension} onChange={(e) => setSurfaceTension(Number(e.target.value))} style={{width: '100%'}}/>
          </div>
        </div>

        {/* Right: Process Design Insight Panel */}
        <div style={{ flex: 1, padding: '20px', border: '1px solid #0056b3', borderRadius: '8px', backgroundColor: '#f0f8ff' }}>
          <h3 style={{ color: '#0056b3' }}>Process Design Insight</h3>
          <p>Maximum Growth Rate (ω_max): <strong>{result.maxOmega.toFixed(2)} s⁻¹</strong></p>
          <p>Most Unstable Wavenumber (k·r₀): <strong>{result.maxK.toFixed(2)}</strong></p>
          <hr style={{ borderColor: '#b3d4fc' }}/>
          <p>Estimated Jet Breakup Time: <strong>{(result.t_breakup * 1000).toFixed(2)} ms</strong></p>
          <div style={{ backgroundColor: '#ffe6e6', padding: '10px', borderRadius: '5px', marginTop: '10px' }}>
            <h4 style={{ color: '#cc0000', margin: '0 0 5px 0' }}>Safe Standoff Distance (L_breakup)</h4>
            <p style={{ margin: 0, fontSize: '1.2em', fontWeight: 'bold', color: '#cc0000' }}>
              Within {result.l_breakup.toFixed(2)} mm
            </p>
          </div>
          <p style={{ fontSize: '0.85em', color: '#555', marginTop: '10px' }}>
            * Fab Engineer Recommendation: The distance between the nozzle and the substrate must be kept shorter than the value above to prevent defects caused by premature droplet breakup.
          </p>
        </div>
      </div>

      {/* Bottom: Validation View (Growth Rate Spectrum Chart) */}
      <h3>Growth Rate Spectrum (Validation View)</h3>
      <div style={{ width: '100%', height: 400, border: '1px solid #eee', padding: '20px', borderRadius: '8px' }}>
        <ResponsiveContainer>
          <LineChart data={result.data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="kr0" label={{ value: 'Dimensionless Wavenumber (k·r₀)', position: 'insideBottom', offset: -10 }} />
            <YAxis label={{ value: 'Growth Rate ω (s⁻¹)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Line type="monotone" dataKey="omega" stroke="#0056b3" dot={false} strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default App;