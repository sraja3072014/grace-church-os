// src/components/mobile/MobileAttendanceCheckIn.jsx
import React, { useState, useEffect } from 'react';
import { getCachedChurchSettings } from '../../utils/settingsSyncEngine';

function getDistanceFromChurch(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function MobileAttendanceCheckIn({ memberId }) {
  const [coords, setCoords] = useState(null);
  const [status, setStatus] = useState('Detecting location...');
  const settings = getCachedChurchSettings();
  const campus = settings.geofence_config.campuses[0];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setStatus('GPS unavailable')
      );
    }
  }, []);

  const distance = coords && campus ? getDistanceFromChurch(coords.lat, coords.lng, campus.lat, campus.lng) : null;
  const isAllowed = distance !== null && distance <= settings.geofence_config.radiusMeters;

  return (
    <div className="p-6 bg-slate-900 rounded-3xl border border-white/10 text-center">
      <h2 className="text-white font-bold mb-2">Sunday Attendance</h2>
      {distance !== null ? (
        <div className="space-y-4">
          <div className={isAllowed ? 'text-emerald-400' : 'text-rose-400'}>
            {isAllowed ? 'You are inside Grace Church Campus' : 'You are outside the campus'}
            <p className="text-xs">{Math.round(distance)}m away</p>
          </div>
          {isAllowed && (
            <button className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold">
              Check In for Service
            </button>
          )}
        </div>
      ) : <p className="text-slate-500">{status}</p>}
    </div>
  );
}
