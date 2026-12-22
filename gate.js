(() => { let ok = false; try {
  const d = JSON.parse(localStorage.getItem('weGogym_db'));
  ok = !!d && !!d.profile && (!!localStorage.getItem('weGogym_athlete') || d.profile.name !== 'Athlete' || !!d.workouts?.length || !!d.measurements?.length);
} catch (_) {} if (!ok) location.replace('index.html'); })();
