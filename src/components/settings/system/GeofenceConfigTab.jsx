// src/components/settings/system/GeofenceConfigTab.jsx
import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Save, Target, Navigation, Check } from 'lucide-react';
import { getCachedChurchSettings, saveChurchSettings } from '../../../utils/settingsSyncEngine';

export default function GeofenceConfigTab() {
  const [config, setConfig] = useState(getCachedChurchSettings().geofence_config);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await saveChurchSettings({ geofence_config: config }, 'ADMIN');
    setIsSaving(false);
  };

  const handleCaptureLocation = (campusId) => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setConfig({
        ...config,
        campuses: config.campuses.map(c => c.id === campusId ? { ...c, lat: pos.coords.latitude, lng: pos.coords.longitude } : c)
      });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Target className="text-cyan-400" /> Geofence Configuration
        </h3>
        <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      
      <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={config.enabled} onChange={(e) => setConfig({...config, enabled: e.target.checked})} />
            Enable GPS Attendance
          </label>
        </div>

        <div>
          <label className="text-[10px] text-slate-400 block uppercase">Radius (meters)</label>
          <input type="range" min="25" max="500" value={config.radiusMeters} onChange={(e) => setConfig({...config, radiusMeters: parseInt(e.target.value)})} className="w-full" />
          <span className="text-sm font-mono text-cyan-400">{config.radiusMeters}m</span>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase">Campuses</h4>
          {config.campuses.map((campus, idx) => (
            <div key={campus.id} className="grid grid-cols-4 gap-2 items-center bg-slate-950 p-3 rounded-xl border border-white/5">
              <input value={campus.name} onChange={(e) => {
                const newCampuses = [...config.campuses];
                newCampuses[idx].name = e.target.value;
                setConfig({...config, campuses: newCampuses});
              }} className="bg-transparent text-xs text-white" />
              <div className="text-[10px] text-slate-500 font-mono col-span-2">
                {campus.lat.toFixed(4)}, {campus.lng.toFixed(4)}
              </div>
              <button onClick={() => handleCaptureLocation(campus.id)} className="text-cyan-400 hover:text-cyan-300">
                <Navigation size={14} />
              </button>
            </div>
          ))}
          <button onClick={() => setConfig({...config, campuses: [...config.campuses, { id: Math.random().toString(), name: 'New Campus', lat: 0, lng: 0 }]})} className="w-full text-xs text-cyan-300 flex items-center justify-center gap-2 p-2 border border-dashed border-cyan-400/30 rounded-xl">
            <Plus size={14} /> Add Campus
          </button>
        </div>
      </div>
    </div>
  );
}
