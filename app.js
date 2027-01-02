/*************************************************************************
     * 1. PWA INSTALLATION SETUP
     * Uses persistent manifest, service worker, and PNG icons so browsers can
     * expose a real Install App option instead of only showing instructions.
     *************************************************************************/
    let deferredInstallPrompt = null;

    function isRunningStandalone() {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    }

    function updateInstallControls() {
      const installed = isRunningStandalone();
      document.querySelectorAll('[data-install-button]').forEach(button => {
        button.disabled = installed;
        button.setAttribute('aria-disabled', String(installed));
        button.title = installed ? 'bodYBhai is already installed' : 'Install bodYBhai App';
        const label = button.querySelector('[data-install-label]');
        if (label) label.textContent = installed ? 'Installed' : 'Install App';
      });
      renderBackupPreview();
    }

    (function initPWA() {
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('./service-worker.js', { scope: './' }).catch(err => {
            console.info('Offline mode will be available after deployment over HTTPS.', err);
          });
        });
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        updateInstallControls();
      });

      window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        updateInstallControls();
        showToast('bodYBhai is installed and ready to launch from your device.', 'success');
      });
    })();

    // Direct install only: tapping Install App fires the browser installer
    // immediately — no in-app popup or instructions modal.
    async function triggerInstallPWA() {
      if (isRunningStandalone()) {
        showToast('bodYBhai is already installed on this device.', 'info');
        return;
      }

      if (deferredInstallPrompt) {
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === 'accepted') showToast('bodYBhai is installing…', 'success');
        else showToast('Install cancelled. Tap Install App anytime to try again.', 'info');
        updateInstallControls();
        return;
      }

      // The browser has not offered an install prompt, and a page cannot force one.
      showToast(await installHelpMessage(), 'info');
    }

    async function installHelpMessage() {
      try {
        const apps = await navigator.getInstalledRelatedApps?.();
        if (apps?.length) return 'bodYBhai is already installed. Open it from your apps or home screen.';
      } catch (_) { /* not supported in this browser */ }

      const ua = navigator.userAgent;
      const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      if (isIOS) return 'To install: tap Share, then "Add to Home Screen".';
      if (/FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua)) return 'This in-app browser cannot install apps. Open the link in Chrome.';
      if (/Firefox\//.test(ua)) return 'This button does not work in Firefox. Open the site in Chrome or Edge to install.';
      const isChromium = /Chrome\/|Edg\//.test(ua);
      if (!isChromium && /Safari\//.test(ua)) return 'To install in Safari: File, then "Add to Dock".';
      if (/Android/.test(ua)) return 'Open the browser menu (⋮) and tap "Install app" or "Add to Home screen".';
      return 'Click the install icon in the address bar. No icon usually means bodYBhai is already installed.';
    }

    // Replace this one value when the GitHub repository is ready to publish.
    const GITHUB_REPOSITORY_URL = 'https://github.com/mohit0171';

    function openGitHubRepo() {
      window.open(GITHUB_REPOSITORY_URL, '_blank', 'noopener,noreferrer');
    }

    /*************************************************************************
     * 2. COMPREHENSIVE EXERCISE DATABASE (77 Exercises, goal-tagged, 10 Categories, 8 Gear)
     *************************************************************************/
    const EXERCISE_CATEGORIES = ['All', 'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Abs', 'Forearms', 'Cardio', 'Calisthenics'];
const CATEGORY_EMOJIS = {
  All: '📋',
  Chest: '🏋️',
  Back: '🦾',
  Shoulders: '💪',
  Biceps: '💪',
  Triceps: '💪',
  Legs: '🦵',
  Abs: '🏃',
  Forearms: '💪',
  Cardio: '🏃‍♂️',
  Calisthenics: '🤸'
};
    const EQUIPMENT_TYPES = ['Dumbbells', 'Barbell', 'Cable Machine', 'Smith Machine', 'Resistance Bands', 'Bodyweight', 'Machines', 'Kettlebells'];

    const EXERCISE_DB = [
      // CHEST
      { id: 'ex_bench_press', videoId: 'gBZkSn-zsD0', steps: ['Lie on the bench with eyes under the bar and feet flat on the floor.', 'Grip the bar slightly wider than shoulder-width and unrack with straight arms.', 'Lower the bar to mid-chest with elbows at about 45 degrees.', 'Pause briefly on the chest without bouncing.', 'Press up and slightly back toward your eyes until arms lock out.'], goals: ['Strength', 'Muscle Growth'], name: 'Barbell Bench Press', category: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Pectoralis Major', secondary: 'Anterior Deltoid, Triceps', setsReps: '4 sets × 6–10 reps', instructions: 'Retract shoulder blades onto the bench, lower bar under control to mid-chest, and press explosively without bouncing.', mistakes: 'Flaring elbows to 90 degrees or lifting hips off the bench.' },
      { id: 'ex_incline_db_press', steps: ['Set the bench to about 30 degrees and sit back with dumbbells on your thighs.', 'Kick the dumbbells up to shoulder height, palms facing forward.', 'Lower slowly until you feel a stretch across the upper chest.', 'Press up and slightly together over the upper chest.', 'Keep wrists stacked over elbows throughout.'], goals: ['Muscle Growth'], name: 'Incline Dumbbell Press', category: 'Chest', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Upper Pectorals', secondary: 'Front Delts, Triceps', setsReps: '3 sets × 8–12 reps', instructions: 'Set bench to 30 degrees. Press dumbbells up and slightly inward while keeping wrists stacked over elbows.', mistakes: 'Setting bench angle too steep (45°+), shifting load to shoulders.' },
      { id: 'ex_cable_fly', steps: ['Set the pulleys at about shoulder height and grab a handle in each hand.', 'Step forward into a staggered stance with a slight bend in the elbows.', 'Bring the handles together in front of your chest in a wide arc.', 'Pause for a second with a squeeze in the chest.', 'Open the arms back out slowly until you feel a stretch.'], goals: ['Muscle Growth'], name: 'Standing Cable Chest Fly', category: 'Chest', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Inner & Mid Chest', secondary: 'Anterior Deltoid', setsReps: '3 sets × 12–15 reps', instructions: 'Step forward with a staggered stance, keep a slight bend in elbows, and bring handles together in a hugging arc.', mistakes: 'Turning the fly into a press by bending elbows excessively.' },
      { id: 'ex_smith_incline', steps: ['Set the bench at an incline inside the Smith machine, bar aligned with your upper chest.', 'Unrack the bar with arms straight, over your chest.', 'Lower the bar to the clavicle line under control.', 'Press up along the fixed bar path until your arms lock out.', 'Keep feet planted and your back on the pad.'], goals: ['Muscle Growth', 'Strength'], name: 'Smith Machine Incline Press', category: 'Chest', equipment: 'Smith Machine', difficulty: 'Beginner', target: 'Upper Chest', secondary: 'Triceps, Front Delts', setsReps: '3 sets × 8–12 reps', instructions: 'Align upper chest with the bar path. Unrack, lower to clavicle line, and drive smoothly upward.', mistakes: 'Positioning bench too far forward or backward relative to bar.' },
      // BACK
      { id: 'ex_barbell_row', steps: ['Stand with feet hip-width and grip the bar just outside the knees.', 'Hinge forward to about 45 degrees with a flat back and braced core.', 'Pull the bar to your lower ribs, driving the elbows back.', 'Squeeze the shoulder blades together at the top.', 'Lower the bar with control until arms are straight.'], goals: ['Strength', 'Muscle Growth'], name: 'Bent-Over Barbell Row', category: 'Back', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Latissimus Dorsi & Rhomboids', secondary: 'Rear Delts, Biceps, Erectors', setsReps: '4 sets × 8–10 reps', instructions: 'Hinge at hips to ~45°, brace core, and row barbell toward lower sternum while squeezing shoulder blades.', mistakes: 'Using excessive lower-back momentum to heave the weight.' },
      { id: 'ex_lat_pulldown', steps: ['Sit with thighs under the pads and grip the bar wider than shoulders.', 'Lean back slightly and pull your shoulders down first.', 'Pull the bar to your upper chest, driving elbows toward the floor.', 'Pause briefly with the chest up.', 'Let the bar rise slowly until your arms are almost straight.'], goals: ['Muscle Growth', 'Endurance'], name: 'Wide-Grip Lat Pulldown', category: 'Back', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Latissimus Dorsi', secondary: 'Biceps, Teres Major', setsReps: '3 sets × 10–12 reps', instructions: 'Grip bar slightly wider than shoulders, depress scapulae, and pull bar to upper chest with elbows driving down.', mistakes: 'Leaning all the way back horizontally or pulling behind the neck.' },
      { id: 'ex_single_db_row', steps: ['Place one knee and hand on a bench, with the other foot on the floor.', 'Hold a dumbbell in the free hand with the arm hanging straight.', 'Pull the dumbbell toward your hip, keeping the elbow close to your body.', 'Squeeze the lat at the top without twisting the torso.', 'Lower under control, then complete all reps before switching sides.'], goals: ['Muscle Growth'], name: 'Single-Arm Dumbbell Row', category: 'Back', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Lats & Mid-Back', secondary: 'Biceps, Rear Delts', setsReps: '3 sets × 10–12 reps/side', instructions: 'Support one hand on a bench, keep spine neutral, and pull dumbbell toward your hip pocket.', mistakes: 'Twisting the torso upward at the top of each rep.' },
      { id: 'ex_pullups', steps: ['Grip the bar slightly wider than shoulders, palms facing away.', 'Start from a full dead hang with shoulders engaged.', 'Pull your chest toward the bar, leading with the elbows.', 'Pass the chin over the bar, then pause.', 'Lower slowly until your arms are fully straight.'], goals: ['Strength', 'Calisthenics'], name: 'Strict Pull-Ups', category: 'Back', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Latissimus Dorsi', secondary: 'Biceps, Core, Forearms', setsReps: '4 sets × 6–12 reps', instructions: 'Start from a dead hang, engage lats, and pull until chin clears the bar without kipping.', mistakes: 'Half-reps at the top without extending arms fully at the bottom.' },
      // SHOULDERS
      { id: 'ex_ohp', steps: ['Set the bar at collarbone height with hands just outside shoulders.', 'Brace your abs and squeeze your glutes before pressing.', 'Press straight up, moving your head back slightly to clear your face.', 'Lock out overhead with the bar over mid-foot.', 'Lower under control back to the collarbones.'], goals: ['Strength', 'Muscle Growth'], name: 'Standing Overhead Barbell Press', category: 'Shoulders', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Anterior & Lateral Deltoids', secondary: 'Triceps, Upper Traps, Core', setsReps: '4 sets × 6–8 reps', instructions: 'Brace glutes and abs, press barbell vertically past your face, and lock out directly over mid-foot.', mistakes: 'Overarching the lumbar spine as weight goes overhead.' },
      { id: 'ex_db_lateral_raise', steps: ['Stand tall with dumbbells at your sides and a slight elbow bend.', 'Raise both arms out to the sides, leading with the elbows.', 'Stop when your arms are about parallel to the floor.', 'Lower slowly over about three seconds.', 'Keep the torso still and avoid shrugging.'], goals: ['Muscle Growth'], name: 'Dumbbell Lateral Raise', category: 'Shoulders', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Lateral Deltoid', secondary: 'Upper Trapezius', setsReps: '4 sets × 12–15 reps', instructions: 'Raise dumbbells out to sides with soft elbows until arms are parallel to floor; lower slowly.', mistakes: 'Swinging torso or shrugging traps up toward ears.' },
      { id: 'ex_face_pull', steps: ['Set the rope at about forehead height on a cable pulley.', 'Grip the rope with palms down and step back to create tension.', 'Pull the rope toward your face, spreading the ends apart.', 'Rotate the hands outward so the thumbs point back at the finish.', 'Return slowly to full arm extension.'], goals: ['Muscle Growth', 'Endurance'], name: 'Cable Rope Face Pull', category: 'Shoulders', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Rear Deltoids & Rotator Cuff', secondary: 'Rhomboids, Mid Traps', setsReps: '3 sets × 15–20 reps', instructions: 'Set pulley to eye level, pull rope toward forehead while externally rotating thumbs backward.', mistakes: 'Pulling with biceps and letting elbows drop below wrists.' },
      { id: 'ex_band_pull_apart', steps: ['Hold a band in front of you at shoulder height with arms straight.', 'Keep a light grip and a tall posture.', 'Pull the band apart by moving your hands out toward your sides.', 'Stop when the band touches your chest.', 'Return slowly without letting the arms drop.'], goals: ['Endurance', 'Muscle Growth'], name: 'Resistance Band Pull-Apart', category: 'Shoulders', equipment: 'Resistance Bands', difficulty: 'Beginner', target: 'Posterior Deltoids', secondary: 'Rhomboids, Trapezius', setsReps: '3 sets × 15–20 reps', instructions: 'Hold band at shoulder height with straight arms and pull apart until band touches chest.', mistakes: 'Hyperextending lower back or bending elbows.' },
      // BICEPS
      { id: 'ex_barbell_curl', steps: ['Stand with feet hip-width and grip the bar shoulder-width, palms up.', 'Keep your elbows pinned to your sides.', 'Curl the bar up until your forearms are near vertical.', 'Squeeze the biceps at the top for a moment.', 'Lower slowly until your elbows are fully straight.'], goals: ['Muscle Growth', 'Strength'], name: 'EZ / Barbell Biceps Curl', category: 'Biceps', equipment: 'Barbell', difficulty: 'Beginner', target: 'Biceps Brachii', secondary: 'Brachialis, Forearms', setsReps: '3 sets × 8–12 reps', instructions: 'Pin elbows to ribs and curl bar smoothly through full range of motion without swinging.', mistakes: 'Driving elbows forward at the top to cheat the load.' },
      { id: 'ex_incline_db_curl', steps: ['Sit on a 45-degree incline bench with dumbbells hanging straight down.', 'Let your upper arms rest back so the elbows point behind you.', 'Curl the dumbbells up without moving your upper arms forward.', 'Squeeze at the top, then lower with control.', 'Feel a full stretch at the bottom of each rep.'], goals: ['Muscle Growth'], name: 'Incline Dumbbell Curl', category: 'Biceps', equipment: 'Dumbbells', difficulty: 'Intermediate', target: 'Biceps Long Head', secondary: 'Brachialis', setsReps: '3 sets × 10–12 reps', instructions: 'Sit on a 45° incline bench letting arms hang behind torso for a deep stretch before curling.', mistakes: 'Lifting shoulders forward off the incline pad.' },
      { id: 'ex_cable_hammer_curl', steps: ['Attach a rope to a low pulley and grip it with palms facing each other.', 'Stand tall with elbows pinned at your sides.', 'Curl the rope toward your shoulders, keeping the grip neutral.', 'Pause briefly at the top.', 'Lower slowly, keeping constant tension on the cable.'], goals: ['Muscle Growth', 'Endurance'], name: 'Cable Rope Hammer Curl', category: 'Biceps', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Brachialis & Brachioradialis', secondary: 'Biceps Brachii', setsReps: '3 sets × 12–15 reps', instructions: 'Use neutral grip on rope attachment, keep constant cable tension, and curl toward shoulders.', mistakes: 'Letting weight stack slam between reps.' },
      // TRICEPS
      { id: 'ex_cable_pushdown', steps: ['Attach a straight bar or rope to a high pulley and grip it about shoulder-width.', 'Stand with elbows tucked at your sides and a slight forward lean.', 'Push the bar down until your arms are fully extended.', 'Squeeze the triceps at the bottom.', 'Let the bar rise slowly until your forearms are at about 90 degrees.'], goals: ['Muscle Growth', 'Endurance'], name: 'Cable Triceps Pushdown', category: 'Triceps', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Triceps Lateral & Medial Heads', secondary: 'Anconeus', setsReps: '3 sets × 12–15 reps', instructions: 'Tuck elbows tightly to sides, extend forearms fully downward, and control the return to 90°.', mistakes: 'Letting elbows drift forward or leaning over the bar.' },
      { id: 'ex_skullcrusher', steps: ['Lie on a flat bench holding dumbbells above your chest, palms facing each other.', 'Keep upper arms vertical and still.', 'Bend the elbows to lower the weights toward your temples.', 'Extend back up to the starting position.', 'Keep the elbows pointed toward the ceiling throughout.'], goals: ['Muscle Growth', 'Strength'], name: 'Lying Dumbbell Skullcrushers', category: 'Triceps', equipment: 'Dumbbells', difficulty: 'Intermediate', target: 'Triceps Long Head', secondary: 'Lateral Head', setsReps: '3 sets × 10–12 reps', instructions: 'Lower dumbbells beside temples by hinging only at the elbows, then extend back to lockout.', mistakes: 'Flaring elbows wide outward during extension.' },
      { id: 'ex_bench_dips', steps: ['Grip the parallel bars and lift yourself with arms straight.', 'Lean slightly forward to emphasize the triceps.', 'Lower until your elbows reach about 90 degrees.', 'Press back up to full lockout.', 'Keep your shoulders down and away from your ears.'], goals: ['Strength', 'Calisthenics', 'Muscle Growth'], name: 'Weighted / Bodyweight Dips', category: 'Triceps', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Triceps Brachii', secondary: 'Lower Chest, Front Delts', setsReps: '3 sets × 8–15 reps', instructions: 'Keep torso upright on parallel bars, lower until elbows reach 90°, and press back up.', mistakes: 'Dipping too deep with rounded shoulders.' },
      // LEGS
      { id: 'ex_back_squat', steps: ['Set the bar on your upper back and unrack with a tight grip.', 'Take two or three steps back and set feet shoulder-width apart.', 'Brace your core, then sit hips down and back until thighs are at least parallel.', 'Drive up through mid-foot while keeping your chest tall.', 'Lock out your hips and knees at the top.'], goals: ['Strength', 'Muscle Growth'], name: 'Barbell Back Squat', category: 'Legs', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Quadriceps & Glutes', secondary: 'Hamstrings, Adductors, Core', setsReps: '4 sets × 6–10 reps', instructions: 'Brace core, sit hips back and down until thighs reach at least parallel, and drive through mid-foot.', mistakes: 'Knees caving inward (valgus) or heels lifting off the floor.' },
      { id: 'ex_rdl', steps: ['Hold the bar at hip height with an overhand grip and feet hip-width apart.', 'Soften the knees slightly and keep the bar close to your legs.', 'Push the hips straight back until you feel a stretch in the hamstrings.', 'Keep a flat back and lower the bar to about mid-shin.', 'Drive the hips forward to stand tall.'], goals: ['Strength', 'Muscle Growth'], name: 'Romanian Deadlift (RDL)', category: 'Legs', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Hamstrings & Glutes', secondary: 'Spinal Erectors, Forearms', setsReps: '3 sets × 8–10 reps', instructions: 'Unlock knees slightly, push hips straight back keeping bar against thighs until deep hamstring stretch.', mistakes: 'Rounding the upper or lower back at bottom range.' },
      { id: 'ex_leg_press', steps: ['Sit with your back flat on the pad and feet shoulder-width on the platform.', 'Release the safety and lower the sled with control.', 'Stop when knees are about 90 degrees, without lifting your lower back off the pad.', 'Press through your whole foot back to near lockout.', 'Keep knees soft at the top and avoid locking them hard.'], goals: ['Muscle Growth', 'Strength'], name: '45-Degree Machine Leg Press', category: 'Legs', equipment: 'Machines', difficulty: 'Beginner', target: 'Quadriceps', secondary: 'Glutes, Hamstrings', setsReps: '3 sets × 10–15 reps', instructions: 'Place feet shoulder-width on sled, lower until knees reach 90° without tailbone curling off pad.', mistakes: 'Locking knees violently at the top of the press.' },
      { id: 'ex_kb_goblet_squat', steps: ['Hold a kettlebell by the horns at your chest.', 'Stand with feet slightly wider than hip-width and toes turned out a little.', 'Squat down between your knees while keeping your chest up.', 'Pause briefly at the bottom.', 'Drive up through your feet to stand.'], goals: ['Fat Loss', 'Endurance'], name: 'Kettlebell Goblet Squat', category: 'Legs', equipment: 'Kettlebells', difficulty: 'Beginner', target: 'Quadriceps & Core', secondary: 'Glutes, Upper Back', setsReps: '3 sets × 12–15 reps', instructions: 'Hold kettlebell close to sternum, keep torso upright, and squat between your knees.', mistakes: 'Letting the kettlebell pull your chest forward.' },
      { id: 'ex_smith_split_squat', steps: ['Place one foot on the bench behind you and the other a comfortable stride forward.', 'Unrack the bar and set it across your upper back.', 'Lower straight down until the front thigh is near parallel.', 'Drive through the front heel to return up.', 'Complete reps on one leg before switching.'], goals: ['Muscle Growth', 'Strength'], name: 'Smith Machine Bulgarian Split Squat', category: 'Legs', equipment: 'Smith Machine', difficulty: 'Intermediate', target: 'Quads & Glutes (Unilateral)', secondary: 'Core Stabilizers', setsReps: '3 sets × 8–12 reps/leg', instructions: 'Elevate rear foot on bench behind you, descend vertically, and drive through front heel.', mistakes: 'Standing too close to the bench causing heel lift.' },
      // ABS
      { id: 'ex_hanging_leg_raise', steps: ['Hang from a bar with an overhand grip and shoulders engaged.', 'Brace the core and keep the legs straight or the knees bent.', 'Curl the pelvis up toward your ribs.', 'Lower the legs slowly without swinging.', 'Repeat for the target reps with control.'], goals: ['Strength', 'Calisthenics'], name: 'Hanging Knee / Leg Raise', category: 'Abs', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Lower Rectus Abdominis', secondary: 'Hip Flexors, Forearms', setsReps: '3 sets × 10–15 reps', instructions: 'Curl pelvis upward toward ribs rather than merely swinging straight legs.', mistakes: 'Using momentum to swing back and forth.' },
      { id: 'ex_cable_crunch', steps: ['Kneel facing a high pulley and hold the rope beside your head.', 'Keep your hips still and sit back on your heels at the start.', 'Crunch your ribs down toward your hips by flexing the spine.', 'Pause briefly with the abs fully contracted.', 'Return slowly to the start.'], goals: ['Muscle Growth'], name: 'Kneeling Cable Rope Crunch', category: 'Abs', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Rectus Abdominis', secondary: 'Obliques', setsReps: '3 sets × 12–15 reps', instructions: 'Hold rope beside head, lock hips stationary, and flex spine downward toward thighs.', mistakes: 'Sitting hips back onto heels instead of flexing the spine.' },
      { id: 'ex_plank', steps: ['Lie face down and set your elbows under your shoulders.', 'Tuck the pelvis and squeeze your glutes and quads.', 'Pull your elbows toward your toes while keeping the body in one line.', 'Hold while breathing steadily.', 'Stop when form breaks and the hips sag.'], goals: ['Endurance', 'Calisthenics'], name: 'RKC Hollow Body Plank', category: 'Abs', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Transverse Abdominis', secondary: 'Glutes, Shoulders', setsReps: '3 sets × 45–60 sec', instructions: 'Tuck pelvis posteriorly, squeeze glutes and quads hard, and pull elbows toward toes.', mistakes: 'Letting hips sag toward the floor.' },
      // FOREARMS
      { id: 'ex_wrist_curl', steps: ['Sit on a bench with forearms resting on your thighs, palms up.', 'Let the bar roll down to your fingertips.', 'Curl the wrists up as high as possible.', 'Pause briefly at the top.', 'Lower slowly, keeping the forearms still.'], goals: ['Muscle Growth'], name: 'Seated Barbell Wrist Curl', category: 'Forearms', equipment: 'Barbell', difficulty: 'Beginner', target: 'Wrist Flexors', secondary: 'Grip Strength', setsReps: '3 sets × 15–20 reps', instructions: 'Rest forearms on thighs with palms up, roll bar to fingertips, and curl wrists upward.', mistakes: 'Lifting forearms off thighs during the curl.' },
      { id: 'ex_farmers_carry', steps: ['Pick up heavy dumbbells from the floor beside your legs.', 'Stand tall with shoulders packed down and back.', 'Walk briskly with short, controlled steps.', 'Keep the core tight and the torso upright.', 'Set the weights down under control at the end of each set.'], goals: ['Strength', 'Endurance', 'Fat Loss'], name: 'Heavy Dumbbell Farmer’s Carry', category: 'Forearms', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Forearm Flexors & Grip', secondary: 'Traps, Core, Calves', setsReps: '4 sets × 30–40 meters', instructions: 'Pick up heavy dumbbells, stand tall with shoulders packed down, and walk briskly with tight core.', mistakes: 'Hunching shoulders forward or taking sloppy steps.' },
      // CARDIO
      { id: 'ex_kb_swing', steps: ['Stand with feet slightly wider than shoulder-width, kettlebell a foot in front.', 'Hinge at the hips and swing the bell back between your legs.', 'Snap the hips forward to float the bell to chest height.', 'Let the bell fall back into the hinge and repeat without squatting.', 'Keep your arms loose so they act only as ropes.'], goals: ['Fat Loss', 'Endurance', 'Strength'], name: 'Russian Kettlebell Swing', category: 'Cardio', equipment: 'Kettlebells', difficulty: 'Intermediate', target: 'Posterior Chain & Conditioning', secondary: 'Glutes, Hamstrings, Core', setsReps: '4 sets × 20 reps', instructions: 'Explosively snap hips forward to float kettlebell to chest height; let arms act only as ropes.', mistakes: 'Squatting the swing or lifting with shoulders.' },
      { id: 'ex_rowing_erg', steps: ['Sit on the rower with feet strapped in and knees bent.', 'Start the drive by pushing through the legs first.', 'As the legs finish, lean the torso back slightly, then pull the handle to the ribs.', 'Reverse the sequence on the recovery: arms, torso, then knees.', 'Keep a steady rhythm and breathe continuously.'], goals: ['Endurance', 'Fat Loss'], name: 'Rowing Machine Intervals', category: 'Cardio', equipment: 'Machines', difficulty: 'Beginner', target: 'Quadriceps & Cardiovascular Endurance', secondary: 'Legs, Back, Arms', setsReps: '5 rounds × 250m sprint', instructions: 'Drive with legs first (60%), hinge torso (20%), and finish with arm pull (20%).', mistakes: 'Pulling with arms before legs finish driving.' },
      // CALISTHENICS
      { id: 'ex_pushups', steps: ['Set your hands just wider than shoulders in a high plank.', 'Keep head, hips and heels in one straight line.', 'Lower your chest to the floor over about two seconds.', 'Press back up with elbows at about 45 degrees to the body.', 'Keep the core braced and avoid letting the hips sag.'], goals: ['Calisthenics', 'Endurance', 'Fat Loss'], name: 'Tempo Deficit Push-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Pectorals & Core', secondary: 'Triceps, Front Delts', setsReps: '3 sets × 12–20 reps', instructions: 'Maintain a rigid plank line from head to heels, lower chest to floor in 2 seconds, and press.', mistakes: 'Flaring elbows out or letting lower back dip.' },
      { id: 'ex_muscle_up_prog', steps: ['Start from a dead hang with a tight, hollow body position.', 'Pull explosively and drive the elbows down and back.', 'Bring your lower chest toward the bar.', 'Lower under control back to a full hang.', 'Build up with strict pull-ups and negatives before attempting it.'], goals: ['Calisthenics', 'Strength'], name: 'Explosive Chest-to-Bar Pull-Up', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Advanced', target: 'Lats & Explosive Power', secondary: 'Biceps, Rear Delts, Abs', setsReps: '4 sets × 4–6 reps', instructions: 'Initiate with a tight hollow body pull, accelerating elbows down to bring lower chest to bar.', mistakes: 'Losing hollow body tension into an arched swing.' },
      { id: 'ex_deadlift', steps: ['Stand with the bar over mid-foot and grip just outside the knees.', 'Hinge down, flatten the back and take the slack out of the bar.', 'Brace, then push the floor away with your legs.', 'Keep the bar close to your legs as you stand tall.', 'Lower by pushing the hips back and returning the bar to the floor.'], goals: ['Strength'], name: 'Conventional Barbell Deadlift', category: 'Legs', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Hamstrings & Glutes', secondary: 'Erectors, Lats, Traps, Forearms', setsReps: '4 sets × 3–5 reps', instructions: 'Bar over mid-foot, grip just outside the knees, brace hard, then push the floor away while the bar stays close to your shins.', mistakes: 'Jerking the bar off the floor or rounding the lower back under load.' },
      { id: 'ex_close_grip_bench', steps: ['Lie under the bar with hands just inside shoulder-width.', 'Unrack and lower the bar to the lower chest with elbows tucked.', 'Pause briefly without bouncing.', 'Press up while keeping elbows close to your body.', 'Lock out and repeat.'], goals: ['Strength', 'Muscle Growth'], name: 'Close-Grip Barbell Bench Press', category: 'Triceps', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Triceps Brachii', secondary: 'Pectorals, Front Delts', setsReps: '4 sets × 6–8 reps', instructions: 'Hands about shoulder-width apart, elbows tucked toward your sides, lower to the lower chest and press to lockout.', mistakes: 'Grip so narrow that wrists bend back under load.' },
      { id: 'ex_front_squat', steps: ['Rest the bar on your front shoulders with elbows high.', 'Stand with feet shoulder-width and toes slightly out.', 'Squat straight down while keeping elbows up and chest tall.', 'Drive back up through mid-foot.', 'Re-rack the bar carefully when the set is done.'], goals: ['Strength'], name: 'Barbell Front Squat', category: 'Legs', equipment: 'Barbell', difficulty: 'Advanced', target: 'Quadriceps & Core', secondary: 'Glutes, Erectors, Upper Back', setsReps: '4 sets × 5–6 reps', instructions: 'Bar rests on front delts with elbows high. Keep chest tall and sit straight down between your feet.', mistakes: 'Elbows dropping, letting the chest collapse forward at the bottom.' },
      { id: 'ex_pendlay_row', steps: ['Set the bar on the floor and hinge until your torso is near parallel.', 'Pull the bar explosively to your lower ribs.', 'Lower the bar back to the floor on every rep.', 'Keep your back flat and hips stable throughout.', 'Reset fully between reps.'], goals: ['Strength'], name: 'Pendlay Row', category: 'Back', equipment: 'Barbell', difficulty: 'Intermediate', target: 'Lats & Upper Back', secondary: 'Erectors, Biceps, Rear Delts', setsReps: '4 sets × 5–6 reps', instructions: 'Torso parallel to floor, bar on the ground each rep. Explode the bar to the lower ribs and return it to the floor.', mistakes: 'Standing up mid-rep or bouncing the bar off the floor.' },
      { id: 'ex_db_shoulder_press', steps: ['Sit on a bench with back support and dumbbells at shoulder height.', 'Press the weights overhead until your arms are straight.', 'Keep the dumbbells over your shoulders at the top.', 'Lower under control to ear level.', 'Avoid arching the lower back.'], goals: ['Muscle Growth', 'Strength'], name: 'Seated Dumbbell Shoulder Press', category: 'Shoulders', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Anterior & Lateral Deltoids', secondary: 'Triceps, Upper Traps', setsReps: '3 sets × 8–12 reps', instructions: 'Sit tall with back support, press dumbbells overhead in a slight arc, and lower to ear level under control.', mistakes: 'Arching the lower back to push the weight up.' },
      { id: 'ex_kb_clean_press', steps: ['Start with the kettlebell between your feet and hinge to grip it.', 'Swing the bell up and catch it in the rack position on your forearm.', 'Stand tall with the bell close to the shoulder and glutes engaged.', 'Press overhead until the arm is locked.', 'Lower to the rack position, then back to the floor.'], goals: ['Strength', 'Fat Loss'], name: 'Kettlebell Clean & Press', category: 'Shoulders', equipment: 'Kettlebells', difficulty: 'Intermediate', target: 'Deltoids & Full-Body Power', secondary: 'Triceps, Glutes, Core', setsReps: '3 sets × 6–8 reps/side', instructions: 'Swing the bell to the rack position on the shoulder, then press overhead with a locked, braced torso.', mistakes: 'Slamming the bell onto the forearm instead of catching it softly.' },
      { id: 'ex_db_thruster', steps: ['Hold dumbbells at shoulder height with palms facing in.', 'Squat to depth with the torso upright.', 'Drive up through the legs and press the dumbbells overhead in one motion.', 'Lower the weights back to the shoulders as you descend into the next squat.', 'Keep the core braced throughout.'], goals: ['Fat Loss', 'Strength'], name: 'Dumbbell Thruster', category: 'Legs', equipment: 'Dumbbells', difficulty: 'Intermediate', target: 'Quadriceps & Shoulders', secondary: 'Glutes, Triceps, Core', setsReps: '3 sets × 10–12 reps', instructions: 'Hold dumbbells at shoulders, squat to depth, then drive up and press overhead in one fluid motion.', mistakes: 'Letting the heels lift or pressing before hips fully extend.' },
      { id: 'ex_hammer_curl_db', steps: ['Stand holding dumbbells at your sides with palms facing in.', 'Keep your elbows pinned to your sides.', 'Curl the dumbbells up without rotating the wrists.', 'Pause briefly at the top.', 'Lower slowly to a full stretch.'], goals: ['Muscle Growth'], name: 'Dumbbell Hammer Curl', category: 'Biceps', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Brachialis & Brachioradialis', secondary: 'Biceps Brachii, Forearms', setsReps: '3 sets × 10–12 reps', instructions: 'Hold dumbbells with palms facing in, pin elbows, and curl up without rotating the wrists.', mistakes: 'Swinging the torso to lift the weight.' },
      { id: 'ex_hip_thrust_db', steps: ['Sit with your upper back against a bench and a dumbbell across your hips.', 'Plant your feet flat, hip-width apart.', 'Drive the hips up until the torso is level with the floor.', 'Squeeze the glutes hard at the top for a second.', 'Lower slowly until the hips are just above the floor.'], goals: ['Muscle Growth', 'Strength'], name: 'Dumbbell Hip Thrust', category: 'Legs', equipment: 'Dumbbells', difficulty: 'Beginner', target: 'Glutes Maximus', secondary: 'Hamstrings, Core', setsReps: '3 sets × 10–12 reps', instructions: 'Upper back on a bench, dumbbell across hips. Drive through heels and squeeze glutes hard at the top.', mistakes: 'Hyperextending the lower back at lockout.' },
      { id: 'ex_leg_extension', steps: ['Sit with your back against the pad and the pad on your lower shins.', 'Grip the handles and align the knee with the machine pivot.', 'Extend the legs until they are straight.', 'Squeeze the quads for a second at the top.', 'Lower slowly without letting the weight drop.'], goals: ['Muscle Growth'], name: 'Seated Leg Extension', category: 'Legs', equipment: 'Machines', difficulty: 'Beginner', target: 'Quadriceps', secondary: 'Knee Stabilizers', setsReps: '3 sets × 12–15 reps', instructions: 'Align the knee with the machine pivot, extend fully, and pause briefly before lowering slowly.', mistakes: 'Using momentum or lifting the hips off the seat.' },
      { id: 'ex_lying_leg_curl', steps: ['Lie face down with the pad resting on the back of your ankles.', 'Grip the handles and keep your hips pressed into the bench.', 'Curl the heels toward your glutes.', 'Pause briefly when fully contracted.', 'Lower slowly until the legs are straight.'], goals: ['Muscle Growth'], name: 'Lying Leg Curl', category: 'Legs', equipment: 'Machines', difficulty: 'Beginner', target: 'Hamstrings', secondary: 'Calves, Glutes', setsReps: '3 sets × 10–15 reps', instructions: 'Lie face down, pad just above the heels, and curl toward the glutes while keeping the hips pressed down.', mistakes: 'Lifting the hips off the pad to cheat the rep.' },
      { id: 'ex_seated_cable_row', steps: ['Sit with feet on the platform and knees slightly bent.', 'Hold the handle with arms straight and a neutral spine.', 'Pull the handle toward your navel, squeezing the shoulder blades together.', 'Pause for a moment with the chest up.', 'Reach forward slowly until you feel a stretch.'], goals: ['Muscle Growth', 'Endurance'], name: 'Seated Cable Row', category: 'Back', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Mid-Back & Lats', secondary: 'Rhomboids, Biceps, Rear Delts', setsReps: '3 sets × 10–12 reps', instructions: 'Sit tall, pull the handle to your navel, squeeze shoulder blades together, then reach forward with control.', mistakes: 'Rocking the torso back and forth to move the load.' },
      { id: 'ex_machine_chest_press', steps: ['Adjust the seat so the handles line up with mid-chest.', 'Grip the handles and keep your back against the pad.', 'Press forward until your arms are nearly straight.', 'Pause briefly without locking the elbows hard.', 'Return slowly until you feel a chest stretch.'], goals: ['Muscle Growth', 'Strength'], name: 'Machine Chest Press', category: 'Chest', equipment: 'Machines', difficulty: 'Beginner', target: 'Mid Pectorals', secondary: 'Triceps, Front Delts', setsReps: '3 sets × 10–12 reps', instructions: 'Adjust the seat so handles line up with mid-chest. Press forward and let the chest open on the way back.', mistakes: 'Locking elbows hard at the end of each rep.' },
      { id: 'ex_pec_deck', steps: ['Sit with your back against the pad and forearms on the pads.', 'Bring the pads together in front of your chest.', 'Pause for a moment with a hard squeeze.', 'Open the arms slowly until you feel a chest stretch.', 'Keep the shoulders down and back throughout.'], goals: ['Muscle Growth'], name: 'Pec Deck Machine Fly', category: 'Chest', equipment: 'Machines', difficulty: 'Beginner', target: 'Pectoralis Major (Sternal)', secondary: 'Anterior Deltoid', setsReps: '3 sets × 12–15 reps', instructions: 'Forearms on the pads, bring them together in front of the chest, and pause for one second at peak squeeze.', mistakes: 'Letting the shoulders roll forward at the start.' },
      { id: 'ex_cable_lateral_raise', steps: ['Stand side-on to a low cable with the handle in the far hand.', 'Raise the arm out to the side to shoulder height.', 'Keep a slight elbow bend and lead with the elbow.', 'Pause briefly at the top.', 'Lower slowly across your body.'], goals: ['Muscle Growth'], name: 'Single-Arm Cable Lateral Raise', category: 'Shoulders', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Lateral Deltoid', secondary: 'Upper Trapezius', setsReps: '3 sets × 12–15 reps', instructions: 'Stand side-on to the stack, raise the handle to shoulder height with a soft elbow, and lower with control.', mistakes: 'Leaning away from the cable to swing the weight up.' },
      { id: 'ex_oh_cable_extension', steps: ['Face away from a low cable and hold the rope overhead.', 'Keep elbows close to your head and upper arms still.', 'Extend the arms overhead until straight.', 'Pause briefly at full extension.', 'Lower slowly for a full stretch.'], goals: ['Muscle Growth'], name: 'Overhead Cable Triceps Extension', category: 'Triceps', equipment: 'Cable Machine', difficulty: 'Beginner', target: 'Triceps Long Head', secondary: 'Lateral Head', setsReps: '3 sets × 10–12 reps', instructions: 'Face away from the stack with the rope overhead. Extend elbows fully and keep upper arms still.', mistakes: 'Elbows flaring wide as you extend.' },
      { id: 'ex_preacher_curl_machine', steps: ['Sit with upper arms on the pad and the handles in front.', 'Curl the handles up without lifting the elbows.', 'Squeeze the biceps at the top.', 'Lower until your arms are fully straight.', 'Avoid bouncing at the bottom.'], goals: ['Muscle Growth'], name: 'Machine Preacher Curl', category: 'Biceps', equipment: 'Machines', difficulty: 'Beginner', target: 'Biceps Brachii', secondary: 'Brachialis', setsReps: '3 sets × 10–12 reps', instructions: 'Arms resting on the pad, curl up under control and fully straighten at the bottom without bouncing.', mistakes: 'Lifting the elbows off the pad.' },
      { id: 'ex_standing_calf_raise', steps: ['Place your shoulders under the pads and the balls of your feet on the platform.', 'Lower your heels to a full stretch.', 'Rise onto your toes as high as possible.', 'Pause for a second at the top.', 'Lower slowly and repeat.'], goals: ['Muscle Growth', 'Endurance'], name: 'Standing Calf Raise Machine', category: 'Legs', equipment: 'Machines', difficulty: 'Beginner', target: 'Gastrocnemius', secondary: 'Soleus', setsReps: '4 sets × 12–20 reps', instructions: 'Shoulders under the pads, rise onto the balls of the feet as high as possible, then pause and lower into a full stretch.', mistakes: 'Bouncing at the bottom instead of pausing.' },
      { id: 'ex_assault_bike', steps: ['Set the seat so your knee is slightly bent at the bottom of the pedal stroke.', 'Grip the handles and start pedalling at a steady pace.', 'Push and pull the handles as you pedal.', 'Sprint at near-max effort for 30 seconds.', 'Recover for 60 seconds at an easy pace, then repeat.'], goals: ['Fat Loss', 'Endurance'], name: 'Assault Bike Sprints', category: 'Cardio', equipment: 'Machines', difficulty: 'Beginner', target: 'Quadriceps & Cardiovascular Endurance', secondary: 'Hamstrings, Arms, Core', setsReps: '6 rounds × 30 sec on / 60 sec off', instructions: 'Push and pull the handles as hard as you pull the pedals. Sprint at near-max effort for each 30-second burst.', mistakes: 'Starting too fast and fading by round three.' },
      { id: 'ex_incline_walk', steps: ['Set the incline to 6 to 10 percent and a comfortable speed.', 'Stand tall with your gaze ahead.', 'Take short, quick steps and land mid-foot.', 'Keep your hands off the rails as much as possible.', 'Hold the pace for the target duration.'], goals: ['Fat Loss', 'Endurance'], name: 'Treadmill Incline Walk', category: 'Cardio', equipment: 'Machines', difficulty: 'Beginner', target: 'Glutes & Calves (Aerobic)', secondary: 'Hamstrings, Quads', setsReps: '20–30 min steady', instructions: 'Set a 6–10% incline, walk with a tall posture and short quick steps, and avoid gripping the handrails.', mistakes: 'Leaning on the rails, which unloads your legs and inflates the pace.' },
      { id: 'ex_burpee', steps: ['Stand tall, then squat and place your hands on the floor.', 'Jump or step your feet back into a plank.', 'Lower your chest toward the floor and press back up.', 'Hop your feet back toward your hands.', 'Jump up with arms overhead and land softly.'], goals: ['Fat Loss', 'Endurance', 'Calisthenics'], name: 'Burpees', category: 'Cardio', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Quadriceps & Core', secondary: 'Chest, Shoulders, Glutes', setsReps: '3 sets × 10–15 reps', instructions: 'Squat, jump the feet back to a plank, drop the chest, press up, hop the feet in, then jump with arms overhead.', mistakes: 'Sagging hips in the plank position.' },
      { id: 'ex_jump_rope', steps: ['Hold the handles at hip height with elbows close to your sides.', 'Turn the rope from the wrists, not the arms.', 'Jump just high enough for the rope to pass under your feet.', 'Land softly on the balls of your feet.', 'Keep a steady rhythm during each interval.'], goals: ['Fat Loss', 'Endurance'], name: 'Jump Rope Intervals', category: 'Cardio', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Calves & Cardiovascular Endurance', secondary: 'Shoulders, Forearms, Core', setsReps: '5 rounds × 60 sec', instructions: 'Stay on the balls of the feet, keep elbows close, and turn the rope from the wrists with minimal jumping height.', mistakes: 'Jumping too high and landing heavily on the heels.' },
      { id: 'ex_mountain_climber', steps: ['Start in a high plank with your hands under your shoulders.', 'Keep your hips level and core braced.', 'Drive one knee toward your chest.', 'Switch legs quickly in a running motion.', 'Keep the pace steady for the full interval.'], goals: ['Fat Loss', 'Endurance', 'Calisthenics'], name: 'Mountain Climbers', category: 'Abs', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Rectus Abdominis & Hip Flexors', secondary: 'Shoulders, Quads', setsReps: '3 sets × 30–40 sec', instructions: 'Hands under shoulders, body in a straight plank. Drive alternating knees toward the chest at a steady rhythm.', mistakes: 'Lifting the hips into a pike to cheat the movement.' },
      { id: 'ex_stair_climber', steps: ['Step onto the machine and find a comfortable starting pace.', 'Stand tall and use full steps.', 'Keep your weight on your legs and only lightly touch the rails.', 'Maintain the pace through the interval.', 'Recover at an easy pace between rounds.'], goals: ['Endurance', 'Fat Loss'], name: 'Stair Climber Intervals', category: 'Cardio', equipment: 'Machines', difficulty: 'Intermediate', target: 'Glutes & Quads', secondary: 'Calves, Cardiovascular Endurance', setsReps: '5 rounds × 2 min', instructions: 'Stand upright, step through the full stride, and avoid leaning on the handles for support.', mistakes: 'Leaning on the rails and shortening each step.' },
      { id: 'ex_bike_intervals', steps: ['Set a resistance you can ride at a steady pace during the work phase.', 'Ride hard for two minutes at a challenging effort.', 'Drop to an easy pace for one minute to recover.', 'Repeat the hard and easy rounds.', 'Finish with a three-minute easy cool-down.'], goals: ['Endurance'], name: 'Stationary Bike Intervals', category: 'Cardio', equipment: 'Machines', difficulty: 'Beginner', target: 'Quadriceps & Cardiovascular Endurance', secondary: 'Hamstrings, Calves', setsReps: '6 rounds × 2 min hard / 1 min easy', instructions: 'Hard rounds at a pace you could hold for about 2 minutes. Easy rounds should let your breathing recover.', mistakes: 'Riding every round at the same moderate effort.' },
      { id: 'ex_box_jump', steps: ['Stand a short distance from a sturdy box with feet hip-width apart.', 'Swing your arms back and load the hips.', 'Jump up and land softly with the whole foot on the box.', 'Stand tall on the box with hips and knees fully extended.', 'Step down rather than jumping back down.'], goals: ['Fat Loss', 'Calisthenics'], name: 'Box Jump', category: 'Cardio', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Quadriceps & Explosive Power', secondary: 'Glutes, Calves', setsReps: '4 sets × 5–8 reps', instructions: 'Swing arms, load the hips, and land softly with the full foot on the box. Step down rather than jumping back.', mistakes: 'Landing on the toes or jumping onto a box that is too high.' },
      { id: 'ex_incline_pushup', steps: ['Place your hands on a bench or sturdy box, slightly wider than shoulders.', 'Keep a straight line from head to heels.', 'Lower your chest toward the edge of the box.', 'Press back up without letting the hips sag.', 'Repeat for the target reps.'], goals: ['Calisthenics', 'Endurance'], name: 'Incline Push-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Lower Chest & Triceps', secondary: 'Front Delts, Core', setsReps: '3 sets × 10–15 reps', instructions: 'Hands on a bench or sturdy box. Keep a straight line from head to heels, lower the chest toward the edge and press back up.', mistakes: 'Sagging hips or flaring the elbows wide.' },
      { id: 'ex_scapular_pullup', steps: ['Hang from a bar with straight arms and an overhand grip.', 'Pull the shoulder blades down and back without bending the elbows.', 'Hold the top position briefly.', 'Let the shoulders rise slowly back to the hang.', 'Repeat with control.'], goals: ['Calisthenics', 'Strength'], name: 'Scapular Pull-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Lats & Lower Traps', secondary: 'Forearms, Rhomboids', setsReps: '3 sets × 6–10 reps', instructions: 'Hang with straight arms. Pull the shoulder blades down and back without bending the elbows.', mistakes: 'Bending the elbows and turning it into a regular pull-up too early.' },
      { id: 'ex_inverted_row', steps: ['Set a bar at hip-to-chest height and lie underneath it.', 'Grip the bar and keep your body in a straight line from heels to head.', 'Pull your chest up to the bar, squeezing the shoulder blades.', 'Lower with control until your arms are straight.', 'Make it harder by lowering the bar or straightening the body more.'], goals: ['Calisthenics', 'Muscle Growth'], name: 'Bodyweight Inverted Row', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Latissimus Dorsi & Rhomboids', secondary: 'Biceps, Rear Delts, Core', setsReps: '3 sets × 8–12 reps', instructions: 'Grip a sturdy bar at hip-to-chest height, keep the body rigid from heels to head, and pull the chest to the bar.', mistakes: 'Sagging hips or shrugging the shoulders toward the ears.' },
      { id: 'ex_tempo_squat', steps: ['Stand with feet shoulder-width apart and toes slightly turned out.', 'Lower over about 3 seconds, keeping your chest up.', 'Pause briefly at the bottom.', 'Drive through the full foot to stand.', 'Keep your heels down throughout.'], goals: ['Calisthenics', 'Endurance', 'Fat Loss'], name: 'Tempo Bodyweight Squat', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Quadriceps & Glutes', secondary: 'Hamstrings, Core', setsReps: '3 sets × 15–20 reps', instructions: 'Feet shoulder-width. Take 3 seconds to descend, keep the chest up, then stand by driving through the full foot.', mistakes: 'Heels lifting or knees caving inward.' },
      { id: 'ex_glute_bridge', steps: ['Lie on your back with knees bent and feet flat on the floor.', 'Squeeze the glutes and lift the hips up.', 'Hold briefly at the top in a straight line from knees to shoulders.', 'Lower slowly to the floor.', 'Keep your ribs down and avoid overarching the lower back.'], goals: ['Calisthenics', 'Muscle Growth'], name: 'Glute Bridge', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Glutes & Hamstrings', secondary: 'Core, Lower Back', setsReps: '3 sets × 12–15 reps', instructions: 'Lie with knees bent and feet flat. Squeeze the glutes to lift the hips until the body forms a straight line, then lower slowly.', mistakes: 'Overarching the lower back at the top.' },
      { id: 'ex_chair_dips', steps: ['Sit on the edge of a sturdy chair with hands gripping the edge beside your hips.', 'Slide your hips off the chair with legs extended in front.', 'Bend the elbows to lower until they reach about 90 degrees.', 'Press back up to the top.', 'Keep your back close to the chair.'], goals: ['Calisthenics', 'Muscle Growth'], name: 'Chair Dips', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Triceps Brachii', secondary: 'Front Delts, Chest', setsReps: '3 sets × 8–12 reps', instructions: 'Hands on a sturdy chair behind you, slide the hips off, bend the elbows to about 90°, and press back up.', mistakes: 'Letting the shoulders roll forward or dropping too deep.' },
      { id: 'ex_reverse_lunge', steps: ['Stand tall with feet hip-width apart.', 'Step one foot back and lower the back knee toward the floor.', 'Keep the front shin vertical and your torso upright.', 'Push through the front heel to return to standing.', 'Complete the reps on one leg, then switch.'], goals: ['Calisthenics', 'Endurance', 'Fat Loss'], name: 'Reverse Lunge (Bodyweight)', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Quadriceps & Glutes', secondary: 'Hamstrings, Calves, Core', setsReps: '3 sets × 10 reps/leg', instructions: 'Step one foot back and lower the back knee toward the floor. Push through the front heel to return to standing.', mistakes: 'Leaning the torso forward or pushing off the back foot.' },
      { id: 'ex_hollow_hold', steps: ['Lie on your back with arms extended overhead.', 'Press the lower back into the floor.', 'Lift the shoulders and legs a few inches off the floor.', 'Hold the position while breathing steadily.', 'Lower before your lower back arches.'], goals: ['Calisthenics', 'Strength'], name: 'Hollow Body Hold', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Rectus Abdominis', secondary: 'Hip Flexors, Transverse Abdominis', setsReps: '3 sets × 20–30 sec', instructions: 'Lie flat, press the lower back into the floor, lift the shoulders and legs a few inches, and reach the arms overhead.', mistakes: 'Lower back arching off the floor as fatigue sets in.' },
      { id: 'ex_superman_hold', steps: ['Lie face down with arms extended in front of you.', 'Lift your arms, chest and legs a few inches off the floor.', 'Squeeze the glutes and upper back.', 'Hold the position with your neck neutral.', 'Lower slowly and rest.'], goals: ['Calisthenics', 'Endurance'], name: 'Superman Hold', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Erector Spinae & Glutes', secondary: 'Rear Delts, Hamstrings', setsReps: '3 sets × 20–30 sec', instructions: 'Lie face down, reach arms forward, and lift arms, chest and legs slightly off the floor. Squeeze the glutes and upper back.', mistakes: 'Cranking the neck up to look forward.' },
      { id: 'ex_bear_crawl', steps: ['Start on hands and toes with knees hovering just above the floor.', 'Keep your hips level and back flat.', 'Move the right hand and left foot forward together.', 'Alternate sides while keeping the knees off the floor.', 'Crawl forward and back for the target distance.'], goals: ['Calisthenics', 'Endurance', 'Fat Loss'], name: 'Bear Crawl', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Beginner', target: 'Core & Shoulders', secondary: 'Quadriceps, Triceps, Hip Flexors', setsReps: '3 rounds × 20 m', instructions: 'Hands and toes on the floor, knees hovering an inch above the ground. Crawl forward and back while keeping hips level.', mistakes: 'Hips rising into the air or knees swinging side to side.' },
      { id: 'ex_decline_pushup', steps: ['Place your feet on a bench and your hands on the floor under your shoulders.', 'Keep your body in a rigid line.', 'Lower your chest toward the floor between your hands.', 'Press back up without piking the hips.', 'Keep your neck neutral.'], goals: ['Calisthenics', 'Muscle Growth', 'Strength'], name: 'Decline Push-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Upper Chest & Front Delts', secondary: 'Triceps, Core', setsReps: '3 sets × 8–12 reps', instructions: 'Feet elevated on a bench, hands about shoulder-width. Keep the body rigid and lower the chin to the floor between your hands.', mistakes: 'Piking the hips up or sagging the lower back.' },
      { id: 'ex_pike_pushup', steps: ['Start in a downward-dog position with hips high.', 'Place your hands about shoulder-width apart.', 'Bend the elbows to lower the top of your head toward the floor.', 'Press back up to the starting position.', 'Keep your hips high throughout.'], goals: ['Calisthenics', 'Strength', 'Muscle Growth'], name: 'Pike Push-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Anterior Deltoids & Triceps', secondary: 'Upper Traps, Core', setsReps: '3 sets × 8–12 reps', instructions: 'Form an inverted V with hips high and hands under shoulders. Lower the head toward the floor between your hands and press back up.', mistakes: 'Dropping the hips so it becomes a regular push-up.' },
      { id: 'ex_archer_pushup', steps: ['Set a wide hand position, at least shoulder-width apart.', 'Shift your weight toward one side while bending that elbow.', 'Keep the other arm straight as you lower.', 'Press back to the center and repeat on the other side.', 'Keep your hips and body level.'], goals: ['Calisthenics', 'Strength'], name: 'Archer Push-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Pectorals (Unilateral)', secondary: 'Triceps, Front Delts, Core', setsReps: '3 sets × 6–8 reps/side', instructions: 'Wide stance, shift weight to one side while the opposite arm straightens. Lower until the bent-arm chest is near that hand.', mistakes: 'Rotating the hips or letting the straight arm bend.' },
      { id: 'ex_chin_ups', steps: ['Grip the bar with palms facing you, shoulder-width apart.', 'Start from a full dead hang.', 'Pull your chest toward the bar, leading with the elbows.', 'Pause briefly at the top with your chin above the bar.', 'Lower slowly to a full hang.'], goals: ['Calisthenics', 'Strength', 'Muscle Growth'], name: 'Chin-Ups (Supinated Grip)', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Biceps & Latissimus Dorsi', secondary: 'Forearms, Core, Rhomboids', setsReps: '4 sets × 6–10 reps', instructions: 'Underhand shoulder-width grip. Pull the chest toward the bar, keep the body tight, and lower to a full dead hang.', mistakes: 'Kipping or cutting the range of motion short.' },
      { id: 'ex_bulgarian_bw', steps: ['Place your rear foot on a bench and your front foot about two feet ahead.', 'Keep your torso upright and your hands on your hips.', 'Lower straight down until your front thigh is near parallel.', 'Drive through the front heel to return to standing.', 'Complete reps on one leg before switching.'], goals: ['Calisthenics', 'Muscle Growth'], name: 'Bodyweight Bulgarian Split Squat', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Quads & Glutes (Unilateral)', secondary: 'Core Stabilizers, Hamstrings', setsReps: '3 sets × 8–12 reps/leg', instructions: 'Rear foot on a bench, front foot about two feet forward. Lower straight down and drive through the front heel.', mistakes: 'Standing too close to the bench, which causes heel lift.' },
      { id: 'ex_assisted_pistol', steps: ['Hold a doorframe or suspension strap for balance.', 'Stand on one leg with the other extended in front.', 'Sit down slowly, keeping your heel on the floor.', 'Pause at the bottom, then stand back up.', 'Use the support as needed and reduce it over time.'], goals: ['Calisthenics', 'Strength'], name: 'Assisted Pistol Squat', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Quadriceps & Glutes (Unilateral)', secondary: 'Ankle Mobility, Core', setsReps: '3 sets × 5–8 reps/leg', instructions: 'Hold a doorframe or suspension strap for balance. Sit down on one leg with the heel planted, then stand back up.', mistakes: 'Letting the heel lift or the knee cave inward.' },
      { id: 'ex_l_sit', steps: ['Sit on the floor or between parallel bars with hands next to your hips.', 'Press your palms down and lift your shoulders away from your ears.', 'Straighten the legs in front of you.', 'Lift your hips until your legs are level with the floor.', 'Hold while breathing steadily.'], goals: ['Calisthenics', 'Strength'], name: 'L-Sit Hold', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Hip Flexors & Lower Abs', secondary: 'Triceps, Lower Traps, Quads', setsReps: '4 sets × 10–20 sec', instructions: 'Support yourself on parallel bars or the floor, press the shoulders down, and lift the straight legs level with the hips.', mistakes: 'Shrugging the shoulders up toward the ears.' },
      { id: 'ex_negative_pullup', steps: ['Jump or step so your chin is above the bar.', 'Grip the bar with palms facing away.', 'Lower yourself as slowly as possible for 4 to 5 seconds.', 'Stop when your arms are straight.', 'Reset and repeat.'], goals: ['Calisthenics', 'Strength'], name: 'Negative Pull-Ups', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Latissimus Dorsi', secondary: 'Biceps, Forearms', setsReps: '4 sets × 3–5 reps (5 sec lowering)', instructions: 'Jump or step to the top position, then lower as slowly as possible for 4–5 seconds until the arms are straight.', mistakes: 'Dropping quickly to the bottom and losing control.' },
      { id: 'ex_wall_handstand', steps: ['Stand facing a wall with hands about shoulder-width apart.', 'Kick up one leg at a time until your feet touch the wall.', 'Keep your body in a straight line, with glutes and ribs braced.', 'Hold the position while breathing steadily.', 'Come down slowly with control.'], goals: ['Calisthenics', 'Strength'], name: 'Wall-Supported Handstand Hold', category: 'Calisthenics', equipment: 'Bodyweight', difficulty: 'Intermediate', target: 'Anterior Deltoids & Shoulder Stabilizers', secondary: 'Triceps, Core, Upper Traps', setsReps: '4 sets × 20–40 sec', instructions: 'Kick up into a wall handstand with hands shoulder-width apart. Brace the glutes and ribs and hold a tall, straight line.', mistakes: 'Arching the lower back and bending the elbows.' }
    ];

    /*************************************************************************
     * 3. STATE MANAGEMENT & LOCALSTORAGE PERSISTENCE (weGogym_db)
     *************************************************************************/
    const DB_KEY = 'weGogym_db';
    const ATHLETE_META_KEY = 'weGogym_athlete';
    const BACKUP_INFO_KEY = 'weGogym_last_backup';
    const BACKUP_FORMAT = 'wegogym-data-backup';
    const BACKUP_FORMAT_VERSION = 1;
    const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const COPY_TEXT = {
      'nav.dashboard': 'Dashboard',
      'nav.dashboardShort': 'Home',
      'nav.plan': 'Workout Plans',
      'nav.planShort': 'Plans',
      'nav.log': 'Workout History',
      'nav.logShort': 'Log',
      'nav.library': 'Exercise Library',
      'nav.libraryShort': 'Library',
      'nav.calendar': 'Training Calendar',
      'nav.progress': 'Body Progress',
      'nav.report': 'Monthly Reports',
      'nav.athlete': 'Athlete Profile',
      'nav.levelup': 'Achievements',
      'dashboard.completedToday': 'Session Crushed! 💪',
      'dashboard.todayGrind': 'Today’s Grind 🔥',
      'dashboard.restDay': 'Recovery Mode 💤',
      'dashboard.workouts': 'Sessions Completed',
      'dashboard.streak': 'You’re on Fire!',
      'dashboard.weeklyWins': 'Your Weekly Wins',
      'dashboard.trainingVolume': 'Your Weekly Training Volume',
      'dashboard.buildTitle': 'Workout Plans Start Here',
      'dashboard.buildDescription': 'Build a weekly routine for your goals and schedule, or start a free session right away.',
      'dashboard.noSessions': 'No sessions logged yet.',
      'dashboard.emptySessions': 'Log your first session and your stats will show up here.',
      'dashboard.volumeDescription': 'Total weight lifted per day over the last 7 days',
      'plan.title': 'Workout Plans',
      'plan.description': 'Pick your goal, training days, and equipment. We’ll build a weekly split that fits.',
      'plan.goal': '1. What’s the mission?',
      'plan.level': '2. What’s your level?',
      'plan.duration': '3. Session length?',
      'plan.schedule': '4. Training days & schedule (Mon–Sun)',
      'plan.equipment': '5. Available equipment',
      'plan.generate': 'Build My Workout Plan',
      'plan.rest': 'Recovery Mode',
      'plan.start': 'Start Workout',
      'plan.addExercise': 'Add to the Session',
      'plan.emptyTitle': 'Ready to build your workout plan?',
      'plan.emptyDescription': 'Choose your goal, training days, and equipment, then build your weekly split.',
      'log.title': 'Workout History',
      'log.description': 'Start today’s plan, log your sets, or look back at past sessions.',
      'log.startEmpty': 'Start an Empty Workout',
      'log.weeklyPlan': 'This Week’s Workout Plan',
      'log.savedPlans': 'Saved Plans',
      'log.pastWorkouts': 'Past Sessions',
      'log.restTimer': 'Rest Timer',
      'log.finishWorkout': 'Finish Workout',
      'log.prListTitle': 'New PRs set:',
      'library.title': 'Exercise Library',
      'library.description': 'Find exercises, check form cues, and add them to your plan.',
      'library.search': 'Search exercises by name, muscle, or cue...',
      'library.empty': 'No matching exercises found.',
      'library.details': 'View Details',
      'calendar.title': 'Training Calendar',
      'calendar.description': 'See planned sessions, completed workouts, recovery days, and progress photos.',
      'calendar.completed': 'Completed Workouts',
      'calendar.rest': 'Recovery Days',
      'progress.title': 'Body Progress',
      'progress.description': 'Track your measurements, see your trends, and compare private progress photos.',
      'progress.measurements': 'Measurements',
      'progress.record': 'Log Measurement',
      'progress.photo': 'Add Progress Photo',
      'progress.history': 'Measurement History',
      'progress.trend': 'Progress Trends',
      'report.title': 'Monthly Reports',
      'report.description': 'Your workouts, training volume, measurements, and progress photos, month by month.',
      'report.workouts': 'Sessions Completed',
      'report.monthGains': 'Your Month in Gains',
      'report.consistency': 'You Showed Up!',
      'report.performance': 'Your Performance Check',
      'profile.title': 'Athlete Zone',
      'profile.description': 'About you, your goals, training preferences, and app settings.',
      'profile.personal': 'About You',
      'profile.goal': 'Your Mission',
      'profile.level': 'Your Level',
      'profile.save': 'Update Your Stats',
      'profile.tone': 'Communication Tone',
      'profile.toneDescription': 'Pick how bodYBhai cheers you on. Friendly is the default.',
      'profile.toneFriendly': 'Friendly',
      'profile.toneMotivational': 'Motivational',
      'profile.tonePlayful': 'Playful'
    };
    const COPY_TONES = {
      friendly: {
        welcome: name => `Yo, welcome back, ${name}! 👋`,
        ready: 'Ready to put in some work today?',
        noProgress: 'Your story starts here. Let’s make it count! 🚀',
        completed: 'Another Session Crushed! 🔥',
        streak: 'You’re building a habit. Keep going! ⚡',
        backOnTrack: 'Missed a session? No stress. Let’s get back on track.',
        personalRecord: 'NEW PR! You’re getting stronger! 🏆',
        goalReached: 'Weight target reached! Time to set a new one! 🎉'
      },
      motivational: {
        welcome: name => `Stay locked in, ${name}. Every rep counts. 💪`,
        ready: 'Your progress starts with consistency. Let’s get to work.',
        noProgress: 'Every strong routine starts with one session. Let’s go.',
        completed: 'Session complete. Strong work—keep showing up. 💪',
        streak: 'Consistency is paying off. Stay locked in. ⚡',
        backOnTrack: 'One missed session doesn’t define your progress. Start fresh today.',
        personalRecord: 'New personal record. You’re getting stronger. 🏆',
        goalReached: 'Weight target reached. Set your next clear goal. 🎉'
      },
      playful: {
        welcome: name => `Hey, ${name}! Your next win is calling. 👀`,
        ready: 'Your muscles aren’t going to build themselves. Ready?',
        noProgress: 'This page is ready for its first win. Want to log one? 👀',
        completed: 'Another win in the bag! Nice work. 🔥',
        streak: 'Consistency looks good on you. Keep it up! ⚡',
        backOnTrack: 'It’s been a minute. No stress—your next session starts fresh.',
        personalRecord: 'New PR unlocked! Big lift, bigger confidence. 🏆',
        goalReached: 'Weight target unlocked. What’s next? 🎉'
      }
    };

    function copyText(key) {
      if (!Object.prototype.hasOwnProperty.call(COPY_TEXT, key)) {
        throw new Error(`Missing bodYBhai copy: ${key}`);
      }
      return COPY_TEXT[key];
    }

    function copyTone() {
      return Object.prototype.hasOwnProperty.call(COPY_TONES, db.settings.copyTone)
        ? COPY_TONES[db.settings.copyTone]
        : COPY_TONES.friendly;
    }

    function toneMessage(key, name = '') {
      const message = copyTone()[key];
      return typeof message === 'function' ? message(name) : message;
    }

    function applyConfiguredCopy() {
      document.querySelectorAll('[data-copy-key]').forEach(element => {
        element.textContent = copyText(element.dataset.copyKey);
      });
      document.querySelectorAll('[data-copy-placeholder]').forEach(element => {
        element.placeholder = copyText(element.dataset.copyPlaceholder);
      });
    }

    const DB_SCHEMA_VERSION = 1;
    const MAX_BACKUP_SIZE_BYTES = 50 * 1024 * 1024;
    const MAX_IMAGE_DATA_URL_LENGTH = 20 * 1024 * 1024;
    const RECOVERY_STORAGE_KEY = 'weGogym_recovery_snapshot';
    const DEFAULT_DB = {
      schemaVersion: DB_SCHEMA_VERSION,
      ui: {
        hideWelcomeBanner: false
      },
      profile: {
        name: 'Athlete',
        avatar: '',
        age: 26,
        sex: 'unspecified',
        heightCm: 178,
        currentWeightKg: 75,
        targetWeightKg: 78,
        goal: 'Muscle Growth',
        level: 'Intermediate',
        scheduleTime: '07:30'
      },
      settings: {
        theme: 'dark',
        units: 'metric', // 'metric' (kg/cm), 'imperial' (lbs/in) or 'stone' (st/cm)
        reminders: true,
        copyTone: 'friendly',
        proteinFactor: 2.0,
        fatFactor: 0.8
      },
      planBuilder: {
        goal: 'Muscle Growth',
        level: 'Intermediate',
        split: null,
        duration: 60,
        daysPerWeek: 4,
        selectedDays: ['Mon', 'Tue', 'Thu', 'Fri'],
        equipment: ['Barbell', 'Dumbbells', 'Cable Machine', 'Bodyweight', 'Machines'],
        draftPlan: null
      },
      activePlan: null, // { id, name, goal, level, duration, createdAt, days: { Mon: {...}, ... } }
      savedPlans: [],
      workouts: [],     // Completed workout logs
      activeSession: null, // In-progress workout session
      measurements: [], // body circumferences and body composition by date
      photos: [],       // { id, date, dataUrl, note, workoutId }
      favorites: ['ex_bench_press', 'ex_pullups', 'ex_back_squat'],
      customExercises: [],
      notifications: typeof normalizeNotificationState === 'function'
        ? normalizeNotificationState(null)
        : { settings: {}, history: [], deliveredTags: {}, push: {} },
      progression: {
        schemaVersion: 1,
        xpTransactions: [],
        processedEventIds: [],
        unlockedBadges: {},
        achievementProgress: {},
        challengeState: { daily: null, weekly: null, history: [] },
        pendingCelebrations: [],
        streaks: { current: 0, longest: 0, totalActiveDays: 0 },
        currentLevel: 1,
        strengthMilestone: { exerciseName: '', targetKg: null }
      }
    };

    /*************************************************************************
     * PHOTO VAULT: progress photos live in IndexedDB, encrypted with AES-GCM.
     * The key stays in IndexedDB; backups export decrypted photos separately
     * and re-encrypt them with the current device key when restored.
     *************************************************************************/
    let photoVaultReady = false;

    const PhotoVault = (() => {
      const DB_NAME = 'wegogym-photos';
      let dbPromise = null;
      let keyPromise = null;

      function openDb() {
        if (!dbPromise) {
          dbPromise = new Promise((resolve, reject) => {
            if (!window.indexedDB || !window.crypto || !window.crypto.subtle) {
              reject(new Error('Secure photo storage needs a browser with IndexedDB and WebCrypto (HTTPS).'));
              return;
            }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
              const d = req.result;
              if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id' });
              if (!d.objectStoreNames.contains('keys')) d.createObjectStore('keys');
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => { dbPromise = null; reject(req.error); };
          });
        }
        return dbPromise;
      }

      async function run(store, mode, work) {
        const d = await openDb();
        return new Promise((resolve, reject) => {
          const tx = d.transaction(store, mode);
          const req = work(tx.objectStore(store));
          let result;
          if (req) req.onsuccess = () => { result = req.result; };
          tx.oncomplete = () => resolve(result);
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error);
        });
      }

      function getKey() {
        if (!keyPromise) {
          keyPromise = (async () => {
            const existing = await run('keys', 'readonly', (s) => s.get('photo-key'));
            if (existing) return existing;
            const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
            await run('keys', 'readwrite', (s) => s.put(key, 'photo-key'));
            return key;
          })().catch((err) => { keyPromise = null; throw err; });
        }
        return keyPromise;
      }

      async function encryptText(text) {
        const key = await getKey();
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
        return { iv, ct };
      }

      async function decryptText({ iv, ct }) {
        const key = await getKey();
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
        return new TextDecoder().decode(pt);
      }

      return {
        async put(photo) {
          const { iv, ct } = await encryptText(photo.dataUrl);
          await run('photos', 'readwrite', (s) => s.put({
            id: photo.id,
            date: photo.date,
            note: photo.note || '',
            workoutId: photo.workoutId ?? null,
            iv,
            ct
          }));
          if (window.DeviceStorage?.savePhotoMeta) {
            try { await window.DeviceStorage.savePhotoMeta(photo, photo.dataUrl.length); } catch (_) {}
          }
        },
        async remove(id) {
          await run('photos', 'readwrite', (s) => s.delete(id));
          if (window.DeviceStorage?.removePhotoBlob) {
            try { await window.DeviceStorage.removePhotoBlob(id); } catch (_) {}
          }
        },
        async clear() {
          await run('photos', 'readwrite', (s) => s.clear());
        },
        async clearAll() {
          const d = await openDb();
          await new Promise((resolve, reject) => {
            const tx = d.transaction(['photos', 'keys'], 'readwrite');
            tx.objectStore('photos').clear();
            tx.objectStore('keys').clear();
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('Could not clear the progress photo vault.'));
            tx.onabort = () => reject(tx.error || new Error('Progress photo vault deletion was cancelled.'));
          });
          keyPromise = null;
        },
        async loadAll() {
          const records = (await run('photos', 'readonly', (s) => s.getAll())) || [];
          const out = [];
          for (const r of records) {
            try {
              out.push({ id: r.id, date: r.date, note: r.note, workoutId: r.workoutId, dataUrl: await decryptText(r) });
            } catch (err) {
              console.error('Skipping unreadable progress photo', r.id, err);
            }
          }
          return out.sort((a, b) => a.date.localeCompare(b.date));
        },
        async loadAllStrict() {
          const records = (await run('photos', 'readonly', (s) => s.getAll())) || [];
          const out = [];
          for (const r of records) {
            out.push({ id: r.id, date: r.date, note: r.note, workoutId: r.workoutId, dataUrl: await decryptText(r) });
          }
          return out.sort((a, b) => a.date.localeCompare(b.date));
        },
        async replaceAll(photos) {
          const records = await Promise.all(photos.map(async photo => {
            const { iv, ct } = await encryptText(photo.dataUrl);
            return {
              id: photo.id,
              date: photo.date,
              note: photo.note || '',
              workoutId: photo.workoutId ?? null,
              iv,
              ct
            };
          }));
          const d = await openDb();
          await new Promise((resolve, reject) => {
            const tx = d.transaction('photos', 'readwrite');
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('Could not update the progress photo vault.'));
            tx.onabort = () => reject(tx.error || new Error('Progress photo restore was cancelled.'));
            const store = tx.objectStore('photos');
            store.clear();
            records.forEach(record => store.put(record));
          });
        }
      };
    })();

    window.PhotoVault = PhotoVault;
    let storageRecoveryNotice = '';
    let storageWritesBlocked = false;
    let recoverySnapshotAvailable = false;

    // Moves photos saved by older versions (inside localStorage) into the vault, then loads them.
    async function hydratePhotos() {
      try {
        if (arePhotosLocked()) {
          db.photos = (Array.isArray(db.photos) ? db.photos : []).map(({ dataUrl, ...meta }) => meta);
          photoVaultReady = true;
          return;
        }
        const legacy = db.photos.filter(p => p.dataUrl);
        for (const p of legacy) await PhotoVault.put(p);
        const photos = await PhotoVault.loadAll();
        const normalized = normalizeDatabaseData({ ...db, photos });
        if (normalized.issues.length) {
          console.error('Progress photo vault contained invalid records:', normalized.issues);
          showToast('Some invalid progress photo records were skipped.', 'error');
        }
        db.photos = normalized.db.photos;
        photoVaultReady = true;
        saveDB(); // now strips any photo bytes out of localStorage
      } catch (err) {
        console.error(err);
        // Leave legacy photos where they are until the vault works.
        showToast('Secure photo storage is unavailable here. Photos cannot be saved until it is (HTTPS needed).', 'error');
      }
    }
    window.hydratePhotos = hydratePhotos;


    let db = loadDB();
    syncCustomExercises();

    // Custom exercises live in db.customExercises; mirror them into EXERCISE_DB.
    function syncCustomExercises() {
      for (let i = EXERCISE_DB.length - 1; i >= 0; i--) {
        if (EXERCISE_DB[i].custom) EXERCISE_DB.splice(i, 1);
      }
      (db.customExercises || []).forEach(ex => EXERCISE_DB.push({ ...ex, custom: true }));
    }

    function validStoredDate(value) {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }

    function boundedStoredText(value, maxLength, fallback = '') {
      return typeof value === 'string' ? value.slice(0, maxLength) : fallback;
    }

    function storedNumber(value, min, max, fallback = null) {
      const number = Number(value);
      return Number.isFinite(number) && number >= min && number <= max ? number : fallback;
    }

    function validImageDataUrl(value) {
      return typeof value === 'string' && value.length <= MAX_IMAGE_DATA_URL_LENGTH &&
        /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
    }

    function normalizePlanExercise(value, issues) {
      if (!isPlainObject(value) || typeof value.name !== 'string' || !value.name.trim()) {
        issues.push('plan exercise');
        return null;
      }
      return {
        exerciseId: boundedStoredText(value.exerciseId, 120),
        name: boundedStoredText(value.name.trim(), 100),
        equipment: boundedStoredText(value.equipment, 80),
        category: boundedStoredText(value.category, 40),
        sets: storedNumber(value.sets, 1, 20, 3),
        reps: boundedStoredText(value.reps, 40, '8–12')
      };
    }

    function normalizePlan(value, issues) {
      if (value == null) return null;
      if (!isPlainObject(value) || !isPlainObject(value.days)) {
        issues.push('workout plan');
        return null;
      }
      const days = {};
      WEEKDAYS.forEach(day => {
        const source = value.days[day];
        if (!isPlainObject(source)) {
          issues.push(`plan day ${day}`);
          days[day] = { isRest: true };
          return;
        }
        if (source.isRest === true) {
          days[day] = { isRest: true };
          return;
        }
        const exercises = Array.isArray(source.exercises)
          ? source.exercises.map(item => normalizePlanExercise(item, issues)).filter(Boolean)
          : [];
        if (source.exercises !== undefined && !Array.isArray(source.exercises)) issues.push(`plan exercises ${day}`);
        days[day] = {
          isRest: false,
          title: boundedStoredText(source.title, 100, 'Training Day'),
          muscles: boundedStoredText(source.muscles, 160),
          duration: storedNumber(source.duration, 1, 360, 60),
          restInterval: boundedStoredText(source.restInterval, 40),
          exercises
        };
      });
      return {
        id: boundedStoredText(value.id, 120),
        name: boundedStoredText(value.name, 120, 'Workout Plan'),
        goal: boundedStoredText(value.goal, 40, 'Muscle Growth'),
        level: boundedStoredText(value.level, 30, 'Intermediate'),
        split: ['ppl', 'upper_lower', 'arnold', 'adv_ppl'].includes(value.split) ? value.split : null,
        duration: storedNumber(value.duration, 1, 360, 60),
        createdAt: validStoredDate(value.createdAt) ? value.createdAt : todayISO(),
        days
      };
    }

    function normalizeLoggedExercise(value, issues) {
      if (!isPlainObject(value) || typeof value.name !== 'string' || !value.name.trim()) {
        issues.push('logged exercise');
        return null;
      }
      const sets = Array.isArray(value.sets) ? value.sets.filter(isPlainObject).map(set => ({
        weightKg: storedNumber(set.weightKg, 0, 2000, 0),
        reps: storedNumber(set.reps, 0, 1000, 0),
        completed: set.completed === true
      })) : [];
      if (value.sets !== undefined && !Array.isArray(value.sets)) issues.push('exercise sets');
      return {
        exerciseId: boundedStoredText(value.exerciseId, 120),
        name: boundedStoredText(value.name.trim(), 100),
        notes: boundedStoredText(value.notes, 2000),
        skipped: value.skipped === true,
        loadMode: ['bodyweight', 'extra'].includes(value.loadMode) ? value.loadMode : '',
        targetSets: storedNumber(value.targetSets, 1, 50, sets.length || 3),
        targetReps: boundedStoredText(value.targetReps, 40),
        sets
      };
    }

    function normalizeWorkout(value, issues) {
      if (!isPlainObject(value) || typeof value.id !== 'string' ||
          !/^[A-Za-z0-9_-]{1,120}$/.test(value.id) ||
          typeof value.title !== 'string' || !validStoredDate(value.date)) {
        issues.push('workout record');
        return null;
      }
      const exercises = Array.isArray(value.exercises)
        ? value.exercises.map(item => normalizeLoggedExercise(item, issues)).filter(Boolean)
        : [];
      if (value.exercises !== undefined && !Array.isArray(value.exercises)) issues.push('workout exercises');
      return {
        id: value.id,
        title: boundedStoredText(value.title, 120, 'Workout'),
        date: value.date,
        completedAt: typeof value.completedAt === 'string' ? boundedStoredText(value.completedAt, 40) : '',
        plannedWorkout: value.plannedWorkout === true,
        planDay: boundedStoredText(value.planDay, 10),
        planId: boundedStoredText(value.planId, 120),
        status: ['completed', 'planned', 'missed'].includes(value.status) ? value.status : 'completed',
        durationMin: storedNumber(value.durationMin, 0, 1440, 0),
        exercisesCompleted: storedNumber(value.exercisesCompleted, 0, 500, exercises.length),
        totalSets: storedNumber(value.totalSets, 0, 5000, 0),
        totalVolumeKg: storedNumber(value.totalVolumeKg, 0, 10000000, 0),
        prs: Array.isArray(value.prs) ? value.prs.filter(isPlainObject).map(pr => ({
          name: boundedStoredText(pr.name, 100),
          weightKg: storedNumber(pr.weightKg, 0, 2000, 0)
        })) : [],
        exercises,
        isDemo: value.isDemo === true
      };
    }

    function normalizeDatabaseData(value) {
      const issues = [];
      if (!isPlainObject(value)) {
        return { db: structuredClone(DEFAULT_DB), issues: ['database root'] };
      }
      if (value.schemaVersion !== undefined &&
          (!Number.isInteger(Number(value.schemaVersion)) || Number(value.schemaVersion) < 0)) {
        issues.push('database version');
      }
      if (Number(value.schemaVersion) > DB_SCHEMA_VERSION) issues.push('unsupported database version');
      const sourceProfile = isPlainObject(value.profile) ? value.profile : {};
      if (value.profile !== undefined && !isPlainObject(value.profile)) issues.push('profile');
      const sourceSettings = isPlainObject(value.settings) ? value.settings : {};
      if (value.settings !== undefined && !isPlainObject(value.settings)) issues.push('settings');
      const sourceBuilder = isPlainObject(value.planBuilder) ? value.planBuilder : {};
      if (value.planBuilder !== undefined && !isPlainObject(value.planBuilder)) issues.push('plan builder');
      if (sourceProfile.name !== undefined && typeof sourceProfile.name !== 'string') issues.push('profile name');
      if (sourceProfile.avatar !== undefined && sourceProfile.avatar !== '' && !validImageDataUrl(sourceProfile.avatar)) issues.push('profile avatar');
      if (sourceProfile.sex !== undefined && !['male', 'female', 'unspecified'].includes(sourceProfile.sex)) issues.push('profile sex');
      if (sourceProfile.goal !== undefined &&
          !['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'].includes(sourceProfile.goal)) {
        issues.push('profile goal');
      }
      if (sourceProfile.level !== undefined && !['Beginner', 'Intermediate', 'Advanced'].includes(sourceProfile.level)) {
        issues.push('profile level');
      }
      if (sourceProfile.scheduleTime !== undefined && !/^\d{2}:\d{2}$/.test(sourceProfile.scheduleTime || '')) {
        issues.push('profile schedule time');
      }
      if (sourceSettings.theme !== undefined && !['light', 'dark', 'auto'].includes(sourceSettings.theme)) issues.push('theme');
      if (sourceSettings.units !== undefined && !['metric', 'imperial', 'stone'].includes(sourceSettings.units)) issues.push('units');
      if (sourceSettings.reminders !== undefined && typeof sourceSettings.reminders !== 'boolean') issues.push('reminders');
      if (sourceSettings.copyTone !== undefined &&
          !['friendly', 'motivational', 'playful'].includes(sourceSettings.copyTone)) issues.push('communication tone');
      if (value.progression !== undefined && !isPlainObject(value.progression)) issues.push('progression');
      if (isPlainObject(value.progression)) {
        const progression = value.progression;
        if (progression.schemaVersion !== undefined &&
            (!Number.isInteger(Number(progression.schemaVersion)) || Number(progression.schemaVersion) < 0 ||
              Number(progression.schemaVersion) > DEFAULT_DB.progression.schemaVersion)) {
          issues.push('progression version');
        }
        ['xpTransactions', 'processedEventIds', 'pendingCelebrations'].forEach(key => {
          if (progression[key] !== undefined && !Array.isArray(progression[key])) issues.push(`progression ${key}`);
        });
        ['unlockedBadges', 'achievementProgress', 'challengeState', 'streaks', 'strengthMilestone'].forEach(key => {
          if (progression[key] !== undefined && !isPlainObject(progression[key])) issues.push(`progression ${key}`);
        });
        if (Array.isArray(progression.xpTransactions) && progression.xpTransactions.some(item =>
          !isPlainObject(item) || typeof item.id !== 'string' || item.id.length > 200 ||
          typeof item.activity !== 'string' || item.activity.length > 80 ||
          !validStoredDate(item.date) || !Number.isFinite(Number(item.amount)) || Number(item.amount) <= 0)) {
          issues.push('progression transaction');
        }
        if (Array.isArray(progression.processedEventIds) && progression.processedEventIds.some(id =>
          typeof id !== 'string' || !id || id.length > 200)) issues.push('progression event id');
        if (Array.isArray(progression.pendingCelebrations) && progression.pendingCelebrations.some(item =>
          !isPlainObject(item) || typeof item.id !== 'string' || item.id.length > 200 ||
          !['badge', 'level-up'].includes(item.type))) issues.push('progression celebration');
        const challengeState = progression.challengeState;
        if (isPlainObject(challengeState) && challengeState.history !== undefined &&
            !Array.isArray(challengeState.history)) issues.push('progression challenge history');
      }
      if (sourceBuilder.selectedDays !== undefined &&
          (!Array.isArray(sourceBuilder.selectedDays) || sourceBuilder.selectedDays.some(day => !WEEKDAYS.includes(day)))) {
        issues.push('selected training days');
      }
      if (sourceBuilder.equipment !== undefined &&
          (!Array.isArray(sourceBuilder.equipment) || sourceBuilder.equipment.some(item => !EQUIPMENT_TYPES.includes(item)))) {
        issues.push('training equipment');
      }
      if (sourceBuilder.goal !== undefined &&
          !['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'].includes(sourceBuilder.goal)) {
        issues.push('workout goal');
      }
      if (sourceBuilder.level !== undefined && !['Beginner', 'Intermediate', 'Advanced'].includes(sourceBuilder.level)) {
        issues.push('training level');
      }
      if (sourceBuilder.duration !== undefined &&
          storedNumber(sourceBuilder.duration, 15, 180, null) === null) issues.push('workout duration');
      if (sourceBuilder.daysPerWeek !== undefined &&
          storedNumber(sourceBuilder.daysPerWeek, 1, 7, null) === null) issues.push('training days per week');
      const profile = {
        name: boundedStoredText(sourceProfile.name, 80, DEFAULT_DB.profile.name).trim() || DEFAULT_DB.profile.name,
        avatar: validImageDataUrl(sourceProfile.avatar) ? sourceProfile.avatar : ''
      };
      ['age', 'heightCm', 'currentWeightKg', 'targetWeightKg'].forEach(key => {
        const ranges = { age: [13, 110], heightCm: [80, 260], currentWeightKg: [20, 500], targetWeightKg: [20, 500] };
        profile[key] = storedNumber(sourceProfile[key], ranges[key][0], ranges[key][1], DEFAULT_DB.profile[key]);
        if (sourceProfile[key] !== undefined && profile[key] !== Number(sourceProfile[key])) issues.push(`profile ${key}`);
      });
      profile.sex = ['male', 'female', 'unspecified'].includes(sourceProfile.sex)
        ? sourceProfile.sex
        : DEFAULT_DB.profile.sex;
      profile.goal = ['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'].includes(sourceProfile.goal)
        ? sourceProfile.goal
        : DEFAULT_DB.profile.goal;
      profile.level = ['Beginner', 'Intermediate', 'Advanced'].includes(sourceProfile.level)
        ? sourceProfile.level
        : DEFAULT_DB.profile.level;
      profile.scheduleTime = /^\d{2}:\d{2}$/.test(sourceProfile.scheduleTime || '')
        ? sourceProfile.scheduleTime
        : DEFAULT_DB.profile.scheduleTime;

      const arrays = {};
      const normalizeArray = (key, normalizeItem) => {
        if (value[key] === undefined) {
          arrays[key] = structuredClone(DEFAULT_DB[key]);
          return;
        }
        if (!Array.isArray(value[key])) {
          issues.push(key);
          arrays[key] = [];
          return;
        }
        arrays[key] = value[key].map(item => normalizeItem(item, issues)).filter(Boolean);
      };
      normalizeArray('workouts', normalizeWorkout);
      normalizeArray('savedPlans', normalizePlan);
      normalizeArray('measurements', (item, errs) => {
        const keys = ['weightKg', 'bodyFat', 'chestCm', 'armsCm', 'forearmsCm', 'neckCm', 'waistCm', 'hipsCm', 'upperBackCm', 'thighsCm', 'shouldersCm', 'calvesCm'];
        if (!isPlainObject(item) || typeof item.id !== 'string' || !validStoredDate(item.date)) {
          errs.push('measurement');
          return null;
        }
        const entry = { id: boundedStoredText(item.id, 120), date: item.date };
        keys.forEach(key => {
          entry[key] = item[key] == null ? null : storedNumber(item[key], 0, 10000, null);
          if (item[key] != null && entry[key] === null) errs.push(`measurement ${key}`);
        });
        return entry;
      });
      normalizeArray('photos', (item, errs) => {
        if (!isPlainObject(item) || typeof item.id !== 'string' || !validStoredDate(item.date)) {
          errs.push('photo metadata');
          return null;
        }
        if (item.note !== undefined && typeof item.note !== 'string') errs.push('photo note');
        const photo = {
          id: boundedStoredText(item.id, 120),
          date: item.date,
          note: boundedStoredText(item.note, 1000),
          workoutId: boundedStoredText(item.workoutId, 120)
        };
        if (typeof item.id !== 'string' || !/^[A-Za-z0-9_-]{1,120}$/.test(item.id)) errs.push('photo id');
        if (item.dataUrl !== undefined) {
          if (!validImageDataUrl(item.dataUrl)) errs.push('photo data');
          else photo.dataUrl = item.dataUrl;
        }
        return photo;
      });
      normalizeArray('customExercises', (item, errs) => {
        if (!isPlainObject(item) || typeof item.id !== 'string' ||
            !/^custom_[A-Za-z0-9_-]{1,100}$/.test(item.id) ||
            typeof item.name !== 'string' || !item.name.trim() ||
            !EXERCISE_CATEGORIES.includes(item.category) || item.category === 'All' ||
            !EQUIPMENT_TYPES.includes(item.equipment) ||
            !['Beginner', 'Intermediate', 'Advanced'].includes(item.difficulty)) {
          errs.push('custom exercise');
          return null;
        }
        const lines = input => Array.isArray(input)
          ? input.filter(line => typeof line === 'string').slice(0, 40).map(line => line.slice(0, 300))
          : [];
        if (item.steps !== undefined && !Array.isArray(item.steps)) errs.push('custom exercise steps');
        if (item.videoId !== undefined &&
            (typeof item.videoId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(item.videoId))) {
          errs.push('custom exercise video');
        }
        return {
          id: item.id,
          name: boundedStoredText(item.name.trim(), 80),
          category: item.category,
          equipment: item.equipment,
          difficulty: item.difficulty,
          target: boundedStoredText(item.target, 120),
          secondary: boundedStoredText(item.secondary, 120),
          setsReps: boundedStoredText(item.setsReps, 80, '3 sets × 8–12 reps'),
          steps: lines(item.steps),
          instructions: boundedStoredText(item.instructions, 2000),
          mistakes: boundedStoredText(item.mistakes, 2000),
          goals: Array.isArray(item.goals) ? item.goals.filter(goal =>
            ['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'].includes(goal)) : [],
          ...(typeof item.videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(item.videoId)
            ? { videoId: item.videoId } : {})
        };
      });
      if (value.favorites !== undefined && (!Array.isArray(value.favorites) ||
          value.favorites.some(id => typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,120}$/.test(id)))) {
        issues.push('favorites');
      }
      const activePlan = normalizePlan(value.activePlan, issues);
      const draftPlan = normalizePlan(sourceBuilder.draftPlan, issues);
      const selectedDays = Array.isArray(sourceBuilder.selectedDays)
        ? sourceBuilder.selectedDays.filter(day => WEEKDAYS.includes(day))
        : DEFAULT_DB.planBuilder.selectedDays;
      const equipment = Array.isArray(sourceBuilder.equipment)
        ? sourceBuilder.equipment.filter(item => EQUIPMENT_TYPES.includes(item))
        : DEFAULT_DB.planBuilder.equipment;
      const activeSession = value.activeSession == null ? null : (() => {
        const session = value.activeSession;
        if (!isPlainObject(session) || typeof session.id !== 'string' ||
            !/^[A-Za-z0-9_-]{1,120}$/.test(session.id) ||
            !validStoredDate(session.date) || !Array.isArray(session.exercises)) {
          issues.push('active session');
          return null;
        }
        return {
          id: session.id,
          title: boundedStoredText(session.title, 120, 'Workout'),
          date: session.date,
          startedAt: storedNumber(session.startedAt, 0, Date.now() + 86400000, Date.now()),
          plannedWorkout: session.plannedWorkout === true,
          planDay: boundedStoredText(session.planDay, 10),
          planId: boundedStoredText(session.planId, 120),
          exercises: session.exercises.map(item => normalizeLoggedExercise(item, issues)).filter(Boolean)
        };
      })();
      const ui = isPlainObject(value.ui) ? value.ui : {};
      if (value.ui !== undefined && !isPlainObject(value.ui)) issues.push('ui');
      const settings = {
        theme: ['light', 'dark', 'auto'].includes(sourceSettings.theme) ? sourceSettings.theme : DEFAULT_DB.settings.theme,
        units: ['metric', 'imperial', 'stone'].includes(sourceSettings.units) ? sourceSettings.units : DEFAULT_DB.settings.units,
        reminders: sourceSettings.reminders !== false,
        copyTone: ['friendly', 'motivational', 'playful'].includes(sourceSettings.copyTone)
          ? sourceSettings.copyTone
          : DEFAULT_DB.settings.copyTone,
        proteinFactor: storedNumber(sourceSettings.proteinFactor, 1.0, 3.0, DEFAULT_DB.settings.proteinFactor),
        fatFactor: storedNumber(sourceSettings.fatFactor, 0.4, 1.2, DEFAULT_DB.settings.fatFactor),
        themeMigrated: sourceSettings.themeMigrated === true
      };
      if (!settings.themeMigrated) {
        settings.theme = 'light';
        settings.themeMigrated = true;
      }
      return {
        db: {
          schemaVersion: DB_SCHEMA_VERSION,
          ui: { hideWelcomeBanner: ui.hideWelcomeBanner === true },
          profile,
          settings,
          planBuilder: {
            goal: ['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'].includes(sourceBuilder.goal)
              ? sourceBuilder.goal : DEFAULT_DB.planBuilder.goal,
            level: ['Beginner', 'Intermediate', 'Advanced'].includes(sourceBuilder.level)
              ? sourceBuilder.level : DEFAULT_DB.planBuilder.level,
            split: ['ppl', 'upper_lower', 'arnold', 'adv_ppl'].includes(sourceBuilder.split)
              ? sourceBuilder.split : null,
            duration: storedNumber(sourceBuilder.duration, 15, 180, DEFAULT_DB.planBuilder.duration),
            daysPerWeek: storedNumber(sourceBuilder.daysPerWeek, 1, 7, DEFAULT_DB.planBuilder.daysPerWeek),
            selectedDays: selectedDays.length ? selectedDays : DEFAULT_DB.planBuilder.selectedDays,
            equipment: equipment.length ? equipment : DEFAULT_DB.planBuilder.equipment,
            draftPlan
          },
          activePlan,
          savedPlans: arrays.savedPlans,
          workouts: arrays.workouts,
          activeSession,
          measurements: arrays.measurements,
          photos: arrays.photos,
          favorites: Array.isArray(value.favorites)
            ? [...new Set(value.favorites.filter(id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(id)))]
            : [...DEFAULT_DB.favorites],
          customExercises: arrays.customExercises,
          notifications: typeof normalizeNotificationState === 'function'
            ? normalizeNotificationState(value.notifications)
            : value.notifications,
          progression: normalizeProgression(value.progression)
        },
        issues
      };
    }

    function preserveRecoverySnapshot(raw) {
      try {
        const existingRaw = localStorage.getItem(RECOVERY_STORAGE_KEY);
        const snapshots = [];
        if (existingRaw) {
          const existing = JSON.parse(existingRaw);
          if (Array.isArray(existing.snapshots)) snapshots.push(...existing.snapshots);
          else if (typeof existing.raw === 'string') snapshots.push(existing);
          else throw new Error('The existing recovery snapshot has an invalid format.');
        }
        if (snapshots.some(snapshot => snapshot && snapshot.raw === raw)) {
          recoverySnapshotAvailable = true;
          return true;
        }
        if (snapshots.length >= 3) throw new Error('Recovery snapshot limit reached; existing snapshots were preserved.');
        snapshots.push({ savedAt: new Date().toISOString(), raw });
        localStorage.setItem(RECOVERY_STORAGE_KEY, JSON.stringify({ snapshots }));
        recoverySnapshotAvailable = true;
        return true;
      } catch (error) {
        console.error('Could not preserve the damaged local data before recovery.', error);
        storageWritesBlocked = true;
        return false;
      }
    }

    function loadDB() {
      try {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) return structuredClone(DEFAULT_DB);
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch (error) {
          if (!preserveRecoverySnapshot(raw)) {
            storageRecoveryNotice = 'Stored data is corrupted and could not be backed up. Changes will not be saved to protect the original data.';
          } else {
            storageRecoveryNotice = 'Stored data was corrupted. A recovery snapshot has been saved in this browser.';
          }
          console.error('Stored bodYBhai data could not be parsed.', error);
          return structuredClone(DEFAULT_DB);
        }
        if (isPlainObject(parsed) &&
            (Number(parsed.schemaVersion) > DB_SCHEMA_VERSION ||
              Number(parsed.progression?.schemaVersion) > DEFAULT_DB.progression.schemaVersion)) {
          preserveRecoverySnapshot(raw);
          storageWritesBlocked = true;
          storageRecoveryNotice = 'Some data was saved by a newer bodYBhai version. It has not been changed; open it with a compatible app version.';
          return structuredClone(DEFAULT_DB);
        }
        const normalized = normalizeDatabaseData(parsed);
        if (normalized.issues.length) {
          if (!preserveRecoverySnapshot(raw)) {
            storageRecoveryNotice = 'Some stored data is invalid and could not be backed up. Changes will not be saved to protect the original data.';
          } else {
            storageRecoveryNotice = 'Some stored data was invalid. A recovery snapshot has been saved before recovery.';
          }
          console.error('Stored bodYBhai data required recovery:', normalized.issues);
        }
        return normalized.db;
      } catch (err) {
        console.error('Failed to load bodYBhai data.', err);
        storageWritesBlocked = true;
        storageRecoveryNotice = 'Stored data could not be read. Changes will not be saved to protect your existing data.';
        return structuredClone(DEFAULT_DB);
      }
    }

    function normalizeProgression(value) {
      const source = isPlainObject(value) ? value : {};
      const defaults = structuredClone(DEFAULT_DB.progression);
      const challengeState = isPlainObject(source.challengeState) ? source.challengeState : {};
      const streaks = isPlainObject(source.streaks) ? source.streaks : {};
      const strengthMilestone = isPlainObject(source.strengthMilestone) ? source.strengthMilestone : {};
      const normalizeChallenge = challenge => {
        if (!isPlainObject(challenge) || typeof challenge.id !== 'string' ||
            typeof challenge.periodKey !== 'string' || typeof challenge.title !== 'string') return null;
        const status = ['active', 'completed', 'expired', 'rest'].includes(challenge.status) ? challenge.status : 'active';
        return {
          ...challenge,
          target: Math.max(0, Math.floor(Number(challenge.target) || 0)),
          progress: Math.max(0, Math.floor(Number(challenge.progress) || 0)),
          workoutTargetProgress: Math.max(0, Math.floor(Number(challenge.workoutTargetProgress) || 0)),
          rewardXp: Math.max(0, Math.floor(Number(challenge.rewardXp) || 0)),
          status,
          rewarded: challenge.rewarded === true,
          weeklyTargetRewarded: challenge.weeklyTargetRewarded === true,
          weeklyTargetBaseline: challenge.weeklyTargetBaseline === true
        };
      };
      const validTransactions = Array.isArray(source.xpTransactions)
        ? source.xpTransactions.filter(item => isPlainObject(item) && typeof item.id === 'string' &&
          typeof item.activity === 'string' && isValidProgressionDate(item.date) &&
          Number.isFinite(Number(item.amount)) && Number(item.amount) > 0)
        : [];
      const unlocks = {};
      if (isPlainObject(source.unlockedBadges)) {
        Object.entries(source.unlockedBadges).forEach(([id, value]) => {
          if (!id || !isPlainObject(value) || typeof value.unlockedAt !== 'string' ||
              Number.isNaN(Date.parse(value.unlockedAt))) return;
          unlocks[id] = { unlockedAt: value.unlockedAt, sourceEventId: String(value.sourceEventId || id) };
        });
      }
      const progress = {};
      if (isPlainObject(source.achievementProgress)) {
        Object.entries(source.achievementProgress).forEach(([id, value]) => {
          if (!id || !isPlainObject(value)) return;
          progress[id] = {
            value: Math.max(0, Number(value.value) || 0),
            target: Math.max(0, Number(value.target) || 0),
            percent: Math.min(100, Math.max(0, Number(value.percent) || 0)),
            unlocked: value.unlocked === true,
            unlockedAt: typeof value.unlockedAt === 'string' ? value.unlockedAt : null
          };
        });
      }
      return {
        ...defaults,
        ...source,
        schemaVersion: Number(source.schemaVersion) >= 1 ? Number(source.schemaVersion) : 0,
        xpTransactions: validTransactions,
        processedEventIds: Array.isArray(source.processedEventIds)
          ? [...new Set(source.processedEventIds.filter(id => typeof id === 'string' && id))]
          : [],
        unlockedBadges: unlocks,
        achievementProgress: progress,
        challengeState: {
          ...defaults.challengeState,
          ...challengeState,
          daily: normalizeChallenge(challengeState.daily),
          weekly: normalizeChallenge(challengeState.weekly),
          history: Array.isArray(challengeState.history)
            ? challengeState.history.map(normalizeChallenge).filter(Boolean)
            : []
        },
        pendingCelebrations: Array.isArray(source.pendingCelebrations)
          ? source.pendingCelebrations.filter(item => isPlainObject(item) &&
            typeof item.id === 'string' && ['badge', 'level-up'].includes(item.type))
          : [],
        streaks: {
          current: Math.max(0, Math.floor(Number(streaks.current) || 0)),
          longest: Math.max(0, Math.floor(Number(streaks.longest) || 0)),
          totalActiveDays: Math.max(0, Math.floor(Number(streaks.totalActiveDays) || 0))
        },
        currentLevel: Number.isInteger(source.currentLevel) && source.currentLevel > 0 ? source.currentLevel : 1,
        strengthMilestone: {
          ...defaults.strengthMilestone,
          ...strengthMilestone,
          exerciseName: typeof strengthMilestone.exerciseName === 'string' ? strengthMilestone.exerciseName : '',
          targetKg: Number.isFinite(Number(strengthMilestone.targetKg)) && Number(strengthMilestone.targetKg) > 0
            ? Number(strengthMilestone.targetKg)
            : null
        }
      };
    }

    function saveDB() {
      let progressionChanges = { xpEarned: 0, unlockedBadgeIds: [], leveledUp: null };
      try {
        progressionChanges = reconcileProgression();
      } catch (error) {
        console.error('Could not update athlete progression:', error);
        showToast('Progression could not be updated. Your other changes are still being saved.', 'error');
      }
      if (storageWritesBlocked) {
        showToast('Changes were not saved to protect the original data. Download a recovery backup before continuing.', 'error');
        return progressionChanges;
      }
      try {
        // Photo bytes never go into localStorage once the vault is confirmed working.
        const persisted = photoVaultReady
          ? { ...db, schemaVersion: DB_SCHEMA_VERSION, photos: db.photos.map(({ dataUrl, ...meta }) => meta) }
          : { ...db, schemaVersion: DB_SCHEMA_VERSION };
        localStorage.setItem(DB_KEY, JSON.stringify(persisted));
        if (window.DeviceStorage?.syncSnapshot) {
          window.DeviceStorage.syncSnapshot(persisted, db.photos).catch(() => {});
        }
        if (window.VaultCrypto?.isEnabled() && window.VaultCrypto?.isUnlocked()) {
          window.VaultCrypto.saveEncryptedSnapshot(persisted).catch(err => {
            showToast(`Encrypted vault save failed: ${err?.message || 'Retry or lock/unlock vault.'}`, 'error');
          });
        }
      } catch (e) {
        console.error('Could not save bodYBhai data.', e);
        showToast('Storage quota reached. Consider removing older high-res photos.', 'error');
        if (window.DeviceStorage?.syncSnapshot) {
          window.DeviceStorage.syncSnapshot(db, db.photos).catch(() => {});
        }
      }
      return progressionChanges;
    }

    let pendingBackupRestore = null;
    let restoreSafetySnapshot = null;
    let recoveryBackupAvailable = null;

    function isPlainObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function getLocalStorageEntries() {
      return [DB_KEY, ATHLETE_META_KEY, BACKUP_INFO_KEY]
        .map(key => ({ key, value: localStorage.getItem(key) }))
        .filter(entry => entry.value !== null);
    }

    function encodeDatabaseForStorage(value) {
      const persisted = photoVaultReady
        ? { ...value, photos: value.photos.map(({ dataUrl, ...meta }) => meta) }
        : value;
      return JSON.stringify(persisted);
    }

    function arePhotosLocked() {
      return !!(window.VaultCrypto?.isEnabled?.() && !window.VaultCrypto?.isUnlocked?.());
    }
    window.arePhotosLocked = arePhotosLocked;

    async function createDataBackupDocument(options = {}) {
      const includePhotos = options.includePhotos !== false;
      if (!photoVaultReady) {
        throw new Error('Secure photo storage is not ready. Please wait for the app to finish loading, then try again.');
      }
      const progressPhotos = includePhotos ? await PhotoVault.loadAllStrict() : [];
      if (includePhotos && (progressPhotos.length > 500 || progressPhotos.some(photo =>
        !validStoredDate(photo.date) || !validImageDataUrl(photo.dataUrl) ||
        typeof photo.note !== 'string' || photo.note.length > 1000))) {
        throw new Error('One or more progress photos contain invalid data. They were not included in the backup.');
      }
      if (includePhotos && progressPhotos.reduce((total, photo) => total + photo.dataUrl.length, 0) > MAX_BACKUP_SIZE_BYTES) {
        throw new Error(`Progress photos exceed the ${formatBackupSize(MAX_BACKUP_SIZE_BYTES)} backup limit.`);
      }
      const entries = getLocalStorageEntries();
      const athleteMetaRaw = localStorage.getItem(ATHLETE_META_KEY);
      if (athleteMetaRaw && !entries.some(entry => entry.key === ATHLETE_META_KEY)) entries.push({ key: ATHLETE_META_KEY, value: athleteMetaRaw });
      const currentDbIndex = entries.findIndex(entry => entry.key === DB_KEY);
      const photoMetas = (Array.isArray(db.photos) ? db.photos : []).map(({ dataUrl, ...meta }) => meta);
      const persistedDb = { ...db, photos: includePhotos ? progressPhotos.map(({ dataUrl, ...meta }) => meta) : photoMetas };
      const databaseEntry = { key: DB_KEY, value: JSON.stringify(persistedDb) };
      if (currentDbIndex === -1) entries.push(databaseEntry);
      else entries[currentDbIndex] = databaseEntry;

      const backup = {
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,
        minReaderVersion: BACKUP_FORMAT_VERSION,
        createdAt: new Date().toISOString(),
        data: {
          localStorage: entries,
          progressPhotos
        }
      };
      if (new Blob([JSON.stringify(backup)]).size > MAX_BACKUP_SIZE_BYTES) {
        throw new Error(`This backup is larger than the ${formatBackupSize(MAX_BACKUP_SIZE_BYTES)} import limit.`);
      }
      return backup;
    }
    window.createDataBackupDocument = createDataBackupDocument;

    function hasRecentMissedPlannedSession() {
      if (!db.activePlan) return false;
      const today = new Date();
      for (let offset = 1; offset <= 7; offset++) {
        const date = new Date(today);
        date.setDate(today.getDate() - offset);
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        if (getDateStatus(iso) === 'missed') return true;
      }
      return false;
    }

    function dashboardMotivation(stats, completedToday) {
      if (!stats.totalWorkouts && !db.measurements.length) return toneMessage('noProgress');
      if (completedToday) return toneMessage('completed');
      if (stats.currentStreak > 1) return toneMessage('streak');
      if (hasRecentMissedPlannedSession()) return toneMessage('backOnTrack');
      return toneMessage('ready');
    }

    function validateBackupDocument(documentValue) {
      if (!isPlainObject(documentValue) || documentValue.format !== BACKUP_FORMAT) {
        throw new Error('This file is not a supported bodYBhai backup.');
      }
      const version = documentValue.formatVersion;
      const minimumReader = documentValue.minReaderVersion;
      if (!Number.isInteger(version) || version < 1 || version > BACKUP_FORMAT_VERSION ||
          !Number.isInteger(minimumReader) || minimumReader < 1 ||
          minimumReader > BACKUP_FORMAT_VERSION) {
        throw new Error('This backup requires a newer or unsupported bodYBhai backup format.');
      }
      if (typeof documentValue.createdAt !== 'string' || Number.isNaN(Date.parse(documentValue.createdAt))) {
        throw new Error('The backup creation date is missing or invalid.');
      }
      if (!isPlainObject(documentValue.data) || !Array.isArray(documentValue.data.localStorage)) {
        throw new Error('The backup is missing its application storage data.');
      }

      const entries = documentValue.data.localStorage;
      if (entries.length > 3) throw new Error('The backup contains unsupported storage entries.');
      const keys = new Set();
      for (const entry of entries) {
        if (!isPlainObject(entry) || typeof entry.key !== 'string' || typeof entry.value !== 'string') {
          throw new Error('The backup contains an invalid local storage entry.');
        }
        if (![DB_KEY, ATHLETE_META_KEY, BACKUP_INFO_KEY].includes(entry.key) || entry.value.length > MAX_BACKUP_SIZE_BYTES) {
          throw new Error('The backup contains an unsupported or oversized storage entry.');
        }
        if (entry.key === ATHLETE_META_KEY) {
          let athleteMeta;
          try { athleteMeta = JSON.parse(entry.value); } catch (_) { throw new Error('The backup contains invalid Athlete ID details.'); }
          if (!isPlainObject(athleteMeta) || typeof athleteMeta.id !== 'string' || !/^BB-[A-Z0-9]{4,20}$/.test(athleteMeta.id)) {
            throw new Error('The backup contains invalid Athlete ID details.');
          }
        }
        if (entry.key === BACKUP_INFO_KEY) {
          let info;
          try {
            info = JSON.parse(entry.value);
          } catch (_) {
            throw new Error('The backup contains invalid last-backup details.');
          }
          if (!isPlainObject(info) || typeof info.filename !== 'string' || info.filename.length > 200 ||
              typeof info.createdAt !== 'string' || Number.isNaN(Date.parse(info.createdAt))) {
            throw new Error('The backup contains invalid last-backup details.');
          }
        }
        if (keys.has(entry.key)) throw new Error('The backup contains duplicate local storage keys.');
        keys.add(entry.key);
      }

      const dbEntry = entries.find(entry => entry.key === DB_KEY);
      if (!dbEntry) throw new Error('The backup does not contain bodYBhai application data.');
      let storedDb;
      try {
        storedDb = JSON.parse(dbEntry.value);
      } catch (_) {
        throw new Error('The saved bodYBhai data in this backup is corrupted.');
      }
      if (!isPlainObject(storedDb)) throw new Error('The saved bodYBhai data has an invalid structure.');

      const normalized = normalizeDatabaseData(storedDb);
      if (normalized.issues.length) {
        throw new Error(`The backup contains invalid application data (${normalized.issues[0]}).`);
      }
      storedDb = normalized.db;

      let photos;
      if (documentValue.data.progressPhotos === undefined) {
        const storedPhotos = Array.isArray(storedDb.photos) ? storedDb.photos : [];
        if (storedPhotos.some(photo => !photo || typeof photo.dataUrl !== 'string')) {
          throw new Error('This backup has photo records but is missing the photo data needed to restore them.');
        }
        photos = storedPhotos;
      } else {
        if (!Array.isArray(documentValue.data.progressPhotos)) {
          throw new Error('The backup contains invalid progress photo data.');
        }
        photos = documentValue.data.progressPhotos;
      }

      const photoIds = new Set();
      if (photos.length > 500) throw new Error('The backup contains too many progress photos.');
      photos.forEach(photo => {
        if (!isPlainObject(photo) || typeof photo.id !== 'string' || !photo.id.trim() ||
            !validStoredDate(photo.date) ||
            typeof photo.dataUrl !== 'string' ||
            !validImageDataUrl(photo.dataUrl) ||
            (photo.note !== undefined && (typeof photo.note !== 'string' || photo.note.length > 1000)) ||
            (photo.workoutId !== undefined && photo.workoutId !== null && typeof photo.workoutId !== 'string')) {
          throw new Error('The backup contains an invalid or unsupported progress photo.');
        }
        if (photoIds.has(photo.id)) throw new Error('The backup contains duplicate progress photo records.');
        photoIds.add(photo.id);
      });

      const restoredDb = {
        ...storedDb,
        photos: photos.map(({ dataUrl, ...meta }) => meta)
      };
      return {
        document: documentValue,
        entries,
        photos,
        storedDb: restoredDb,
        version
      };
    }

    function formatBackupSize(bytes) {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    function setBackupStatus(message, type = 'info') {
      const status = document.getElementById('backup-status');
      if (!status) return;
      status.textContent = message;
      status.className = `mt-4 rounded-xl border px-3.5 py-3 text-xs font-semibold ${
        type === 'error'
          ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
          : type === 'success'
            ? 'border-volt-400/35 bg-volt-400/10 text-volt-600 dark:text-volt-400'
            : 'border-gray-200 dark:border-charcoal-700 bg-gray-50 dark:bg-charcoal-800 text-gray-600 dark:text-gray-300'
      }`;
      status.classList.remove('hidden');
    }

    function updateLastBackupInfo() {
      const info = document.getElementById('backup-last-info');
      if (!info) return;
      const raw = localStorage.getItem(BACKUP_INFO_KEY);
      if (!raw) {
        info.textContent = 'No backup has been downloaded on this device yet.';
        return;
      }
      try {
        const last = JSON.parse(raw);
        if (typeof last.filename !== 'string' || typeof last.createdAt !== 'string' ||
            Number.isNaN(Date.parse(last.createdAt))) {
          throw new Error('Invalid saved backup details.');
        }
        info.textContent = `Last download: ${last.filename} · ${new Date(last.createdAt).toLocaleString()}`;
      } catch (error) {
        console.error('Could not read the last backup details:', error);
        info.textContent = 'Last backup details could not be read.';
      }
    }

    function renderBackupPreview() {
      const panel = document.getElementById('backup-preview');
      const details = document.getElementById('backup-file-info');
      const summary = document.getElementById('backup-preview-summary');
      const confirmButton = document.getElementById('backup-confirm-restore');
      const recoveryButton = document.getElementById('backup-recovery-download');
      if (!panel || !details || !summary || !confirmButton) return;
      if (recoveryButton) recoveryButton.classList.toggle('hidden', !recoveryBackupAvailable && !recoverySnapshotAvailable);
      if (!pendingBackupRestore) {
        panel.classList.add('hidden');
        confirmButton.classList.add('hidden');
        details.textContent = '';
        summary.textContent = '';
        return;
      }

      const { validated, filename, fileSize } = pendingBackupRestore;
      const savedDb = validated.storedDb;
      const planCount = (Array.isArray(savedDb.savedPlans) ? savedDb.savedPlans.length : 0) +
        (savedDb.activePlan ? 1 : 0);
      const profileName = savedDb.profile && typeof savedDb.profile.name === 'string'
        ? savedDb.profile.name
        : 'Athlete';
      details.textContent = `${filename} · ${formatBackupSize(fileSize)}`;
      summary.textContent = [
        `Created: ${new Date(validated.document.createdAt).toLocaleString()}`,
        `Athlete: ${profileName}`,
        `Plans: ${planCount} · Workout logs: ${(savedDb.workouts || []).length}`,
        `Measurements: ${(savedDb.measurements || []).length} · Progress photos: ${validated.photos.length}`,
        `Local storage entries: ${validated.entries.length}`
      ].join('\n');
      panel.classList.remove('hidden');
      confirmButton.classList.remove('hidden');
    }

    async function downloadDataBackup() {
      const button = document.getElementById('backup-download-button');
      if (button) button.disabled = true;
      try {
        setBackupStatus('Preparing your data-only backup (unencrypted photos excluded for safety)…');
        const backup = await createDataBackupDocument({ includePhotos: false });
        const createdAt = backup.createdAt;
        const filename = `bodYBhai-backup-${createdAt.slice(0, 10)}.json`;
        const backupInfoEntry = { key: BACKUP_INFO_KEY, value: JSON.stringify({ filename, createdAt }) };
        const backupInfoIndex = backup.data.localStorage.findIndex(entry => entry.key === BACKUP_INFO_KEY);
        if (backupInfoIndex === -1) backup.data.localStorage.push(backupInfoEntry);
        else backup.data.localStorage[backupInfoIndex] = backupInfoEntry;
        const serializedBackup = JSON.stringify(backup, null, 2);
        const blob = new Blob([serializedBackup], { type: 'application/json' });
        if (blob.size > MAX_BACKUP_SIZE_BYTES) {
          throw new Error(`The formatted backup is larger than the ${formatBackupSize(MAX_BACKUP_SIZE_BYTES)} import limit.`);
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        try {
          localStorage.setItem(BACKUP_INFO_KEY, JSON.stringify({ filename, createdAt }));
          updateLastBackupInfo();
          setBackupStatus(`Data-only backup downloaded: ${filename}. For photos, use "Export Encrypted Backup".`, 'success');
          showToast('Data-only backup downloaded (use Export Encrypted Backup for photos).', 'success');
        } catch (error) {
          console.error('Backup downloaded, but last-backup details could not be saved:', error);
          setBackupStatus(`Backup download started, but the last-backup details could not be saved: ${error.message}`, 'error');
        }
      } catch (error) {
        console.error('Could not create bodYBhai backup:', error);
        setBackupStatus(error.message || 'Could not create the backup.', 'error');
        showToast('Could not create the backup. See the message in Data Backup & Restore.', 'error');
      } finally {
        if (button) button.disabled = false;
      }
    }

    function downloadRecoveryBackup() {
      let recovery = recoveryBackupAvailable;
      if (!recovery && recoverySnapshotAvailable) {
        try {
          recovery = JSON.parse(localStorage.getItem(RECOVERY_STORAGE_KEY) || 'null');
        } catch (error) {
          console.error('Could not read the stored recovery snapshot.', error);
          setBackupStatus('The recovery snapshot could not be read.', 'error');
          return;
        }
      }
      if (!recovery) return;
      const createdAt = recovery.createdAt || recovery.savedAt || new Date().toISOString();
      const filename = `bodYBhai-recovery-${createdAt.slice(0, 10)}.json`;
      const blob = new Blob([JSON.stringify(recoveryBackupAvailable, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupStatus(`Temporary recovery backup download started: ${filename}`, 'success');
    }

    async function handleBackupFileSelected(event) {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (!file) return;
      pendingBackupRestore = null;
      renderBackupPreview();
      try {
        if (!file.size || file.size > MAX_BACKUP_SIZE_BYTES) {
          throw new Error(`Choose a non-empty backup file smaller than ${formatBackupSize(MAX_BACKUP_SIZE_BYTES)}.`);
        }
        const parsed = JSON.parse(await file.text());
        const validated = validateBackupDocument(parsed);
        pendingBackupRestore = { validated, filename: file.name, fileSize: file.size };
        renderBackupPreview();
        setBackupStatus('Backup validated. Review the summary, then choose Replace Current Data to continue.', 'success');
      } catch (error) {
        console.error('Rejected backup file:', error);
        setBackupStatus(error.message || 'This backup file could not be read.', 'error');
        showToast('Backup file rejected. Your current data has not been changed.', 'error');
      }
    }

    function confirmRestoreBackup() {
      if (!pendingBackupRestore) {
        setBackupStatus('Select and validate a backup file before restoring.', 'error');
        return;
      }
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center gap-2 text-rose-500">
            <i data-lucide="alert-octagon" class="w-6 h-6"></i>
            <h3 class="text-lg font-extrabold">Replace current application data?</h3>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-300">Restoring <strong>${esc(pendingBackupRestore.filename)}</strong> will replace the current local bodYBhai data, including progress photos. A temporary safety snapshot will be created first. Continue only if this is the backup you intend to restore.</p>
          <div class="flex justify-end gap-2 pt-2">
            <button data-click="[[&quot;closeModal&quot;]]" class="px-4 py-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-xs font-bold">Cancel</button>
            <button id="backup-modal-confirm-button" class="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold">Replace Current Data</button>
          </div>
        </div>
      `);
      document.getElementById('backup-modal-confirm-button')?.addEventListener('click', () => executeBackupRestore(), { once: true });
    }

    async function applyValidatedBackup(validated) {
      const entries = validated.entries.filter(entry => entry.key !== DB_KEY);
      await PhotoVault.replaceAll(validated.photos);
      storageWritesBlocked = false;
      localStorage.removeItem(DB_KEY);
      localStorage.removeItem(BACKUP_INFO_KEY);
      entries.forEach(entry => localStorage.setItem(entry.key, entry.value));
      localStorage.setItem(DB_KEY, JSON.stringify(validated.storedDb));
      db = loadDB();
      db.photos = validated.photos;
      photoVaultReady = true;
      localStorage.setItem(DB_KEY, encodeDatabaseForStorage(db));
      syncCustomExercises();
      saveDB();
    }

    function getValidatedBackupSnapshot(snapshot) {
      return validateBackupDocument(snapshot);
    }

    async function executeBackupRestore() {
      if (!pendingBackupRestore) return;
      const restoreButton = document.getElementById('backup-confirm-restore');
      if (restoreButton) restoreButton.disabled = true;
      setBackupStatus('Creating a temporary safety snapshot before restoring…');
      let safetyBackup = null;
      try {
        safetyBackup = await createDataBackupDocument();
        restoreSafetySnapshot = safetyBackup;
        const imported = pendingBackupRestore.validated;
        await applyValidatedBackup(imported);
        applyThemeAndUnits();
        initNutrition();
        setupNutritionProfileListeners();
        setBackupStatus('Backup restored successfully. Your fitness data and progress photos are available.', 'success');
        switchTab('dashboard');
        closeModal();
        pendingBackupRestore = null;
        recoveryBackupAvailable = null;
        restoreSafetySnapshot = null;
        renderBackupPreview();
        showToast('Backup restored successfully. Your fitness data and progress photos are available.', 'success');
      } catch (error) {
        console.error('Backup restoration failed:', error);
        let rollbackMessage = '';
        if (restoreSafetySnapshot) {
          try {
            await applyValidatedBackup(getValidatedBackupSnapshot(restoreSafetySnapshot));
            applyThemeAndUnits();
            initNutrition();
            setupNutritionProfileListeners();
            rollbackMessage = ' Current data was restored from the temporary safety snapshot.';
          } catch (rollbackError) {
            console.error('Could not roll back failed backup restoration:', rollbackError);
            recoveryBackupAvailable = safetyBackup;
            renderBackupPreview();
            rollbackMessage = ` Automatic recovery also failed (${rollbackError.message}).`;
          }
        }
        setBackupStatus(`Restore failed: ${error.message || 'Unknown error.'}${rollbackMessage}`, 'error');
        closeModal();
        showToast('Restore failed. Review the recovery status in Data Backup & Restore.', 'error');
      } finally {
        restoreSafetySnapshot = null;
        if (restoreButton) restoreButton.disabled = false;
      }
    }

    // HTML escaping does not make interpolated data safe inside JavaScript string literals.
    function esc(value) {
      return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[ch]));
    }

    function inlineJsArg(value) {
      const serialized = JSON.stringify(value);
      if (serialized === undefined) throw new TypeError('Inline event arguments must be JSON serializable.');
      return esc(serialized);
    }

    /*************************************************************************
     * 4. UTILITY HELPERS (Units, Dates, Formatting, Audio, Toasts)
     *************************************************************************/
    function todayISO() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function getWeekdayShort(dateObj = new Date()) {
      const idx = (dateObj.getDay() + 6) % 7; // Mon=0 .. Sun=6
      return WEEKDAYS[idx];
    }

    const UNIT_SYSTEMS = {
      metric: { label: 'kg / cm', weight: 'kg', length: 'cm' },
      imperial: { label: 'lbs / inches', weight: 'lbs', length: 'in' },
      stone: { label: 'stone / cm', weight: 'st', length: 'cm' }
    };
    const KG_PER_STONE = 6.35029318;

    function currentUnitSystem() {
      return UNIT_SYSTEMS[db.settings.units] ? db.settings.units : 'metric';
    }
    function weightUnitLabel() { return UNIT_SYSTEMS[currentUnitSystem()].weight; }
    function lengthUnitLabel() { return UNIT_SYSTEMS[currentUnitSystem()].length; }
    function unitToggleClass(active) {
      return `unit-system-option px-3 py-1 rounded-full text-xs font-bold transition ${active ? 'is-active' : 'text-gray-500 dark:text-gray-400'}`;
    }

    function formatWeight(kgVal, includeUnit = false) {
      if (kgVal === null || kgVal === undefined || kgVal === '') return '—';
      const num = Number(kgVal);
      if (Number.isNaN(num)) return '—';
      const sys = currentUnitSystem();
      let val;
      if (sys === 'imperial') val = (num * 2.20462).toFixed(1);
      else if (sys === 'stone') val = (num / KG_PER_STONE).toFixed(1);
      else val = Number(num.toFixed(1));
      return includeUnit ? `${val} ${weightUnitLabel()}` : val;
    }

    function toStoredKg(inputVal) {
      if (inputVal === '' || inputVal === null || inputVal === undefined) return null;
      const num = parseFloat(inputVal);
      if (Number.isNaN(num)) return null;
      const sys = currentUnitSystem();
      if (sys === 'imperial') return +(num / 2.20462).toFixed(2);
      if (sys === 'stone') return +(num * KG_PER_STONE).toFixed(2);
      return +num.toFixed(2);
    }

    function formatLength(cmVal, includeUnit = false) {
      if (cmVal === null || cmVal === undefined || cmVal === '') return '—';
      const num = Number(cmVal);
      if (Number.isNaN(num)) return '—';
      const val = db.settings.units === 'imperial' ? (num / 2.54).toFixed(1) : Number(num.toFixed(1));
      return includeUnit ? `${val} ${lengthUnitLabel()}` : val;
    }

    function toStoredCm(inputVal) {
      if (inputVal === '' || inputVal === null || inputVal === undefined) return null;
      const num = parseFloat(inputVal);
      if (Number.isNaN(num)) return null;
      return db.settings.units === 'imperial' ? +(num * 2.54).toFixed(2) : +num.toFixed(2);
    }

    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      const colors = {
        info: 'border-charcoal-700 bg-charcoal-900 text-gray-100',
        success: 'border-volt-400/60 bg-charcoal-900 text-volt-400',
        error: 'border-rose-400/50 bg-charcoal-900 text-rose-300'
      };
      // Drop repeats and keep at most two on screen.
      [...container.children].filter(c => c.firstChild?.textContent === String(message)).forEach(c => c.remove());
      while (container.children.length > 1) container.firstChild.remove();
      const el = document.createElement('div');
      el.dataset.type = type;
      el.setAttribute('role', type === 'error' ? 'alert' : 'status');
      el.className = `pointer-events-auto px-4 py-3 rounded-2xl border shadow-xl text-xs font-semibold flex items-center justify-between gap-3 transition-all ${colors[type] || colors.info}`;
      // Built with DOM APIs instead of innerHTML so message text can never inject markup.
      const span = document.createElement('span');
      span.textContent = String(message);
      const btn = document.createElement('button');
      btn.className = 'opacity-70 hover:opacity-100';
      btn.textContent = '✕';
      btn.setAttribute('aria-label', 'Dismiss notification');
      btn.addEventListener('click', () => el.remove());
      el.append(span, btn);
      container.appendChild(el);
      setTimeout(() => el.remove(), type === 'error' ? 8000 : 3800);
    }

    function playChime() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.12);
          gain.gain.setValueAtTime(0.14, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.42);
        });
      } catch (_) {}
    }

    function compressImageFile(file, maxWidth = 900, quality = 0.78) {
      const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const MAX_IMAGE_PIXELS = 64000000;
      return new Promise((resolve, reject) => {
        if (!file || !ALLOWED_IMAGE_TYPES.has(file.type) || !file.size || file.size > 25 * 1024 * 1024) {
          reject(new Error('Choose a JPEG, PNG, or WebP image smaller than 25 MB.'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = (e) => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            if (!img.width || !img.height || img.width * img.height > MAX_IMAGE_PIXELS) {
              reject(new Error('Image dimensions are too large. Choose a smaller photo.'));
              return;
            }
            const scale = Math.min(1, maxWidth / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function openModal(html) {
      const backdrop = document.getElementById('modal-backdrop');
      const content = document.getElementById('modal-content');
      // Safe: clear and rebuild DOM instead of using innerHTML
      content.innerHTML = ''; // Static content, safe to clear
      // Build DOM structure from the html string, but only use trusted parts
      // html is expected to be pre-escaped or static; for user-generated content,
      // we would use createElement below
      // For now, keep innerHTML but ensure html doesn't contain untrusted user data
      // Alternatively, replace with createElement for known-safe structures
      content.innerHTML = html; // Static/modal HTML is trusted at definition time
      backdrop.classList.remove('hidden');
      lucide.createIcons();
    }

    function closeModal() {
      document.getElementById('modal-backdrop').classList.add('hidden');
      scheduleProgressionCelebration();
    }

    /*************************************************************************
     * 5. NAVIGATION & THEME CONTROLLER
     *************************************************************************/
    const NAV_TABS = [
      { id: 'dashboard', label: copyText('nav.dashboard'), short: copyText('nav.dashboardShort'), icon: 'layout-dashboard', mobilePrimary: true },
      { id: 'plan', label: copyText('nav.plan'), short: copyText('nav.planShort'), icon: 'clipboard-list', mobilePrimary: true },
      { id: 'log', label: copyText('nav.log'), short: copyText('nav.logShort'), icon: 'dumbbell', mobilePrimary: true },
      { id: 'library', label: copyText('nav.library'), short: copyText('nav.libraryShort'), icon: 'book-open', mobilePrimary: true },
      { id: 'calendar', label: copyText('nav.calendar'), icon: 'calendar', mobilePrimary: false },
      { id: 'progress', label: copyText('nav.progress'), icon: 'trending-up', mobilePrimary: false },
      { id: 'report', label: copyText('nav.report'), icon: 'file-bar-chart-2', mobilePrimary: false },
      { id: 'levelup', label: copyText('nav.levelup'), icon: 'trophy', mobilePrimary: false }
    ];

    const CURRENT_WHATS_NEW_VERSION = 'v117';
    const WHATS_NEW_SUMMARY = "Hold-to-confirm reset controls, scoped Undo toast with readable theme contrast & full data safety (v117)";
    const WHATS_NEW_SEEN_KEY = 'bodybhai_last_seen_whats_new';
    const WHATS_NEW_DISMISSED_KEY = 'bodybhai_dismissed_whats_new_toast';

    function isWhatsNewUnread() {
      try {
        return localStorage.getItem(WHATS_NEW_SEEN_KEY) !== CURRENT_WHATS_NEW_VERSION;
      } catch (_) {
        return false;
      }
    }

    function syncWhatsNewBadges() {
      const unread = isWhatsNewUnread();
      document.querySelectorAll('[data-whats-new-badge]').forEach(el => {
        el.classList.toggle('hidden', !unread);
      });
      const subEl = document.getElementById('drawer-whats-new-sub');
      if (subEl) subEl.textContent = `${CURRENT_WHATS_NEW_VERSION} · Latest updates & fixes`;
    }

    function markWhatsNewAsSeen() {
      try {
        localStorage.setItem(WHATS_NEW_SEEN_KEY, CURRENT_WHATS_NEW_VERSION);
        localStorage.setItem(WHATS_NEW_DISMISSED_KEY, CURRENT_WHATS_NEW_VERSION);
      } catch (_) {}
      document.querySelectorAll('.whats-new-toast').forEach(el => el.remove());
      syncWhatsNewBadges();
    }

    function openWhatsNewFromEntry() {
      if (typeof toggleMobileMore === 'function') toggleMobileMore(false);
      switchTab('whats-new');
      markWhatsNewAsSeen();
    }
    window.openWhatsNewFromEntry = openWhatsNewFromEntry;

    function checkForWhatsNewUpdates() {
      syncWhatsNewBadges();
      if (!isWhatsNewUnread()) return;
      try {
        if (localStorage.getItem(WHATS_NEW_DISMISSED_KEY) === CURRENT_WHATS_NEW_VERSION) return;
      } catch (_) {}
      const container = document.getElementById('toast-container');
      if (!container || container.querySelector('.whats-new-toast')) return;

      const el = document.createElement('div');
      el.className = 'whats-new-toast pointer-events-auto';
      el.setAttribute('role', 'status');
      el.dataset.type = 'success';

      const msg = document.createElement('span');
      msg.className = 'whats-new-toast-msg';
      msg.textContent = `New update available (${CURRENT_WHATS_NEW_VERSION}) — Check out what's new`;

      const actions = document.createElement('div');
      actions.className = 'whats-new-toast-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'whats-new-toast-view';
      viewBtn.textContent = 'View';
      viewBtn.addEventListener('click', () => {
        el.remove();
        openWhatsNewFromEntry();
      });

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'whats-new-toast-close';
      closeBtn.textContent = '×';
      closeBtn.setAttribute('aria-label', 'Dismiss update notification');
      closeBtn.addEventListener('click', () => {
        try { localStorage.setItem(WHATS_NEW_DISMISSED_KEY, CURRENT_WHATS_NEW_VERSION); } catch (_) {}
        el.remove();
      });

      actions.append(viewBtn, closeBtn);
      el.append(msg, actions);
      container.appendChild(el);
    }

    let activeTab = 'dashboard';

    function renderNavigation() {
      // Desktop Sidebar
      const desktopNav = document.getElementById('desktop-nav');
      desktopNav.innerHTML = NAV_TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return `
          <button data-click="[[&quot;switchTab&quot;,${inlineJsArg(tab.id)}]]" data-tab="${esc(tab.id)}" ${isActive ? 'aria-current="page"' : ''} class="tab-nav-button w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition ${
            isActive
              ? 'tab-nav-active bg-volt-400 text-charcoal-950 shadow-md shadow-volt-400/20'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-charcoal-800 hover:text-gray-900 dark:hover:text-gray-100'
          }">
            <i data-lucide="${esc(tab.icon)}" class="w-4 h-4 ${isActive ? 'text-charcoal-950' : ''}"></i>
            <span>${esc(tab.label)}</span>
            ${tab.id === 'log' && db.activeSession ? `<span class="ml-auto w-2 h-2 rounded-full ${isActive ? 'bg-charcoal-950' : 'bg-volt-400'} animate-pulse"></span>` : ''}
          </button>
        `;
      }).join('');

      // Mobile Floating Pill Bottom Bar (4 Primary + More)
      const mobileBottom = document.getElementById('mobile-bottom-nav');
      const primaryTabs = NAV_TABS.filter(t => t.mobilePrimary);
      const secondaryTabs = NAV_TABS.filter(t => !t.mobilePrimary);
      const isSecondaryActive = secondaryTabs.some(t => t.id === activeTab);

      mobileBottom.innerHTML = primaryTabs.map(tab => {
        const isActive = activeTab === tab.id;
        return `
          <button data-click="[[&quot;switchTab&quot;,${inlineJsArg(tab.id)}]]" data-tab="${esc(tab.id)}" ${isActive ? 'aria-current="page"' : ''} aria-label="${esc(tab.label)}" class="tab-nav-button flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition ${
            isActive ? 'tab-nav-active bg-volt-400 text-charcoal-950 font-extrabold' : 'text-gray-300 hover:text-white'
          }">
            <i data-lucide="${tab.id === 'log' ? 'plus' : esc(tab.icon)}" class="w-4 h-4"></i>
            <span class="text-[10px] mt-0.5 leading-none">${tab.short || tab.label.split(' ')[0]}</span>
          </button>
        `;
      }).join('') + `
        <button data-click="[[&quot;toggleMobileMore&quot;,true]]" class="tab-nav-button flex flex-col items-center justify-center py-1.5 px-3 rounded-full transition ${
          isSecondaryActive ? 'tab-nav-active bg-volt-400 text-charcoal-950 font-extrabold' : 'text-gray-300 hover:text-white'
        }">
          <i data-lucide="grid" class="w-4 h-4"></i>
          <span class="text-[10px] mt-0.5 leading-none">More</span>
        </button>
      `;

      // Mobile More Drawer
      document.getElementById('mobile-more-grid').innerHTML = NAV_TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return `
          <button data-click="[[&quot;switchTab&quot;,${inlineJsArg(tab.id)}],[&quot;toggleMobileMore&quot;,false]]" data-tab="${esc(tab.id)}" ${isActive ? 'aria-current="page"' : ''} class="tab-nav-button flex items-center gap-2.5 p-3.5 rounded-2xl text-xs font-bold border transition ${
            isActive
              ? 'tab-nav-active bg-volt-400 border-volt-400 text-charcoal-950'
              : 'bg-gray-50 dark:bg-charcoal-800 border-gray-200 dark:border-charcoal-700'
          }">
            <i data-lucide="${esc(tab.icon)}" class="w-4 h-4 ${isActive ? 'text-charcoal-950' : 'text-volt-400'}"></i>
            <span>${esc(tab.label)}</span>
          </button>
        `;
      }).join('');

      const side = document.getElementById('side-profile');
      if (side) {
        const nm = db.profile.name || 'Athlete';
        const av = validImageDataUrl(db.profile.avatar);
        const wt = db.profile.currentWeightKg ? ` · ${formatWeight(db.profile.currentWeightKg)} ${weightUnitLabel()}` : '';
        
        // Safe: build DOM nodes instead of using innerHTML with user data
        side.innerHTML = ''; // Clear first
        side.classList.toggle('is-active', activeTab === 'athlete');
        if (activeTab === 'athlete') side.setAttribute('aria-current', 'page');
        else side.removeAttribute('aria-current');
        
        // Avatar container
        const avatarSpan = document.createElement('span');
        avatarSpan.className = 'side-avatar';
        if (av && typeof av === 'string' && (av.startsWith('data:image/') || av.startsWith('data:application/'))) {
          const img = document.createElement('img');
          img.src = av;
          img.alt = 'User avatar';
          img.className = 'w-6 h-6 rounded-full object-cover';
          avatarSpan.appendChild(img);
        } else {
          avatarSpan.textContent = nm.slice(0, 2).toUpperCase();
        }
        side.appendChild(avatarSpan);
        
        // Meta text
        const metaSpan = document.createElement('span');
        metaSpan.className = 'side-meta';
        const eyebrow = document.createElement('span');
        eyebrow.className = 'side-eyebrow';
        eyebrow.textContent = copyText('nav.athlete');
        const nameStrong = document.createElement('strong');
        nameStrong.textContent = nm;
        const goalText = document.createElement('span');
        goalText.textContent = db.profile.goal || 'Set a goal';
        const weightText = document.createElement('span');
        weightText.className = 'text-xs';
        weightText.textContent = wt;
        
        metaSpan.appendChild(eyebrow);
        metaSpan.appendChild(nameStrong);
        metaSpan.appendChild(goalText);
        metaSpan.appendChild(weightText);
        side.appendChild(metaSpan);
        
        // Chevron icon
        const chevron = document.createElement('i');
        chevron.className = 'side-profile-chevron w-4 h-4';
        chevron.setAttribute('aria-hidden', 'true');
        chevron.dataset.lucide = 'chevron-right';
        side.appendChild(chevron);
      }
      lucide.createIcons();
    }

    function toggleMobileMore(show) {
      const drawer = document.getElementById('mobile-more-drawer');
      drawer.classList.toggle('hidden', !show);
      document.body.style.overflow = show ? 'hidden' : '';
      const btn = document.getElementById('mobile-menu-btn');
      if (btn) btn.setAttribute('aria-expanded', show ? 'true' : 'false');
    }


    function renderTabContent(tabId) {
      if (tabId === 'dashboard') renderDashboard();
      if (tabId === 'plan') renderWorkoutPlanBuilder();
      if (tabId === 'log') renderWorkoutLogTab();
      if (tabId === 'library') renderExerciseLibrary();
      if (tabId === 'calendar') renderCalendar();
      if (tabId === 'progress') renderBodyProgressTab();
      if (tabId === 'report') renderMonthlyReport();
      if (tabId === 'levelup') renderLevelUpTab();
      if (tabId === 'athlete') renderProfileTab();
      refreshChartThemes();
    }

    function switchTab(tabId) {
      const target = document.getElementById(`tab-${tabId}`);
      if (!target) return;

      const isChangingTab = activeTab !== tabId;
      activeTab = tabId;
      if (typeof updateMobileNotifBellVisibility === 'function') updateMobileNotifBellVisibility(tabId);
      renderNavigation();
      window.scrollTo(0, 0);

      document.querySelectorAll('.tab-section').forEach(section => {
        section.classList.toggle('hidden', section !== target);
        section.classList.remove('tab-enter');
      });
      if (tabId === 'whats-new') markWhatsNewAsSeen();
      renderTabContent(tabId);
      if (isChangingTab) {
        void target.offsetWidth; // restart the short fade
        target.classList.add('tab-enter');
      }
    }

    const THEME_MODES = ['light', 'dark', 'auto'];
    let autoThemeTimer = null;
    let autoThemeVisibilityBound = false;

    function isDarkBySchedule(now = new Date()) {
      const hour = now.getHours();
      return hour >= 19 || hour < 7;
    }

    function resolvedTheme(now = new Date()) {
      const mode = THEME_MODES.includes(db.settings.theme) ? db.settings.theme : 'light';
      if (mode === 'auto') return isDarkBySchedule(now) ? 'dark' : 'light';
      return mode;
    }

    function isDarkMode() {
      return resolvedTheme() === 'dark';
    }

    function themeColor(token, fallback) {
      return getComputedStyle(document.documentElement).getPropertyValue(token).trim() || fallback;
    }

    function chartTextColor() {
      return themeColor('--chart-text', isDarkMode() ? '#9AA9BD' : '#667085');
    }

    function chartGridColor() {
      return themeColor('--chart-grid', isDarkMode() ? 'rgba(154, 169, 189, 0.16)' : 'rgba(102, 112, 133, 0.16)');
    }

    function chartAccentColor() {
      return themeColor('--chart-accent', isDarkMode() ? '#42D9FF' : '#087EA4');
    }

    function chartAccentRgba(alpha) {
      const rgb = themeColor('--chart-accent-rgb', isDarkMode() ? '66, 217, 255' : '8, 126, 164');
      return `rgba(${rgb}, ${alpha})`;
    }

    function chartMutedColor() {
      return themeColor('--chart-muted', isDarkMode() ? '#1B2940' : '#DCE4EE');
    }

    // Re-colour any charts already on screen when the theme changes.
    function refreshChartThemes() {
      if (typeof Chart !== 'undefined') Chart.defaults.color = chartTextColor();
      [dashboardChartInstance, bodyProgressChartInstance].forEach(chart => {
        if (!chart) return;
        const dataset = chart.data.datasets[0];
        if (dataset && chart === dashboardChartInstance) {
          dataset.backgroundColor = dataset.data.map((_, i) =>
            isDarkMode() && i < dataset.data.length - 1 ? chartMutedColor() : chartAccentColor()
          );
          dataset.hoverBackgroundColor = chartAccentColor();
        }
        if (dataset && chart === bodyProgressChartInstance) {
          dataset.borderColor = chartAccentColor();
          dataset.pointBackgroundColor = chartAccentColor();
        }
        ['x', 'y'].forEach(axis => {
          const scale = chart.options.scales[axis];
          scale.ticks.color = () => chartTextColor();
          if (scale.grid && axis === 'y') scale.grid.color = () => chartGridColor();
        });
        chart.update('none');
      });
    }

    function scheduleAutoThemeCheck() {
      if (autoThemeTimer) {
        clearTimeout(autoThemeTimer);
        autoThemeTimer = null;
      }
      if (!autoThemeVisibilityBound) {
        autoThemeVisibilityBound = true;
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && db.settings.theme === 'auto') {
            applyThemeAndUnits();
          }
        });
      }
      if (db.settings.theme !== 'auto') return;

      const now = new Date();
      const next = new Date(now);
      next.setMinutes(0, 0, 0);
      if (now.getHours() < 7) next.setHours(7);
      else if (now.getHours() < 19) next.setHours(19);
      else {
        next.setDate(next.getDate() + 1);
        next.setHours(7);
      }
      const delay = Math.max(1000, next.getTime() - now.getTime() + 1000);
      autoThemeTimer = setTimeout(() => {
        if (db.settings.theme === 'auto') applyThemeAndUnits();
      }, delay);
    }

    function applyThemeAndUnits() {
      const mode = THEME_MODES.includes(db.settings.theme) ? db.settings.theme : 'light';
      const isDark = resolvedTheme() === 'dark';
      document.documentElement.classList.toggle('dark', isDark);

      const label = document.getElementById('sidebar-theme-label');
      if (label) {
        label.textContent = mode === 'auto'
          ? `Auto (${isDark ? 'Dark' : 'Light'})`
          : (isDark ? 'Dark Mode' : 'Light Mode');
      }

      THEME_MODES.forEach(option => {
        const btn = document.getElementById(`theme-btn-${option}`);
        if (!btn) return;
        const active = mode === option;
        btn.className = unitToggleClass(active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      document.querySelectorAll('[data-theme-option]').forEach(item => {
        const active = item.getAttribute('data-theme-option') === mode;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-checked', active ? 'true' : 'false');
      });

      const mobileBtn = document.getElementById('mobile-theme-btn');
      if (mobileBtn) {
        const iconName = mode === 'auto' ? 'sun-moon' : (isDark ? 'moon' : 'sun');
        mobileBtn.innerHTML = `<i data-lucide="${iconName}" id="mobile-theme-icon" class="w-4 h-4"></i>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }

      const wUnit = weightUnitLabel();
      const lUnit = lengthUnitLabel();
      document.querySelectorAll('.unit-weight-label').forEach(el => {
        if (el.textContent.includes('(')) el.textContent = `Volume (${wUnit})`;
        else el.textContent = wUnit;
      });
      document.querySelectorAll('.unit-length-label').forEach(el => el.textContent = lUnit);
      const badge = document.getElementById('sidebar-unit-badge');
      if (badge) badge.textContent = `${wUnit.toUpperCase()} / ${lUnit.toUpperCase()}`;
      refreshChartThemes();
      scheduleAutoThemeCheck();
    }

    function setTheme(mode) {
      if (!THEME_MODES.includes(mode)) return;
      db.settings.theme = mode;
      saveDB();
      applyThemeAndUnits();
      if (activeTab === 'dashboard') renderDashboard();
      if (activeTab === 'progress') renderProgressChart();
      const msg = mode === 'auto'
        ? `Auto theme on — ${isDarkBySchedule() ? 'Dark' : 'Light'} now (Dark 7 PM–7 AM).`
        : `${mode === 'dark' ? 'Dark' : 'Light'} mode enabled.`;
      showToast(msg, 'info');
    }

    let themeMenuDismissBound = false;

    function bindThemeMenuDismiss() {
      if (themeMenuDismissBound) return;
      themeMenuDismissBound = true;
      document.addEventListener('click', event => {
        const target = event.target;
        // Ignore clicks on nodes that were just detached/replaced (e.g. Lucide SVG swaps)
        if (!target || (target instanceof Node && !target.isConnected)) return;
        const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
        const insideAnchor = (target.closest && target.closest('.theme-menu-anchor')) ||
          path.some(el => el && el.classList && el.classList.contains('theme-menu-anchor'));
        if (!insideAnchor) closeThemeMenus();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeThemeMenus();
      });
    }

    function closeThemeMenus() {
      ['sidebar', 'mobile'].forEach(scope => {
        const menu = document.getElementById(`theme-menu-${scope}`);
        const btn = document.getElementById(`${scope}-theme-btn`);
        if (menu) menu.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    function toggleThemeMenu(scope) {
      bindThemeMenuDismiss();
      const targetMenu = document.getElementById(`theme-menu-${scope}`);
      const targetBtn = document.getElementById(`${scope}-theme-btn`);
      if (!targetMenu || !targetBtn) return;
      const shouldOpen = targetMenu.classList.contains('hidden');
      closeThemeMenus();
      if (shouldOpen) {
        targetMenu.classList.remove('hidden');
        targetBtn.setAttribute('aria-expanded', 'true');
      }
    }

    // Bind once upfront so the first tap can never immediately self-dismiss
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindThemeMenuDismiss, { once: true });
    } else {
      bindThemeMenuDismiss();
    }

    function toggleTheme() {
      const idx = THEME_MODES.indexOf(db.settings.theme);
      const next = THEME_MODES[(idx + 1) % THEME_MODES.length];
      setTheme(next);
    }

    function setUnits(unitSystem) {
      db.settings.units = unitSystem;
      saveDB();
      applyThemeAndUnits();
      renderProfileTab();
      if (activeTab === 'dashboard') renderDashboard();
      showToast(`Units switched to ${UNIT_SYSTEMS[unitSystem]?.label || UNIT_SYSTEMS.metric.label}`, 'info');
    }

    /*************************************************************************
     * 6. ANALYTICS & STREAK CALCULATIONS (100% Real Stored Records)
     *************************************************************************/
    function calculateStats() {
      const completed = db.workouts.filter(w => w.status === 'completed');
      const totalWorkouts = completed.length;

      // Total Volume in stored kg
      const totalVolumeKg = completed.reduce((sum, w) => sum + (Number(w.totalVolumeKg) || 0), 0);

      // Unique workout dates sorted ascending
      const uniqueDates = [...new Set(completed.map(w => w.date))].sort();

      // Current Streak & Longest Streak
      let longestStreak = 0;
      let tempStreak = 0;
      for (let i = 0; i < uniqueDates.length; i++) {
        if (i === 0) {
          tempStreak = 1;
        } else {
          const prev = new Date(uniqueDates[i - 1] + 'T00:00:00');
          const curr = new Date(uniqueDates[i] + 'T00:00:00');
          const diffDays = Math.round((curr - prev) / 86400000);
          tempStreak = diffDays === 1 ? tempStreak + 1 : 1;
        }
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      }

      let currentStreak = 0;
      if (uniqueDates.length > 0) {
        const today = new Date(todayISO() + 'T00:00:00');
        const lastDate = new Date(uniqueDates[uniqueDates.length - 1] + 'T00:00:00');
        const gapFromToday = Math.round((today - lastDate) / 86400000);
        if (gapFromToday <= 1) {
          currentStreak = 1;
          for (let i = uniqueDates.length - 1; i > 0; i--) {
            const c = new Date(uniqueDates[i] + 'T00:00:00');
            const p = new Date(uniqueDates[i - 1] + 'T00:00:00');
            if (Math.round((c - p) / 86400000) === 1) currentStreak++;
            else break;
          }
        }
      }

      // Current week (Mon–Sun) workouts
      const now = new Date();
      const dayOfWeek = (now.getDay() + 6) % 7;
      const monday = new Date(now);
      monday.setDate(now.getDate() - dayOfWeek);
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      const thisWeekDates = new Set(
        completed
          .filter(w => {
            const d = new Date(w.date + 'T12:00:00');
            return d >= monday && d <= sunday;
          })
          .map(w => w.date)
      );

      const plannedDaysCount = db.activePlan
        ? Object.values(db.activePlan.days).filter(d => !d.isRest).length
        : 0;

      const completionRate = plannedDaysCount > 0
        ? Math.min(100, Math.round((thisWeekDates.size / plannedDaysCount) * 100))
        : (totalWorkouts > 0 ? 100 : 0);

      return {
        totalWorkouts,
        totalVolumeKg,
        currentStreak,
        longestStreak,
        weeklyCount: thisWeekDates.size,
        weeklyTarget: plannedDaysCount,
        completionRate
      };
    }

    /*************************************************************************
     * 7. ATHLETE PROGRESSION: XP, LEVELS, BADGES, CHALLENGES & STREAKS
     *************************************************************************/
    const PROGRESSION_RANKS = [
      { name: 'Rookie', icon: '🌱', minLevel: 1, maxLevel: 5, css: 'rookie' },
      { name: 'Grinder', icon: '🔥', minLevel: 6, maxLevel: 10, css: 'grinder' },
      { name: 'Athlete', icon: '💪', minLevel: 11, maxLevel: 20, css: 'athlete' },
      { name: 'Elite', icon: '⚡', minLevel: 21, maxLevel: 35, css: 'elite' },
      { name: 'Legend', icon: '👑', minLevel: 36, maxLevel: Infinity, css: 'legend' }
    ];

    const PROGRESSION_BADGES = [
      { id: 'first-rep', name: 'First Rep', description: 'Complete your first meaningful workout.', category: 'Workout', rarity: 'common', icon: 'dumbbell', metric: 'workouts', target: 1 },
      { id: 'getting-started', name: 'Getting Started', description: 'Complete 5 workouts.', category: 'Workout', rarity: 'common', icon: 'footprints', metric: 'workouts', target: 5 },
      { id: 'ten-sessions', name: '10 Sessions', description: 'Complete 10 workouts.', category: 'Workout', rarity: 'rare', icon: 'activity', metric: 'workouts', target: 10 },
      { id: 'beast-mode', name: 'Beast Mode', description: 'Complete 25 workouts.', category: 'Workout', rarity: 'epic', icon: 'zap', metric: 'workouts', target: 25 },
      { id: 'fifty-sessions', name: '50 Sessions', description: 'Complete 50 workouts.', category: 'Workout', rarity: 'epic', icon: 'award', metric: 'workouts', target: 50 },
      { id: 'century-club', name: 'Century Club', description: 'Complete 100 workouts.', category: 'Workout', rarity: 'legendary', icon: 'trophy', metric: 'workouts', target: 100 },
      { id: 'first-streak', name: 'First Streak', description: 'Log workouts on 3 consecutive calendar days.', category: 'Consistency', rarity: 'common', icon: 'flame', metric: 'longestStreak', target: 3 },
      { id: 'on-fire', name: 'On Fire', description: 'Log workouts on 7 consecutive calendar days.', category: 'Consistency', rarity: 'rare', icon: 'flame', metric: 'longestStreak', target: 7 },
      { id: 'unstoppable', name: 'Unstoppable', description: 'Log workouts on 14 consecutive calendar days.', category: 'Consistency', rarity: 'epic', icon: 'trending-up', metric: 'longestStreak', target: 14 },
      { id: 'iron-discipline', name: 'Iron Discipline', description: 'Log workouts on 30 consecutive calendar days.', category: 'Consistency', rarity: 'legendary', icon: 'shield-check', metric: 'longestStreak', target: 30 },
      { id: 'consistent-athlete', name: 'Consistent Athlete', description: 'Meet your weekly workout goal for 12 consecutive weeks.', category: 'Consistency', rarity: 'legendary', icon: 'calendar-check', metric: 'weeklyConsistency', target: 12 },
      { id: 'pr-hunter', name: 'PR Hunter', description: 'Set your first personal record.', category: 'Strength', rarity: 'common', icon: 'bar-chart-3', metric: 'personalRecords', target: 1 },
      { id: 'record-breaker', name: 'Record Breaker', description: 'Set 5 personal records.', category: 'Strength', rarity: 'rare', icon: 'medal', metric: 'personalRecords', target: 5 },
      { id: 'strength-journey', name: 'Strength progress', description: 'Set 10 personal records.', category: 'Strength', rarity: 'epic', icon: 'dumbbell', metric: 'personalRecords', target: 10 },
      { id: 'heavy-lifter', name: 'Heavy Lifter', description: 'Reach your chosen exercise strength milestone.', category: 'Strength', rarity: 'legendary', icon: 'weight', metric: 'strengthMilestone', target: 1 },
      { id: 'tracking-started', name: 'Tracking Started', description: 'Add your first body progress entry.', category: 'Progress', rarity: 'common', icon: 'ruler', metric: 'measurements', target: 1 },
      { id: 'progress-tracker', name: 'Progress Tracker', description: 'Add 5 body progress entries.', category: 'Progress', rarity: 'rare', icon: 'chart-no-axes-combined', metric: 'measurements', target: 5 },
      { id: 'progress-pro', name: 'Progress Pro', description: 'Add 10 body progress entries.', category: 'Progress', rarity: 'epic', icon: 'chart-no-axes-combined', metric: 'measurements', target: 10 },
      { id: 'monthly-consistency', name: 'Monthly Consistency', description: 'Log body progress in 3 different months.', category: 'Progress', rarity: 'rare', icon: 'calendar-days', metric: 'progressMonths', target: 3 }
    ];

    const XP_REWARDS = {
      workout: 50,
      plannedWorkout: 20,
      personalRecord: 75,
      dailyChallenge: 50,
      weeklyChallenge: 100,
      weeklyTarget: 100,
      measurement: 15,
      firstWorkoutOfDay: 10
    };

    function xpThresholdForLevel(level) {
      if (level <= 1) return 0;
      if (level <= 6) return (level - 1) * 100;
      if (level <= 11) return 500 + (level - 6) * 200;
      if (level <= 21) return 1500 + (level - 11) * 250;
      if (level <= 36) return Math.round(4000 + (level - 21) * (4000 / 15));
      return 8000 + (level - 36) * 300;
    }

    function levelForXP(totalXp) {
      const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
      if (xp >= 8000) return 36 + Math.floor((xp - 8000) / 300);
      let level = 1;
      while (level < 36 && xp >= xpThresholdForLevel(level + 1)) level++;
      return level;
    }

    function rankForLevel(level) {
      return PROGRESSION_RANKS.find(rank => level >= rank.minLevel && level <= rank.maxLevel) || PROGRESSION_RANKS[0];
    }

    function getLevelProgress(totalXp) {
      const level = levelForXP(totalXp);
      const start = xpThresholdForLevel(level);
      const next = xpThresholdForLevel(level + 1);
      return {
        level,
        start,
        next,
        earned: Math.max(0, Math.floor(Number(totalXp) || 0) - start),
        needed: Math.max(0, next - Math.max(0, Math.floor(Number(totalXp) || 0))),
        percent: Math.min(100, Math.max(0, ((totalXp - start) / Math.max(1, next - start)) * 100))
      };
    }

    function isValidProgressionDate(value) {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(`${value}T12:00:00`);
      return !Number.isNaN(date.getTime()) && isoDateFromLocalDate(date) === value;
    }

    function localDateOrdinal(dateKey) {
      if (!isValidProgressionDate(dateKey)) return null;
      const [year, month, day] = dateKey.split('-').map(Number);
      return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
    }

    function isoDateFromLocalDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    function progressionWeekStart(dateKey) {
      const date = new Date(`${dateKey}T12:00:00`);
      date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
      return isoDateFromLocalDate(date);
    }

    function progressionWeekEnd(weekStart) {
      const date = new Date(`${weekStart}T12:00:00`);
      date.setDate(date.getDate() + 6);
      return isoDateFromLocalDate(date);
    }

    function dateKeyWeekday(dateKey) {
      return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${dateKey}T12:00:00`).getDay()];
    }

    function progressionRecordHasActivity(workout) {
      if (Number(workout.totalSets) > 0) return true;
      return (Array.isArray(workout.exercises) ? workout.exercises : []).some(exercise =>
        !exercise.skipped && (Array.isArray(exercise.sets) ? exercise.sets : []).some(set =>
          set.completed || (Number(set.weightKg) > 0 && Number(set.reps) > 0)
        )
      );
    }

    function getProgressionWorkouts() {
      const records = [];
      const ids = new Set();
      (Array.isArray(db.workouts) ? db.workouts : []).forEach((workout, index) => {
        if (!workout || workout.status !== 'completed' || !isValidProgressionDate(workout.date) ||
            workout.isDemo === true || /^demo_/i.test(String(workout.id || '')) ||
            !progressionRecordHasActivity(workout)) return;
        if (!workout.id) workout.id = `legacy-workout-${workout.date}-${index}`;
        const id = String(workout.id);
        if (ids.has(id)) return;
        ids.add(id);
        records.push({ ...workout, id, _order: index });
      });
      return records.sort((a, b) =>
        a.date.localeCompare(b.date) ||
        String(a.completedAt || '').localeCompare(String(b.completedAt || '')) ||
        a._order - b._order
      );
    }

    function getProgressionMeasurements() {
      const records = [];
      const ids = new Set();
      (Array.isArray(db.measurements) ? db.measurements : []).forEach((measurement, index) => {
        if (!measurement || !isValidProgressionDate(measurement.date) ||
            measurement.isDemo === true || /^dm_/i.test(String(measurement.id || ''))) return;
        if (!measurement.id) measurement.id = `legacy-measurement-${measurement.date}-${index}`;
        const id = String(measurement.id);
        if (ids.has(id)) return;
        ids.add(id);
        records.push({ ...measurement, id, _order: index });
      });
      return records.sort((a, b) => a.date.localeCompare(b.date) || a._order - b._order);
    }

    function deriveProgressionPRs(workouts) {
      const bestByExercise = new Map();
      const results = [];
      workouts.forEach(workout => {
        const recordedInWorkout = new Set();
        (Array.isArray(workout.exercises) ? workout.exercises : []).forEach(exercise => {
          if (!exercise || exercise.skipped || !exercise.name) return;
          const name = String(exercise.name).trim();
          const key = name.toLocaleLowerCase();
          (Array.isArray(exercise.sets) ? exercise.sets : []).forEach(set => {
            const weightKg = Number(set.weightKg) || 0;
            const reps = Number(set.reps) || 0;
            if (weightKg <= 0 || reps <= 0 || (!set.completed && !(weightKg > 0 && reps > 0))) return;
            if (weightKg > (bestByExercise.get(key) || 0)) {
              bestByExercise.set(key, weightKg);
              if (!recordedInWorkout.has(key)) {
                results.push({ id: `pr:${workout.id}:${encodeURIComponent(key)}`, workoutId: workout.id, exerciseName: name, weightKg, date: workout.date });
                recordedInWorkout.add(key);
              }
            }
          });
        });
      });
      return results;
    }

    function calculateProgressionStreaks(workouts) {
      const activeDates = [...new Set(workouts.map(workout => workout.date))].sort();
      let longest = 0;
      let currentRun = 0;
      let previousOrdinal = null;
      const runEnds = [];
      activeDates.forEach(date => {
        const ordinal = localDateOrdinal(date);
        currentRun = previousOrdinal !== null && ordinal - previousOrdinal === 1 ? currentRun + 1 : 1;
        if (currentRun > longest) longest = currentRun;
        runEnds.push({ date, length: currentRun });
        previousOrdinal = ordinal;
      });
      const latestDate = activeDates[activeDates.length - 1];
      const gap = latestDate ? localDayGap(todayISO(), latestDate) : null;
      let current = 0;
      if (latestDate && gap !== null && gap >= 0 && gap <= 1) {
        current = 1;
        for (let i = activeDates.length - 1; i > 0; i--) {
          if (localDayGap(activeDates[i], activeDates[i - 1]) !== 1) break;
          current++;
        }
      }
      return { activeDates, current, longest, totalActiveDays: activeDates.length, runEnds };
    }

    function localDayGap(later, earlier) {
      const laterOrdinal = localDateOrdinal(later);
      const earlierOrdinal = localDateOrdinal(earlier);
      return laterOrdinal === null || earlierOrdinal === null ? null : laterOrdinal - earlierOrdinal;
    }

    function getWeeklyGoalThreshold() {
      const plannedDays = db.activePlan?.days
        ? Object.values(db.activePlan.days).filter(day => day && !day.isRest).length
        : 0;
      if (db.activePlan?.days) return plannedDays || 3;
      const selectedDays = getScheduledDays().length;
      return selectedDays || 3;
    }

    function calculateWeeklyConsistency(workouts) {
      const byWeek = new Map();
      workouts.forEach(workout => {
        const weekStart = progressionWeekStart(workout.date);
        if (!byWeek.has(weekStart)) byWeek.set(weekStart, []);
        byWeek.get(weekStart).push(workout);
      });
      const threshold = getWeeklyGoalThreshold();
      const completedWeeks = [...byWeek.entries()]
        .filter(([, records]) => records.length >= threshold)
        .map(([weekStart]) => weekStart)
        .sort();
      let longestRun = 0;
      let run = 0;
      let previous = null;
      let unlockWeek = null;
      completedWeeks.forEach(weekStart => {
        run = previous && localDayGap(weekStart, previous) === 7 ? run + 1 : 1;
        if (run > longestRun) {
          longestRun = run;
          unlockWeek = progressionWeekEnd(weekStart);
        }
        previous = weekStart;
      });
      return { count: longestRun, threshold, completedWeeks, unlockWeek };
    }

    function getProgressionFacts() {
      const workouts = getProgressionWorkouts();
      const measurements = getProgressionMeasurements();
      const prs = deriveProgressionPRs(workouts);
      const streaks = calculateProgressionStreaks(workouts);
      const weekConsistency = calculateWeeklyConsistency(workouts);
      const progressMonths = [...new Set(measurements.map(entry => entry.date.slice(0, 7)))].sort();
      const strengthMilestone = db.progression.strengthMilestone;
      const milestoneLifts = strengthMilestone.exerciseName
        ? (Array.isArray(db.workouts) ? db.workouts : [])
          .filter(workout => workout && workout.status === 'completed' && !workout.isDemo && !/^demo_/i.test(String(workout.id || '')))
          .flatMap(workout => (Array.isArray(workout.exercises) ? workout.exercises : [])
            .filter(exercise => exercise && !exercise.skipped &&
              String(exercise.name || '').toLocaleLowerCase() === strengthMilestone.exerciseName.toLocaleLowerCase())
            .flatMap(exercise => (Array.isArray(exercise.sets) ? exercise.sets : [])
              .filter(set => Number(set.weightKg) >= Number(strengthMilestone.targetKg) && Number(set.reps) > 0)
              .map(() => workout.date)))
          .sort()
        : [];
      return {
        workouts,
        measurements,
        prs,
        streaks,
        weeklyConsistency: weekConsistency,
        progressMonths,
        strengthMilestone,
        milestoneLifts
      };
    }

    function badgeProgressValues(facts) {
      return {
        workouts: facts.workouts.length,
        longestStreak: facts.streaks.longest,
        weeklyConsistency: facts.weeklyConsistency.count,
        personalRecords: facts.prs.length,
        strengthMilestone: facts.milestoneLifts.length ? 1 : 0,
        measurements: facts.measurements.length,
        progressMonths: facts.progressMonths.length
      };
    }

    function badgeUnlockDate(badge, facts) {
      if (badge.metric === 'workouts') return facts.workouts[badge.target - 1]?.date || todayISO();
      if (badge.metric === 'personalRecords') return facts.prs[badge.target - 1]?.date || todayISO();
      if (badge.metric === 'measurements') return facts.measurements[badge.target - 1]?.date || todayISO();
      if (badge.metric === 'progressMonths') {
        const month = facts.progressMonths[badge.target - 1];
        return facts.measurements.find(entry => entry.date.startsWith(month || ''))?.date || todayISO();
      }
      if (badge.metric === 'longestStreak') {
        return facts.streaks.runEnds.find(run => run.length >= badge.target)?.date || todayISO();
      }
      if (badge.metric === 'weeklyConsistency') return facts.weeklyConsistency.unlockWeek || todayISO();
      if (badge.metric === 'strengthMilestone') return facts.milestoneLifts[0] || todayISO();
      return todayISO();
    }

    function buildBadgeProgress(facts) {
      const values = badgeProgressValues(facts);
      const unlocks = db.progression.unlockedBadges;
      const computed = {};
      PROGRESSION_BADGES.forEach(badge => {
        const unlocked = !!unlocks[badge.id];
        const value = unlocked ? badge.target : Math.min(badge.target, Number(values[badge.metric]) || 0);
        computed[badge.id] = {
          value,
          target: badge.target,
          percent: Math.min(100, (value / badge.target) * 100),
          unlocked,
          unlockedAt: unlocks[badge.id]?.unlockedAt || null
        };
      });
      return computed;
    }

    function getScheduledDays() {
      if (db.activePlan?.days) {
        return Object.keys(db.activePlan.days).filter(day => db.activePlan.days[day] && !db.activePlan.days[day].isRest);
      }
      return Array.isArray(db.planBuilder.selectedDays) ? db.planBuilder.selectedDays : [];
    }

    function createDailyChallenge(dateKey) {
      const weekday = dateKeyWeekday(dateKey);
      const scheduled = getScheduledDays().includes(weekday);
      const plannedDay = db.activePlan?.days?.[weekday];
      const plannedExerciseNames = Array.isArray(plannedDay?.exercises)
        ? plannedDay.exercises.map(exercise => String(exercise.name || '').toLocaleLowerCase())
        : [];
      const exerciseNames = plannedExerciseNames.length
        ? plannedExerciseNames
        : getProgressionWorkouts().flatMap(workout => (workout.exercises || []).map(exercise => String(exercise.name || '').toLocaleLowerCase()));
      const hasStrengthBaseline = getProgressionWorkouts()
        .filter(workout => workout.date < dateKey)
        .some(workout => (workout.exercises || []).some(exercise =>
          exerciseNames.includes(String(exercise.name || '').toLocaleLowerCase()) &&
          (exercise.sets || []).some(set => Number(set.weightKg) > 0 && Number(set.reps) > 0)
        ));
      const isProgressionPRDay = scheduled && hasStrengthBaseline && localDateOrdinal(dateKey) % 7 === 3;
      let type = 'rest';
      let title = 'Recovery day';
      let description = 'No workout challenge today. Stick to your plan and let recovery do its thing.';
      let rewardXp = 0;

      if (isProgressionPRDay) {
        type = 'personal_record';
        title = 'Set a new personal record';
        description = 'Look for a small best in your normal working sets. No max-out attempt needed.';
        rewardXp = XP_REWARDS.dailyChallenge;
      } else if (scheduled && plannedDay && !plannedDay.isRest) {
        type = 'planned_workout';
        title = 'Complete today’s planned workout';
        description = 'Finish the session already on your game plan. Recovery days stay part of the plan.';
        rewardXp = XP_REWARDS.dailyChallenge;
      } else if (scheduled && !db.activePlan) {
        type = 'workout';
        title = 'Complete one workout';
        description = 'Log one meaningful session on a day you selected for training.';
        rewardXp = XP_REWARDS.dailyChallenge;
      } else {
        const recentMeasurement = getProgressionMeasurements().some(entry => {
          const gap = localDayGap(dateKey, entry.date);
          return gap !== null && gap >= 0 && gap < 7;
        });
        if (!recentMeasurement) {
          type = 'progress_entry';
          title = 'Log a progress check-in';
          description = 'Add a useful body measurement when it suits you; daily weigh-ins are not required.';
          rewardXp = XP_REWARDS.dailyChallenge;
        }
      }

      return {
        id: `daily:${dateKey}:${type}`,
        cadence: 'daily',
        type,
        periodKey: dateKey,
        title,
        description,
        target: type === 'rest' ? 0 : 1,
        progress: 0,
        rewardXp,
        status: type === 'rest' ? 'rest' : 'active',
        completedAt: null,
        rewarded: false
      };
    }

    function createWeeklyChallenge(weekStart) {
      const hasActivePlan = !!db.activePlan?.days;
      const scheduledDays = hasActivePlan
        ? Object.values(db.activePlan.days).filter(day => day && !day.isRest).length
        : 0;
      const selectedDays = getScheduledDays().length;
      const workoutTarget = hasActivePlan ? scheduledDays : (selectedDays ? Math.min(4, selectedDays) : 0);
      const weekIndex = Math.floor(localDateOrdinal(weekStart) / 7);
      const hasStrengthBaseline = getProgressionWorkouts().some(workout =>
        (workout.exercises || []).some(exercise =>
          !exercise.skipped && (exercise.sets || []).some(set => Number(set.weightKg) > 0 && Number(set.reps) > 0)
        )
      );
      const hasWorkoutSchedule = workoutTarget > 0;
      const isPRWeek = hasWorkoutSchedule && hasStrengthBaseline && Math.abs(weekIndex % 4) === 0;
      const isConsistencyWeek = hasWorkoutSchedule && !isPRWeek && !scheduledDays && Math.abs(weekIndex % 3) === 2;
      const type = !hasWorkoutSchedule
        ? 'rest'
        : isPRWeek
          ? 'personal_record'
          : scheduledDays > 0 ? 'planned_workouts' : 'workouts';
      const target = type === 'rest' ? 0 : type === 'personal_record' ? 1 : scheduledDays > 0 ? scheduledDays : workoutTarget;
      return {
        id: `weekly:${weekStart}:${type}:${target}`,
        cadence: 'weekly',
        type,
        periodKey: weekStart,
        title: isPRWeek
          ? 'Achieve one new personal record'
          : !hasWorkoutSchedule
            ? 'Recovery week'
          : scheduledDays > 0
            ? 'Complete this week’s planned sessions'
            : isConsistencyWeek
              ? 'Maintain your weekly consistency goal'
              : `Complete ${workoutTarget} workouts this week`,
        description: isPRWeek
          ? 'Notice a new best in your regular training. No max-out attempt is needed.'
          : !hasWorkoutSchedule
            ? 'No workouts are scheduled this week. Keep recovery in your plan or choose training days in your game plan.'
          : scheduledDays > 0
            ? `Complete the ${scheduledDays} workout${scheduledDays === 1 ? '' : 's'} on your saved schedule.`
            : `Complete ${workoutTarget} meaningful sessions across the week, with rest days as needed.`,
        target,
        workoutTarget,
        workoutTargetType: hasActivePlan ? 'planned_workouts' : 'workouts',
        workoutTargetProgress: 0,
        progress: 0,
        rewardXp: XP_REWARDS.weeklyChallenge,
        status: type === 'rest' ? 'rest' : 'active',
        completedAt: null,
        rewarded: false,
        weeklyTargetRewarded: false,
        weeklyTargetBaseline: false
      };
    }

    function archiveChallenge(challenge, state) {
      if (!challenge || challenge.type === 'rest' || state.history.some(item => item.id === challenge.id)) return;
      if (challenge.status === 'active') challenge.status = 'expired';
      state.history.push(challenge);
      if (state.history.length > 500) state.history.splice(0, state.history.length - 500);
    }

    function refreshChallengePeriods(state) {
      const today = todayISO();
      const weekStart = progressionWeekStart(today);
      if (!state.daily || state.daily.periodKey !== today) {
        archiveChallenge(state.daily, state);
        state.daily = createDailyChallenge(today);
      }
      if (!state.weekly || state.weekly.periodKey !== weekStart) {
        archiveChallenge(state.weekly, state);
        state.weekly = createWeeklyChallenge(weekStart);
      }
    }

    let challengeRefreshTimer = null;
    function scheduleChallengeBoundaryRefresh() {
      if (challengeRefreshTimer) clearTimeout(challengeRefreshTimer);
      const nextDay = new Date();
      nextDay.setHours(24, 0, 250, 0);
      challengeRefreshTimer = setTimeout(() => {
        challengeRefreshTimer = null;
        refreshChallengePeriods(db.progression.challengeState);
        saveDB();
        if (activeTab === 'levelup') renderLevelUpTab();
        if (activeTab === 'dashboard') renderDashboardProgression();
        scheduleChallengeBoundaryRefresh();
      }, Math.max(1000, nextDay.getTime() - Date.now()));
    }

    function challengeProgress(challenge, facts) {
      const from = challenge.cadence === 'daily' ? challenge.periodKey : challenge.periodKey;
      const to = challenge.cadence === 'daily' ? challenge.periodKey : progressionWeekEnd(challenge.periodKey);
      if (challenge.type === 'planned_workout') {
        return facts.workouts.filter(workout => workout.date === from && workout.plannedWorkout).length;
      }
      if (challenge.type === 'workout') {
        return facts.workouts.filter(workout => workout.date === from).length;
      }
      if (challenge.type === 'progress_entry') {
        return facts.measurements.filter(entry => entry.date === from).length;
      }
      if (challenge.type === 'planned_workouts') {
        return new Set(facts.workouts
          .filter(workout => workout.date >= from && workout.date <= to && workout.plannedWorkout)
          .map(workout => workout.date)).size;
      }
      if (challenge.type === 'workouts') {
        return facts.workouts.filter(workout => workout.date >= from && workout.date <= to).length;
      }
      if (challenge.type === 'personal_record') {
        return facts.prs.filter(pr => pr.date >= from && pr.date <= to).length;
      }
      return 0;
    }

    function updateChallenge(challenge, facts, baseline) {
      if (!challenge || challenge.type === 'rest' || challenge.status === 'expired') return;
      const wasComplete = challenge.status === 'completed';
      const progress = challengeProgress(challenge, facts);
      challenge.progress = Math.min(challenge.target, progress);
      const complete = challenge.target > 0 && progress >= challenge.target;
      if (complete) {
        challenge.status = 'completed';
        if (!wasComplete) {
          challenge.completedAt = new Date().toISOString();
          challenge.completedDate = todayISO();
          challenge.rewarded = !baseline;
        }
      } else if (wasComplete) {
        challenge.status = challenge.cadence === 'daily' && challenge.periodKey !== todayISO() ||
          challenge.cadence === 'weekly' && challenge.periodKey !== progressionWeekStart(todayISO())
          ? 'expired'
          : 'active';
        challenge.completedAt = null;
        challenge.completedDate = null;
        challenge.rewarded = false;
        challenge.weeklyTargetRewarded = false;
      }
      if (challenge.cadence === 'weekly') {
        const from = challenge.periodKey;
        const to = progressionWeekEnd(challenge.periodKey);
        const workoutTarget = Math.max(0, Number(challenge.workoutTarget) || 0);
        const targetProgress = challenge.workoutTargetType === 'planned_workouts'
          ? new Set(facts.workouts
            .filter(workout => workout.date >= from && workout.date <= to && workout.plannedWorkout)
            .map(workout => workout.date)).size
          : facts.workouts.filter(workout => workout.date >= from && workout.date <= to).length;
        challenge.workoutTargetProgress = targetProgress;
        if (!workoutTarget) return;
        if (targetProgress < workoutTarget) {
          challenge.weeklyTargetRewarded = false;
          challenge.weeklyTargetBaseline = false;
        } else if (baseline && !challenge.weeklyTargetRewarded) challenge.weeklyTargetBaseline = true;
        else if (!challenge.weeklyTargetRewarded && !challenge.weeklyTargetBaseline) challenge.weeklyTargetRewarded = true;
      }
    }

    function makeXpTransaction(id, activity, date, amount, sourceType, sourceId) {
      return { id, activity, date, amount, sourceType, sourceId };
    }

    function buildXpTransactions(facts) {
      const transactions = new Map();
      const add = transaction => {
        if (!transactions.has(transaction.id)) transactions.set(transaction.id, transaction);
      };
      const dayWorkouts = new Map();
      facts.workouts.forEach(workout => {
        const baseId = `workout:${workout.id}`;
        add(makeXpTransaction(`${baseId}:complete`, 'Workout completed', workout.date, XP_REWARDS.workout, 'workout', workout.id));
        if (workout.plannedWorkout) {
          add(makeXpTransaction(`${baseId}:planned`, 'Planned workout bonus', workout.date, XP_REWARDS.plannedWorkout, 'workout', workout.id));
        }
        if (!dayWorkouts.has(workout.date)) dayWorkouts.set(workout.date, workout.id);
      });
      dayWorkouts.forEach((workoutId, date) => {
        add(makeXpTransaction(`first-workout:${date}`, 'First workout of the day', date, XP_REWARDS.firstWorkoutOfDay, 'workout', workoutId));
      });
      facts.prs.forEach(pr => {
        add(makeXpTransaction(pr.id, `Personal record · ${pr.exerciseName}`, pr.date, XP_REWARDS.personalRecord, 'workout', pr.workoutId));
      });
      facts.measurements.forEach(entry => {
        add(makeXpTransaction(`measurement:${entry.id}:logged`, 'Body progress entry', entry.date, XP_REWARDS.measurement, 'measurement', entry.id));
      });

      const challengeState = db.progression.challengeState;
      const challenges = [...challengeState.history, challengeState.daily, challengeState.weekly].filter(Boolean);
      challenges.forEach(challenge => {
        if (challenge.status === 'completed' && challenge.rewarded && challenge.rewardXp > 0) {
          add(makeXpTransaction(
            `challenge:${challenge.id}:complete`,
            `${challenge.cadence === 'daily' ? 'Daily' : 'Weekly'} challenge completed`,
            challenge.completedDate || challenge.periodKey,
            challenge.rewardXp,
            'challenge',
            challenge.id
          ));
        }
        if (challenge.cadence === 'weekly' && challenge.weeklyTargetRewarded) {
          add(makeXpTransaction(
            `weekly-target:${challenge.periodKey}`,
            'Weekly workout target reached',
            challenge.completedDate || challenge.periodKey,
            XP_REWARDS.weeklyTarget,
            'challenge',
            challenge.id
          ));
        }
      });
      return [...transactions.values()].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    }

    function reconcileProgression() {
      db.progression = normalizeProgression(db.progression);
      const progression = db.progression;
      const baseline = progression.schemaVersion < 1;
      const previousXp = progression.xpTransactions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const previousLevel = progression.currentLevel || levelForXP(previousXp);
      refreshChallengePeriods(progression.challengeState);
      const facts = getProgressionFacts();
      [progression.challengeState.daily, progression.challengeState.weekly].forEach(challenge =>
        updateChallenge(challenge, facts, baseline)
      );
      progression.challengeState.history.forEach(challenge => updateChallenge(challenge, facts, baseline));

      const unlockedBadgeIds = [];
      const badgeValues = badgeProgressValues(facts);
      PROGRESSION_BADGES.forEach(badge => {
        if ((Number(badgeValues[badge.metric]) || 0) < badge.target || progression.unlockedBadges[badge.id]) return;
        const earnedDate = badgeUnlockDate(badge, facts);
        const unlockedAt = new Date(`${earnedDate}T12:00:00`).toISOString();
        const sourceEventId = badge.metric === 'workouts'
          ? facts.workouts[badge.target - 1]?.id
          : badge.metric === 'personalRecords'
            ? facts.prs[badge.target - 1]?.id
            : badge.metric === 'measurements'
              ? facts.measurements[badge.target - 1]?.id
              : badge.id;
        progression.unlockedBadges[badge.id] = { unlockedAt, sourceEventId: sourceEventId || badge.id };
        if (!baseline) unlockedBadgeIds.push(badge.id);
      });

      const transactions = buildXpTransactions(facts);
      const totalXp = transactions.reduce((sum, item) => sum + item.amount, 0);
      const newLevel = levelForXP(totalXp);
      const xpEarned = Math.max(0, totalXp - previousXp);
      const processed = new Set(progression.processedEventIds);
      transactions.forEach(transaction => processed.add(transaction.id));

      let leveledUp = null;
      if (!baseline && newLevel > previousLevel) {
        const newlyReached = [];
        for (let level = previousLevel + 1; level <= newLevel; level++) {
          const eventId = `level-up:${level}`;
          if (!processed.has(eventId)) newlyReached.push(level);
          processed.add(eventId);
        }
        if (newlyReached.length) {
          leveledUp = {
            fromLevel: previousLevel,
            toLevel: newLevel,
            fromRank: rankForLevel(previousLevel),
            toRank: rankForLevel(newLevel)
          };
        }
      }

      progression.schemaVersion = 1;
      progression.xpTransactions = transactions;
      progression.processedEventIds = [...processed];
      progression.currentLevel = newLevel;
      progression.streaks = {
        current: facts.streaks.current,
        longest: facts.streaks.longest,
        totalActiveDays: facts.streaks.totalActiveDays
      };
      progression.achievementProgress = buildBadgeProgress(facts);

      if (!baseline && (unlockedBadgeIds.length || leveledUp)) {
        const badgeQueue = unlockedBadgeIds.map((badgeId, index) => ({
          id: `badge:${badgeId}`,
          type: 'badge',
          badgeId,
          earnedAt: progression.unlockedBadges[badgeId].unlockedAt,
          xpAwarded: index === 0 ? xpEarned : 0,
          levelUp: index === 0 ? leveledUp : null
        }));
        if (badgeQueue.length && leveledUp && !badgeQueue[0].levelUp) badgeQueue[0].levelUp = leveledUp;
        if (!badgeQueue.length && leveledUp) {
          badgeQueue.push({ id: `level-up:${newLevel}`, type: 'level-up', ...leveledUp, earnedAt: new Date().toISOString(), xpAwarded });
        }
        const queuedIds = new Set(progression.pendingCelebrations.map(item => item.id));
        badgeQueue.forEach(item => {
          if (!queuedIds.has(item.id)) progression.pendingCelebrations.push(item);
        });
      }

      return { xpEarned, unlockedBadgeIds, leveledUp, totalXp };
    }

    function showProgressionFeedback(changes) {
      if (changes && changes.xpEarned > 0) {
        showToast(`+${changes.xpEarned} XP added to your total. Keep showing up! ⚡`, 'success');
      }
      if (changes && changes.unlockedBadgeIds.length && changes.xpEarned === 0) {
        showToast('New achievement unlocked! Check your Achievements page.', 'success');
      }
      scheduleProgressionCelebration();
    }

    function presentNextProgressionCelebration() {
      const overlay = document.getElementById('progression-celebration');
      const state = db.progression;
      if (!overlay || !state.pendingCelebrations.length || db.activeSession ||
          !document.getElementById('modal-backdrop').classList.contains('hidden')) return;
      const item = state.pendingCelebrations[0];
      const badge = item.type === 'badge' ? PROGRESSION_BADGES.find(entry => entry.id === item.badgeId) : null;
      const rarity = badge ? badge.rarity : 'legendary';
      const rank = item.type === 'level-up' ? rankForLevel(item.toLevel) : null;
      const levelMarkup = item.levelUp || item.type === 'level-up'
        ? `<p class="progression-celebration-level">LEVEL ${item.levelUp?.toLevel || item.toLevel} UNLOCKED · ${esc(item.levelUp?.toRank?.name || item.toRank?.name || rank?.name || '')}</p>
           <p class="progression-celebration-rank">${esc(item.levelUp?.fromRank?.name || item.fromRank?.name || '')} → ${esc(item.levelUp?.toRank?.name || item.toRank?.name || rank?.name || '')}</p>`
        : '';
      const icon = badge ? badge.icon : 'trending-up';
      const title = badge ? badge.name : `Level ${item.toLevel}`;
      const description = badge ? badge.description : `You reached level ${item.toLevel}. Keep building your momentum.`;
      const category = badge ? badge.category : 'Athlete Progression';
      const rewardMarkup = item.xpAwarded > 0
        ? `<strong>+${item.xpAwarded} XP</strong><span>Already added to your total</span>`
        : '<strong>Badge unlocked</strong><span>Your progress is already saved</span>';
      overlay.innerHTML = `
        <div class="progression-celebration-glow" aria-hidden="true"></div>
        <div class="progression-particles" aria-hidden="true">${Array.from({ length: 18 }, (_, index) => `<i style="--particle-index:${index}"></i>`).join('')}</div>
        <div class="progression-celebration-content rarity-${rarity}" role="dialog" aria-modal="true" aria-labelledby="progression-celebration-title" aria-describedby="progression-celebration-description">
          <p class="progression-celebration-kicker">bodYBhai ACHIEVEMENT</p>
          <div class="progression-badge-art rarity-${rarity}"><span class="progression-badge-ring"></span><i data-lucide="${esc(icon)}"></i></div>
          <p class="progression-celebration-rarity">${esc(rarity)} · ${esc(category)}</p>
          <h2 id="progression-celebration-title">${esc(title)}</h2>
          <p id="progression-celebration-description">${esc(description)}</p>
          ${levelMarkup}
          <div class="progression-celebration-reward">${rewardMarkup}</div>
          <button type="button" class="btn-primary progression-continue" data-click="[[&quot;dismissProgressionCelebration&quot;,${inlineJsArg(item.id)}]]">CONTINUE</button>
        </div>`;
      overlay.classList.remove('hidden');
      document.body.classList.add('progression-overlay-open');
      lucide.createIcons();
      overlay.querySelector('.progression-continue')?.focus();
    }

    let progressionCelebrationTimer = null;
    function scheduleProgressionCelebration() {
      if (progressionCelebrationTimer) clearTimeout(progressionCelebrationTimer);
      progressionCelebrationTimer = setTimeout(() => {
        progressionCelebrationTimer = null;
        presentNextProgressionCelebration();
      }, 120);
    }

    function dismissProgressionCelebration(id) {
      const state = db.progression;
      if (state.pendingCelebrations[0]?.id !== id) return;
      state.pendingCelebrations.shift();
      const overlay = document.getElementById('progression-celebration');
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      document.body.classList.remove('progression-overlay-open');
      saveDB();
      scheduleProgressionCelebration();
    }

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const overlay = document.getElementById('progression-celebration');
      if (overlay && !overlay.classList.contains('hidden')) {
        const item = db.progression.pendingCelebrations[0];
        if (item) dismissProgressionCelebration(item.id);
      }
    });

    function renderDashboardProgression() {
      const mount = document.getElementById('dashboard-progression-preview');
      if (!mount) return;
      const state = db.progression;
      const totalXp = state.xpTransactions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const level = getLevelProgress(totalXp);
      const rank = rankForLevel(level.level);
      const unlocked = Object.keys(state.unlockedBadges);
      const latestBadgeId = Object.entries(state.unlockedBadges)
        .sort((a, b) => String(b[1].unlockedAt || '').localeCompare(String(a[1].unlockedAt || '')))[0]?.[0];
      const latestBadge = PROGRESSION_BADGES.find(badge => badge.id === latestBadgeId);
      const challenge = state.challengeState.daily?.status === 'active'
        ? state.challengeState.daily
        : state.challengeState.weekly?.status !== 'rest' ? state.challengeState.weekly : null;
      mount.innerHTML = `
        <div class="progression-preview-card surface-card">
          <div class="progression-preview-main">
            <div class="progression-rank-mark rank-${rank.css}"><span>${rank.icon}</span><small>LV ${level.level}</small></div>
            <div class="progression-preview-copy">
              <p class="progression-kicker">YOUR ATHLETE LEVEL</p>
              <h2>${esc(rank.name)} <span>· Level ${level.level}</span></h2>
              <p>${totalXp.toLocaleString()} XP total · ${level.needed.toLocaleString()} XP to next level</p>
              <div class="progression-track" role="progressbar" aria-label="Progress to next level" aria-valuenow="${Math.round(level.percent)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${level.percent}%"></span></div>
            </div>
          </div>
          <div class="progression-preview-meta">
            <span><i data-lucide="flame"></i>${state.streaks.current} day streak</span>
            <span><i data-lucide="medal"></i>${unlocked.length} badges</span>
            <span class="progression-latest-badge">${latestBadge ? `${esc(latestBadge.name)} unlocked` : 'Your first badge is waiting'}</span>
          </div>
          ${challenge ? `<p class="progression-preview-challenge"><strong>${esc(challenge.cadence === 'daily' ? 'Today' : 'This week')}:</strong> ${esc(challenge.title)} · ${challenge.progress}/${challenge.target}</p>` : ''}
          <button type="button" class="btn-primary progression-open-button" data-click="[[&quot;switchTab&quot;,&quot;levelup&quot;]]">Achievements <span aria-hidden="true">→</span></button>
        </div>`;
      lucide.createIcons();
    }

    function renderLevelUpTab() {
      const mount = document.getElementById('levelup-content');
      if (!mount) return;
      const state = db.progression;
      const facts = getProgressionFacts();
      const badgeProgress = buildBadgeProgress(facts);
      const totalXp = state.xpTransactions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const level = getLevelProgress(totalXp);
      const rank = rankForLevel(level.level);
      const weekly = state.challengeState.weekly;
      const nextRank = PROGRESSION_RANKS.find(entry => entry.minLevel > level.level);
      const nextStreak = [3, 7, 14, 30].find(target => target > facts.streaks.longest) || facts.streaks.longest + 10;
      const exerciseOptions = [...new Set(EXERCISE_DB.map(exercise => exercise.name))].sort();
      const milestone = state.strengthMilestone;
      const recentTransactions = [...state.xpTransactions].reverse().slice(0, 12);
      const categories = [...new Set(PROGRESSION_BADGES.map(badge => badge.category))];
      const challengeState = state.challengeState;
      const currentChallenges = [challengeState.daily, challengeState.weekly].filter(Boolean);
      const challengeHistory = [...challengeState.history].reverse().slice(0, 8);

      mount.innerHTML = `
        <div class="progression-overview-grid">
          <article class="progression-overview-card progression-rank-card rank-${rank.css}">
            <div class="progression-rank-mark rank-${rank.css}"><span>${rank.icon}</span><small>LV ${level.level}</small></div>
            <div class="progression-overview-copy">
              <p class="progression-kicker">CURRENT RANK</p>
              <h2>${esc(rank.name)} <span>· Level ${level.level}</span></h2>
              <p>${totalXp.toLocaleString()} lifetime XP</p>
              <div class="progression-track" role="progressbar" aria-label="Progress to next level" aria-valuenow="${Math.round(level.percent)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${level.percent}%"></span></div>
              <p class="progression-level-caption">${level.earned.toLocaleString()} / ${(level.next - level.start).toLocaleString()} XP · ${level.needed.toLocaleString()} XP to next level${nextRank ? ` · ${esc(nextRank.name)} at Level ${nextRank.minLevel}` : ' · Legend keeps leveling up'}</p>
            </div>
          </article>
          <article class="progression-stat-card"><span>Current streak</span><strong>${facts.streaks.current}</strong><small>calendar days · bonus, not a daily target</small></article>
          <article class="progression-stat-card"><span>Longest streak</span><strong>${facts.streaks.longest}</strong><small>active days in a row</small></article>
          <article class="progression-stat-card"><span>Workouts</span><strong>${facts.workouts.length}</strong><small>meaningful sessions logged</small></article>
          <article class="progression-stat-card"><span>Badges</span><strong>${Object.keys(state.unlockedBadges).length} / ${PROGRESSION_BADGES.length}</strong><small>earned from your records</small></article>
        </div>

        <div class="progression-section-grid">
          <section class="surface-card progression-panel">
            <div class="progression-section-heading"><div><p class="progression-kicker">YOUR NEXT MOVES</p><h2>Challenges</h2></div><i data-lucide="target"></i></div>
            <div class="progression-challenge-list">
              ${currentChallenges.map(challenge => renderChallengeCard(challenge)).join('')}
            </div>
            <p class="progression-rest-note"><i data-lucide="heart"></i> Streaks are a bonus, not a reason to train every day. Follow your plan and keep your recovery days.</p>
            ${challengeHistory.length ? `<details class="progression-history-details"><summary>Recent challenge history</summary><div>${challengeHistory.map(challenge => `<p><span>${esc(challenge.title)}</span><strong class="${challenge.status === 'completed' ? 'is-complete' : ''}">${challenge.status === 'completed' ? 'Completed' : 'Expired'} · ${esc(challenge.periodKey)}</strong></p>`).join('')}</div></details>` : ''}
          </section>
          <section class="surface-card progression-panel">
            <div class="progression-section-heading"><div><p class="progression-kicker">REAL WORK, REAL REWARDS</p><h2>XP history</h2></div><i data-lucide="history"></i></div>
            ${recentTransactions.length ? `<ul class="progression-xp-list">${recentTransactions.map(transaction => `<li><div><strong>${esc(transaction.activity)}</strong><small>${esc(transaction.date)}</small></div><b>+${transaction.amount} XP</b></li>`).join('')}</ul>` : '<p class="progression-empty">Log a meaningful workout or progress entry to start earning XP.</p>'}
          </section>
        </div>

        <section class="surface-card progression-panel">
          <div class="progression-section-heading"><div><p class="progression-kicker">YOUR NEXT MILESTONE</p><h2>Build your strength goal</h2></div><i data-lucide="weight"></i></div>
          <p class="progression-muted">Choose an exercise and target load. The Heavy Lifter badge unlocks only when a logged set reaches it.</p>
          <form class="progression-milestone-form" data-submit="[[&quot;saveStrengthMilestone&quot;,{&quot;$&quot;:&quot;event&quot;}]]">
            <label>Exercise<select id="progression-milestone-exercise" required><option value="">Choose an exercise</option>${exerciseOptions.map(name => `<option value="${esc(name)}" ${milestone.exerciseName === name ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></label>
            <label>Target (${esc(weightUnitLabel())})<input id="progression-milestone-target" type="number" min="0.1" step="0.1" value="${milestone.targetKg ? esc(formatWeight(milestone.targetKg)) : ''}" required /></label>
            <button type="submit" class="btn-primary">Save milestone</button>
          </form>
          ${milestone.exerciseName && milestone.targetKg ? `<p class="progression-milestone-current">Target: ${esc(milestone.exerciseName)} at ${esc(formatWeight(milestone.targetKg, true))}. Best logged set: ${esc(formatWeight(getBestExerciseWeight(milestone.exerciseName), true))}.</p>` : ''}
        </section>

        <section class="surface-card progression-panel">
          <div class="progression-section-heading"><div><p class="progression-kicker">${Object.keys(state.unlockedBadges).length} UNLOCKED · ${PROGRESSION_BADGES.length - Object.keys(state.unlockedBadges).length} TO GO</p><h2>Badge collection</h2></div><i data-lucide="medal"></i></div>
          ${categories.map(category => `<div class="progression-badge-group"><h3>${esc(category)}</h3><div class="progression-badge-grid">${PROGRESSION_BADGES.filter(badge => badge.category === category).map(badge => renderBadgeCard(badge, badgeProgress[badge.id])).join('')}</div></div>`).join('')}
        </section>

        <section class="surface-card progression-panel">
          <div class="progression-section-heading"><div><p class="progression-kicker">NEXT STREAK CHECKPOINT</p><h2>Milestones</h2></div><i data-lucide="flag"></i></div>
          <div class="progression-milestones">
            <div><span>Streak milestone</span><strong>${facts.streaks.longest >= nextStreak ? 'Ready for the next one' : `${facts.streaks.longest} / ${nextStreak} active days`}</strong><small>Upcoming milestone: ${nextStreak} consecutive days. Take planned rest days without pressure.</small></div>
            <div><span>Next level</span><strong>Level ${level.level + 1} · ${level.needed.toLocaleString()} XP to go</strong><small>${esc(rankForLevel(level.level + 1).name)} rank begins at Level ${rankForLevel(level.level + 1).minLevel}.</small></div>
            ${weekly && weekly.status !== 'rest' ? `<div><span>Weekly workout goal</span><strong>${weekly.workoutTargetProgress || 0} / ${weekly.workoutTarget}</strong><small>${esc(weekly.title)}</small></div>` : ''}
          </div>
        </section>`;
      lucide.createIcons();
    }

    function renderChallengeCard(challenge) {
      if (!challenge) return '';
      const isRest = challenge.status === 'rest';
      const complete = challenge.status === 'completed';
      const remaining = challenge.cadence === 'daily'
        ? (isRest ? 'Rest day' : 'Resets at local midnight')
        : `Resets ${new Date(`${progressionWeekEnd(challenge.periodKey)}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`;
      const percent = challenge.target ? Math.min(100, (challenge.progress / challenge.target) * 100) : 0;
      return `<article class="progression-challenge-card ${complete ? 'is-complete' : ''} ${isRest ? 'is-rest' : ''}">
        <div class="progression-challenge-top"><span>${challenge.cadence === 'daily' ? 'DAILY' : 'WEEKLY'}</span><strong>${isRest ? 'RECOVERY' : complete ? 'COMPLETE' : `+${challenge.rewardXp} XP`}</strong></div>
        <h3>${esc(challenge.title)}</h3><p>${esc(challenge.description)}</p>
        ${!isRest ? `<div class="progression-track" role="progressbar" aria-label="${esc(challenge.title)} progress" aria-valuenow="${Math.round(percent)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div><div class="progression-challenge-foot"><span>${challenge.progress} / ${challenge.target}</span><span>${remaining}</span></div>` : `<small>${remaining} · recovery is part of progress</small>`}
      </article>`;
    }

    function renderBadgeCard(badge, progress) {
      const earned = progress.unlocked;
      const dateLabel = earned && progress.unlockedAt
        ? new Date(progress.unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        : `${progress.value} / ${progress.target}`;
      return `<button type="button" class="progression-badge-card ${earned ? 'is-unlocked' : 'is-locked'} rarity-${badge.rarity}" data-click="[[&quot;openBadgeDetail&quot;,${inlineJsArg(badge.id)}]]" aria-label="${earned ? 'View unlocked' : 'View locked'} badge ${esc(badge.name)}">
        <span class="progression-badge-art rarity-${badge.rarity}"><i data-lucide="${esc(badge.icon)}"></i></span>
        <strong>${esc(badge.name)}</strong><small>${esc(dateLabel)}</small>
        <span class="progression-badge-progress"><i style="width:${progress.percent}%"></i></span>
      </button>`;
    }

    function getBestExerciseWeight(exerciseName) {
      const key = exerciseName.toLocaleLowerCase();
      return getProgressionWorkouts().reduce((best, workout) => Math.max(best,
        ...(workout.exercises || [])
          .filter(exercise => !exercise.skipped && String(exercise.name || '').toLocaleLowerCase() === key)
          .flatMap(exercise => (exercise.sets || []).map(set => Number(set.weightKg) || 0))
      ), 0);
    }

    function saveStrengthMilestone(event) {
      event.preventDefault();
      const exerciseName = document.getElementById('progression-milestone-exercise').value;
      const targetKg = toStoredKg(document.getElementById('progression-milestone-target').value);
      if (!exerciseName || !Number.isFinite(targetKg) || targetKg <= 0) {
        showToast('Choose an exercise and enter a valid target load.', 'error');
        return;
      }
      db.progression.strengthMilestone = { exerciseName, targetKg };
      const changes = saveDB();
      renderLevelUpTab();
      showToast('Strength milestone saved. You’ve got this—lift with good form.', 'success');
      if (changes.unlockedBadgeIds.length) showProgressionFeedback(changes);
    }

    function openBadgeDetail(badgeId) {
      const badge = PROGRESSION_BADGES.find(entry => entry.id === badgeId);
      if (!badge) return;
      const progress = db.progression.achievementProgress[badgeId] || { value: 0, target: badge.target, percent: 0, unlocked: false };
      const unlocked = !!db.progression.unlockedBadges[badgeId];
      const unlock = db.progression.unlockedBadges[badgeId];
      const condition = badge.metric === 'strengthMilestone' && db.progression.strengthMilestone.exerciseName
        ? `${esc(db.progression.strengthMilestone.exerciseName)} · ${formatWeight(db.progression.strengthMilestone.targetKg, true)}`
        : `${badge.target} ${badge.metric === 'workouts' ? 'workouts' : badge.metric === 'longestStreak' ? 'consecutive active days' : badge.metric === 'personalRecords' ? 'personal records' : badge.metric === 'measurements' ? 'progress entries' : badge.metric === 'progressMonths' ? 'different months with progress logs' : 'consecutive weeks meeting your workout goal'}`;
      openModal(`
        <div class="progression-badge-detail rarity-${badge.rarity}">
          <button type="button" data-click="[[&quot;closeModal&quot;]]" class="progression-detail-close" aria-label="Close badge details"><i data-lucide="x"></i></button>
          <span class="progression-badge-art rarity-${badge.rarity}"><i data-lucide="${esc(badge.icon)}"></i></span>
          <p class="progression-kicker">${esc(badge.rarity)} · ${esc(badge.category)}</p>
          <h2>${esc(badge.name)}</h2><p>${esc(badge.description)}</p>
          <div class="progression-detail-condition"><span>Unlock condition</span><strong>${esc(condition)}</strong></div>
          ${unlocked
            ? `<p class="progression-detail-unlocked">Unlocked ${esc(new Date(unlock.unlockedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }))}</p>`
            : `<div class="progression-track"><span style="width:${progress.percent}%"></span></div><p class="progression-detail-progress">${progress.value} / ${progress.target} progress · ${Math.max(0, progress.target - progress.value)} to go</p>`}
          <p class="progression-detail-xp">Activity XP is awarded for the workout or progress entry; badges add no duplicate XP.</p>
        </div>`);
    }

    /*************************************************************************
     * 8. TAB 1: DASHBOARD RENDERER
     *************************************************************************/
    let dashboardChartInstance = null;

    function renderDashboard() {
      const banner = document.getElementById('welcome-hero-banner');
      if (banner) {
        banner.classList.toggle('hidden', !!db.ui?.hideWelcomeBanner);
      }
      renderInteractiveBodyMap();

      const now = new Date();
      document.getElementById('dash-greeting').textContent = toneMessage('welcome', db.profile.name || 'Athlete');
      document.getElementById('dash-date').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      });
      document.getElementById('dash-goal-badge').textContent = `Goal: ${db.profile.goal}`;

      // Avatars
      const initials = (db.profile.name || 'BB').slice(0, 2).toUpperCase();
      const avatarHtml = validImageDataUrl(db.profile.avatar)
        ? `<img src="${esc(db.profile.avatar)}" alt="Avatar" class="w-full h-full object-cover" />`
        : `<span class="font-display font-extrabold text-volt-400">${esc(initials)}</span>`;
      document.getElementById('dash-avatar').innerHTML = avatarHtml;
      document.getElementById('mobile-header-avatar').innerHTML = avatarHtml;

      // Stats
      const stats = calculateStats();
      document.getElementById('stat-workouts-count').textContent = stats.totalWorkouts;
      document.getElementById('stat-completion-rate').textContent = `${stats.completionRate}% weekly adherence`;
      document.getElementById('stat-current-streak').textContent = stats.currentStreak;
      document.getElementById('stat-streak-label').textContent = stats.currentStreak > 0 ? copyText('dashboard.streak') : 'Current Streak';
      document.getElementById('stat-longest-streak').textContent = `Best: ${stats.longestStreak} days`;
      document.getElementById('stat-total-volume').textContent = Number(formatWeight(stats.totalVolumeKg)).toLocaleString();
      document.getElementById('stat-weekly-activity').textContent = stats.weeklyCount;
      document.getElementById('stat-weekly-target').textContent = `/ ${stats.weeklyTarget} days`;

      // Today's Workout Card
      const todayDay = getWeekdayShort(now);
      const todayDate = todayISO();
      const completedToday = db.workouts.find(w => w.date === todayDate && w.status === 'completed');
      const motivationEl = document.getElementById('dash-motivation');
      if (motivationEl) motivationEl.textContent = dashboardMotivation(stats, completedToday);
      const todayPlan = db.activePlan?.days?.[todayDay];
      const card = document.getElementById('todays-workout-card');

      // Pick a distinct local WebP hero image per workout type / day
      if (card) {
        const titleStr = String((completedToday && completedToday.title) || (todayPlan && todayPlan.title) || '').toLowerCase();
        let theme = 'rest';
        if (todayPlan && todayPlan.isRest && !completedToday) theme = 'rest';
        else if (/push|chest|shoulder|delt|tricep/.test(titleStr)) theme = 'push';
        else if (/pull|back|bicep|lat|row/.test(titleStr)) theme = 'pull';
        else if (/leg|squat|quad|hamstring|glute|calf/.test(titleStr)) theme = 'legs';
        else if (/upper|arm|full|core|abs/.test(titleStr)) theme = 'upper';
        else if (completedToday || (todayPlan && !todayPlan.isRest)) {
          const cycle = ['push', 'pull', 'legs', 'upper', 'rest'];
          theme = cycle[new Date().getDay() % cycle.length];
        }
        card.dataset.workoutTheme = theme;
      }

      if (completedToday) {
        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="pill-chip px-3 py-1 text-xs bg-emerald-400/20 text-emerald-400 border border-emerald-400/30 flex items-center gap-1.5">
                <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> <span class="heading-emoji" aria-hidden="true">✅</span>${esc(copyText('dashboard.completedToday'))}
              </span>
              <span class="text-xs font-semibold text-gray-400">${esc(todayDay)}</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold mb-2"><span class="heading-emoji" aria-hidden="true">💪</span>${esc(completedToday.title)}</h2>
            <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4">
              Logged ${esc(completedToday.exercises.length)} exercises • ${esc(completedToday.durationMin)} min • ${formatWeight(completedToday.totalVolumeKg, true)} lifted
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <button data-click="[[&quot;switchTab&quot;,&quot;log&quot;]]" class="btn-primary px-6 py-3 text-xs sm:text-sm flex items-center gap-2">
              <i data-lucide="eye" class="w-4 h-4"></i> <span class="heading-emoji" aria-hidden="true">👀</span>View Session Log
            </button>
          </div>
        `;
      } else if (todayPlan && !todayPlan.isRest) {
        card.innerHTML = `
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="pill-chip px-3 py-1 text-xs bg-volt-400 text-charcoal-950 font-extrabold">${esc(copyText('dashboard.todayGrind'))}</span>
              <div class="flex items-center gap-2 text-xs font-semibold">
                <span class="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-charcoal-800 text-volt-500 dark:text-volt-400 border border-gray-200 dark:border-charcoal-700 flex items-center gap-1">
                  <i data-lucide="clock" class="w-3 h-3"></i> ${esc(todayPlan.duration)} min
                </span>
                <span class="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-charcoal-700">
                  ${esc(todayPlan.exercises.length)} Exercises
                </span>
              </div>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold mb-1"><span class="heading-emoji" aria-hidden="true">📅</span>${esc(todayPlan.title)}</h2>
            <p class="text-xs font-semibold text-gray-500 dark:text-gray-300 mb-4">Target Muscles: ${esc(todayPlan.muscles)}</p>
            <div class="flex flex-wrap gap-1.5 mb-5">
              ${todayPlan.exercises.slice(0, 4).map(ex => `<span class="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-charcoal-800 border border-gray-200 dark:border-charcoal-700 text-[11px] font-medium">${esc(ex.name)}</span>`).join('')}
              ${todayPlan.exercises.length > 4 ? `<span class="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-charcoal-800 text-[11px] text-gray-400">+${todayPlan.exercises.length - 4} more</span>` : ''}
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <button data-click="[[&quot;startPlannedWorkout&quot;,${inlineJsArg(todayDay)}]]" class="btn-primary w-full sm:w-auto px-7 py-3.5 text-sm flex items-center justify-center gap-2">
              <i data-lucide="play" class="w-4 h-4 fill-current"></i> ${esc(copyText('plan.start'))}
            </button>
          </div>
        `;
      } else if (todayPlan && todayPlan.isRest) {
        card.innerHTML = `
          <div>
            <span class="pill-chip px-3 py-1 text-xs bg-gray-500/20 text-gray-400 inline-block mb-3">${esc(copyText('plan.rest'))}</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold mb-2"><span class="heading-emoji" aria-hidden="true">🔄</span>${esc(copyText('dashboard.restDay'))}</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">Today is a rest day. Stretch, walk, or log an optional mobility session.</p>
          </div>
          <div>
            <button data-click="[[&quot;startEmptyWorkout&quot;]]" class="px-5 py-2.5 rounded-full text-xs font-bold bg-gray-100 dark:bg-charcoal-800 hover:border-volt-400 border border-gray-200 dark:border-charcoal-700 text-volt-500 dark:text-volt-400 transition">
              + <span class="heading-emoji" aria-hidden="true">🏃</span>Start Optional Freestyle Workout
            </button>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div>
            <span class="pill-chip px-3 py-1 text-xs bg-volt-400/15 text-volt-600 dark:text-volt-400 border border-volt-400/30 inline-block mb-3">No Active Plan</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold mb-2"><span class="heading-emoji" aria-hidden="true">🎯</span>${esc(copyText('dashboard.buildTitle'))}</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">${esc(copyText('dashboard.buildDescription'))}</p>
          </div>
          <div class="flex flex-wrap gap-3">
            <button data-click="[[&quot;switchTab&quot;,&quot;plan&quot;]]" class="btn-primary px-6 py-3 text-xs sm:text-sm flex items-center gap-2">
              <i data-lucide="sparkles" class="w-4 h-4"></i> <span class="heading-emoji" aria-hidden="true">✨</span>${esc(copyText('plan.generate'))}
            </button>
            <button data-click="[[&quot;startEmptyWorkout&quot;]]" class="px-5 py-3 rounded-full text-xs sm:text-sm font-semibold bg-gray-100 dark:bg-charcoal-800 border border-gray-200 dark:border-charcoal-700">
              <span class="heading-emoji" aria-hidden="true">🆕</span>Start Empty Workout
            </button>
          </div>
        `;
      }

      // Tomorrow's Workout Preview Card (fills the space below Today's Workout)
      const tomorrowCard = document.getElementById('tomorrows-workout-card');
      if (tomorrowCard) {
        const tomorrowDateObj = new Date(now);
        tomorrowDateObj.setDate(now.getDate() + 1);
        const tomorrowDay = getWeekdayShort(tomorrowDateObj);
        const tomorrowPlan = db.activePlan?.days?.[tomorrowDay];
        const tTitleStr = String((tomorrowPlan && tomorrowPlan.title) || '').toLowerCase();
        let tTheme = 'rest';
        if (tomorrowPlan && !tomorrowPlan.isRest) {
          if (/push|chest|shoulder|delt|tricep/.test(tTitleStr)) tTheme = 'push';
          else if (/pull|back|bicep|lat|row/.test(tTitleStr)) tTheme = 'pull';
          else if (/leg|squat|quad|hamstring|glute|calf/.test(tTitleStr)) tTheme = 'legs';
          else if (/upper|arm|full|core|abs/.test(tTitleStr)) tTheme = 'upper';
          else tTheme = ['pull', 'legs', 'upper', 'push', 'rest'][tomorrowDateObj.getDay() % 5];
        }
        tomorrowCard.dataset.workoutTheme = tTheme;

        if (tomorrowPlan && !tomorrowPlan.isRest) {
          tomorrowCard.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="pill-chip px-3 py-1 text-[11px] bg-volt-400/20 text-volt-400 border border-volt-400/35 font-extrabold uppercase tracking-wider">Up Next · ${esc(tomorrowDay)}</span>
              <div class="flex items-center gap-2 text-[11px] font-semibold">
                <span class="px-2.5 py-0.5 rounded-full bg-white/10 text-gray-200 border border-white/15 flex items-center gap-1">
                  <i data-lucide="clock" class="w-3 h-3"></i> ${esc(tomorrowPlan.duration)} min
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-white/10 text-gray-200 border border-white/15">
                  ${esc(tomorrowPlan.exercises.length)} Exercises
                </span>
              </div>
            </div>
            <h3 class="text-lg sm:text-xl font-extrabold mb-0.5">Tomorrow: ${esc(tomorrowPlan.title)}</h3>
            <p class="text-xs mb-3">Target Muscles: ${esc(tomorrowPlan.muscles)}</p>
            <div class="flex flex-wrap gap-1.5 mb-3">
              ${tomorrowPlan.exercises.slice(0, 3).map(ex => `<span class="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-medium text-gray-100">${esc(ex.name)}</span>`).join('')}
              ${tomorrowPlan.exercises.length > 3 ? `<span class="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-gray-300">+${tomorrowPlan.exercises.length - 3} more</span>` : ''}
            </div>
            <div class="flex items-center gap-2">
              <button type="button" data-click="[[&quot;switchTab&quot;,&quot;plan&quot;]]" class="px-4 py-2 rounded-full text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white transition inline-flex items-center gap-1.5">
                <i data-lucide="calendar-days" class="w-3.5 h-3.5"></i> Preview Plan
              </button>
            </div>
          `;
        } else if (tomorrowPlan && tomorrowPlan.isRest) {
          tomorrowCard.innerHTML = `
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="pill-chip px-3 py-1 text-[11px] bg-white/10 text-gray-200 border border-white/15 font-bold uppercase tracking-wider">Tomorrow · ${esc(tomorrowDay)}</span>
            </div>
            <h3 class="text-lg font-extrabold mb-1">Recovery &amp; Rest Day</h3>
            <p class="text-xs">Light mobility, walking, hydration, and good sleep to recharge for your next lift.</p>
          `;
        } else {
          tomorrowCard.innerHTML = `
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="pill-chip px-3 py-1 text-[11px] bg-white/10 text-gray-200 border border-white/15 font-bold uppercase tracking-wider">Tomorrow · ${esc(tomorrowDay)}</span>
            </div>
            <h3 class="text-lg font-extrabold mb-1">No Workout Scheduled</h3>
            <p class="text-xs mb-3">Build a weekly split in Workout Plans to automatically schedule tomorrow's session.</p>
            <div>
              <button type="button" data-click="[[&quot;switchTab&quot;,&quot;plan&quot;]]" class="px-4 py-2 rounded-full text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 text-white transition">
                Open Workout Plans
              </button>
            </div>
          `;
        }
      }

      // Weekly rings and week strip
      renderActivityRings(stats);

      // Mini Monthly Consistency Calendar
      renderMiniCalendar(now);

      // Weekly Volume Chart (Last 7 Days)
      renderDashboardVolumeChart();

      // Recent Workouts List
      const recentEl = document.getElementById('dash-recent-workouts');
      const recent = [...db.workouts].reverse().slice(0, 4);
      if (recent.length === 0) {
        recentEl.innerHTML = `
          <div class="h-full flex flex-col items-center justify-center text-center py-8 px-4 rounded-2xl border border-dashed border-gray-300 dark:border-charcoal-700">
            <i data-lucide="dumbbell" class="w-8 h-8 text-gray-400 mb-2"></i>
            <p class="text-xs font-semibold text-gray-400">${esc(copyText('dashboard.noSessions'))}</p>
            <p class="text-[11px] text-gray-500 mt-1">${esc(copyText('dashboard.emptySessions'))}</p>
          </div>
        `;
      } else {
        recentEl.innerHTML = recent.map(w => `
          <div class="elevated-box p-3.5 flex items-center justify-between gap-2">
            <div>
              <p class="text-xs font-bold">${esc(w.title)}</p>
              <p class="text-[11px] text-gray-400">${esc(w.date)} • ${esc(w.durationMin)} min</p>
            </div>
            <span class="text-xs font-extrabold text-volt-500 dark:text-volt-400">${formatWeight(w.totalVolumeKg, true)}</span>
          </div>
        `).join('');
      }

      renderDashboardProgression();
      lucide.createIcons();
    }

    function renderActivityRings(stats) {
      const el = document.getElementById('dash-rings');
      if (!el) return;

      const now = new Date();
      const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const monday = new Date(now);
      monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      const done = db.workouts.filter(w => w.status === 'completed');
      const sumBetween = (from, to, field) => done.filter(w => w.date >= isoOf(from) && w.date < isoOf(to)).reduce((t, w) => t + (Number(w[field]) || 0), 0);
      const nextMonday = new Date(monday); nextMonday.setDate(monday.getDate() + 7);
      const weekMinutes = sumBetween(monday, nextMonday, 'durationMin');
      const weekVolKg = sumBetween(monday, nextMonday, 'totalVolumeKg');
      let bestPrev = 0;
      for (let k = 1; k <= 8; k++) {
        const from = new Date(monday); from.setDate(monday.getDate() - 7 * k);
        const to = new Date(from); to.setDate(from.getDate() + 7);
        bestPrev = Math.max(bestPrev, sumBetween(from, to, 'totalVolumeKg'));
      }
      const target = Math.max(stats.weeklyTarget || 0, 1);
      const rings = [
        { pct: stats.weeklyCount / target, color: 'var(--ring-1)', label: 'Workouts', value: `${stats.weeklyCount}`, unit: `/ ${target} this week`, r: 68 },
        { pct: weekVolKg / Math.max(bestPrev, weekVolKg, 1), color: 'var(--ring-2)', label: 'Volume', value: Number(formatWeight(weekVolKg)).toLocaleString(), unit: `${weightUnitLabel()} lifted`, r: 51 },
        { pct: weekMinutes / (target * 45), color: 'var(--ring-3)', label: 'Active time', value: `${weekMinutes}`, unit: 'minutes this week', r: 34 }
      ];
      const ringSvg = rings.map(r => {
        const c = 2 * Math.PI * r.r;
        return `<circle class="ring-track" cx="84" cy="84" r="${r.r}"></circle>
          <circle class="ring-fill" cx="84" cy="84" r="${r.r}" style="stroke:${r.color}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(Math.max(r.pct, 0), 1))).toFixed(1)}"></circle>`;
      }).join('');
      const legend = rings.map(r => `
        <li><span class="legend-dot" style="background:${r.color}"></span>
          <span><span class="legend-label">${esc(r.label)}</span>
          <span class="legend-value">${esc(r.value)} <small>${esc(r.unit)}</small></span></span></li>`).join('');

      const todayStr = todayISO();
      const dayHtml = WEEKDAYS.map((name, i) => {
        const d = new Date(monday); d.setDate(monday.getDate() + i);
        const iso = isoOf(d);
        const status = getDateStatus(iso);
        const cls = [status === 'completed' ? 'is-done' : '', status === 'missed' ? 'is-missed' : '', iso === todayStr ? 'is-today' : ''].join(' ');
        return `<button type="button" class="week-day ${cls}" data-click="[[&quot;switchTab&quot;,&quot;calendar&quot;]]" aria-label="${esc(name)} ${d.getDate()}">
          <span class="wd-name">${esc(name)}</span>
          <span class="wd-ring">${status === 'completed' ? '<i data-lucide="check" class="w-4 h-4"></i>' : d.getDate()}</span>
          <span class="wd-dot"></span></button>`;
      }).join('');

      el.innerHTML = `
        <div class="rings-head">
          <div>
            <p class="rings-date">${esc(now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
            <h2>This week</h2>
            <p class="rings-sub">${esc(db.profile.goal || 'Training')} · ${target} sessions / week</p>
          </div>
          <span class="streak-pill"><i data-lucide="flame" class="w-3.5 h-3.5"></i> ${stats.currentStreak}-day streak</span>
        </div>
        <div class="rings-body">
          <div class="rings-big"><svg viewBox="0 0 168 168" aria-hidden="true">${ringSvg}</svg></div>
          <ul class="rings-legend">${legend}</ul>
        </div>
        <div class="week-strip">${dayHtml}</div>`;
    }

    function dismissWelcomeBanner() {
      db.ui.hideWelcomeBanner = true;
      saveDB();
      document.getElementById('welcome-hero-banner')?.classList.add('hidden');
    }

    function renderMiniCalendar(now) {
      const year = now.getFullYear();
      const month = now.getMonth();
      document.getElementById('dash-month-label').textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      const firstDay = new Date(year, month, 1);
      const startOffset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const todayStr = todayISO();

      let html = WEEKDAYS.map(d => `<div class="text-[10px] font-bold text-gray-400 pb-1">${d[0]}</div>`).join('');
      for (let i = 0; i < startOffset; i++) html += `<div></div>`;

      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const status = getDateStatus(dateStr);
        const dotColors = {
          completed: 'bg-emerald-400 text-charcoal-950 font-bold',
          missed: 'bg-rose-400/20 text-rose-400 border border-rose-400/40',
          planned: 'bg-volt-400/20 text-volt-500 dark:text-volt-300 border border-volt-400/40',
          inprogress: 'bg-volt-400 text-charcoal-950 font-extrabold',
          rest: 'bg-gray-200/70 dark:bg-charcoal-800 text-gray-400'
        };
        const ring = dateStr === todayStr ? 'ring-2 ring-volt-400' : '';
        html += `<div data-click="[[&quot;switchTab&quot;,&quot;calendar&quot;]]" class="aspect-square rounded-lg text-[11px] flex items-center justify-center cursor-pointer ${dotColors[status]} ${ring}">${day}</div>`;
      }
      document.getElementById('dash-mini-calendar').innerHTML = html;
    }

    function renderDashboardVolumeChart() {
      const ctx = document.getElementById('dashboardVolumeChart');
      if (!ctx) return;

      const labels = [];
      const data = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
        const dayVolKg = db.workouts
          .filter(w => w.date === iso && w.status === 'completed')
          .reduce((s, w) => s + (Number(w.totalVolumeKg) || 0), 0);
        data.push(Number(formatWeight(dayVolKg)));
      }

      if (dashboardChartInstance) dashboardChartInstance.destroy();
      
      dashboardChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: `Volume (${weightUnitLabel()})`,
            data,
            backgroundColor: data.map((_, i) => (isDarkMode() && i < data.length - 1) ? chartMutedColor() : chartAccentColor()),
            hoverBackgroundColor: chartAccentColor(),
            borderRadius: 10,
            maxBarThickness: 34
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: () => chartGridColor() },
              ticks: { color: () => chartTextColor(), font: { size: 11 } }
            },
            x: {
              grid: { display: false },
              ticks: { color: () => chartTextColor(), font: { size: 11 } }
            }
          }
        }
      });
    }

    /*************************************************************************
     * 8. TAB 2: INTERACTIVE WORKOUT PLAN BUILDER
     *************************************************************************/
    const GOALS_LIST = ['Strength', 'Muscle Growth', 'Fat Loss', 'Endurance', 'Calisthenics'];
    const LEVELS_LIST = ['Beginner', 'Intermediate', 'Advanced'];
    const LEVEL_DEFINITIONS = {
      Beginner: 'Less than 1 year of consistent workout experience.',
      Intermediate: 'More than 1 year and up to 3 years of workout experience.',
      Advanced: 'More than 3 years of consistent workout experience.'
    };
    const WORKOUT_SPLITS = [
      {
        id: 'ppl',
        name: 'Push Pull Legs (PPL)',
        days: 6,
        levels: ['Intermediate', 'Advanced'],
        description: 'Push, Pull, and Legs trained twice weekly for balanced muscle growth.',
        schedule: [
          { title: 'Push — Chest, Shoulders & Triceps', cats: ['Chest', 'Shoulders', 'Triceps'] },
          { title: 'Pull — Back, Rear Delts & Biceps', cats: ['Back', 'Biceps', 'Forearms'] },
          { title: 'Legs — Quads, Hamstrings & Core', cats: ['Legs', 'Abs'] },
          { title: 'Push — Chest, Delts & Triceps', cats: ['Chest', 'Shoulders', 'Triceps'] },
          { title: 'Pull — Back, Biceps & Forearms', cats: ['Back', 'Biceps', 'Forearms'] },
          { title: 'Legs — Posterior & Core', cats: ['Legs', 'Abs'] }
        ]
      },
      {
        id: 'arnold',
        name: 'Arnold Split',
        days: 6,
        levels: ['Advanced'],
        description: 'Chest & Back, Shoulders & Arms, and Legs repeated twice per week.',
        schedule: [
          { title: 'Chest & Back', cats: ['Chest', 'Back'] },
          { title: 'Shoulders & Arms', cats: ['Shoulders', 'Biceps', 'Triceps', 'Forearms'] },
          { title: 'Legs & Abs', cats: ['Legs', 'Abs'] },
          { title: 'Chest & Back (Volume)', cats: ['Chest', 'Back'] },
          { title: 'Shoulders & Arms (Volume)', cats: ['Shoulders', 'Biceps', 'Triceps', 'Forearms'] },
          { title: 'Legs & Core', cats: ['Legs', 'Abs'] }
        ]
      },
      {
        id: 'adv_ppl',
        name: 'Advanced PPL (Strength + Hypertrophy)',
        days: 6,
        levels: ['Advanced'],
        description: 'Heavy strength-focused PPL early in the week, hypertrophy volume later.',
        schedule: [
          { title: 'Push Strength — Chest, Shoulders & Triceps', cats: ['Chest', 'Shoulders', 'Triceps'], reps: '5–8', rest: '120–150s' },
          { title: 'Pull Strength — Back & Biceps', cats: ['Back', 'Biceps', 'Forearms'], reps: '5–8', rest: '120–150s' },
          { title: 'Legs Strength — Quads, Posterior & Core', cats: ['Legs', 'Abs'], reps: '5–8', rest: '120–150s' },
          { title: 'Push Hypertrophy — Chest, Delts & Triceps', cats: ['Chest', 'Shoulders', 'Triceps'], reps: '10–12', rest: '75–90s' },
          { title: 'Pull Hypertrophy — Back, Rear Delts & Biceps', cats: ['Back', 'Biceps', 'Forearms'], reps: '10–12', rest: '75–90s' },
          { title: 'Legs Hypertrophy — Legs & Abs', cats: ['Legs', 'Abs'], reps: '10–15', rest: '75–90s' }
        ]
      },
      {
        id: 'upper_lower',
        name: 'Upper / Lower',
        days: 4,
        levels: ['Intermediate', 'Advanced'],
        description: 'Four focused upper and lower sessions with built-in recovery days.',
        schedule: [
          { title: 'Upper Body A (Push Focus)', cats: ['Chest', 'Back', 'Shoulders', 'Triceps'] },
          { title: 'Lower Body A (Quads & Core)', cats: ['Legs', 'Abs'] },
          { title: 'Upper Body B (Pull & Arm Focus)', cats: ['Back', 'Chest', 'Shoulders', 'Biceps'] },
          { title: 'Lower Body B (Posterior & Core)', cats: ['Legs', 'Abs'] }
        ]
      }
    ];
    const DURATIONS_LIST = [30, 45, 60, 75];

    let planSplitError = '';

    function getSplitsForLevel(level) {
      if (level === 'Beginner') return [];
      return WORKOUT_SPLITS.filter(s => s.levels.includes(level));
    }

    function validatePlanSplitSelection(notifyOnClear = false) {
      const pb = db.planBuilder;
      if (pb.level === 'Beginner') {
        pb.split = null;
        planSplitError = '';
        return null;
      }
      const levelSplits = getSplitsForLevel(pb.level);
      if (!pb.split) return null;
      const chosen = levelSplits.find(s => s.id === pb.split);
      if (!chosen) {
        pb.split = null;
        planSplitError = '';
        return null;
      }
      if (pb.selectedDays.length !== chosen.days) {
        pb.split = null;
        planSplitError = `Please select ${chosen.days} workout days to use this split.`;
        if (notifyOnClear) showToast(planSplitError, 'error');
        return null;
      }
      planSplitError = '';
      return chosen;
    }

    function renderWorkoutPlanBuilder() {
      const pb = db.planBuilder;

      // Active Plan Status Pill
      document.getElementById('active-plan-status-pill').innerHTML = db.activePlan
        ? `<span class="pill-chip active-plan-banner px-3 py-1.5 text-xs bg-volt-400 text-charcoal-950 font-extrabold inline-flex items-center gap-1.5"><i data-lucide="check-circle" class="w-3.5 h-3.5 flex-shrink-0"></i> <span>Your active game plan: ${esc(db.activePlan.name)}</span></span>`
        : `<span class="pill-chip active-plan-banner px-3 py-1.5 text-xs bg-gray-200 dark:bg-charcoal-800 text-gray-400">No Active Plan Saved</span>`;

      // Every selection control carries a shared hook plus a group-specific hook so its
      // selected colour can be restyled consistently in light and dark themes.
      // Goal Chips
      document.getElementById('plan-goal-chips').innerHTML = GOALS_LIST.map(g => `
        <button type="button" data-click="[[&quot;setPlanBuilderField&quot;,&quot;goal&quot;,${inlineJsArg(g)}]]" class="plan-selection-control plan-selection-goal pill-chip px-4 py-2 text-xs ${
          pb.goal === g
            ? 'is-selected font-extrabold'
            : 'bg-gray-100 dark:bg-charcoal-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-charcoal-700'
        }">${esc(g)}</button>
      `).join('');

      // Experience Level
      document.getElementById('plan-level-chips').innerHTML = LEVELS_LIST.map(l => `
        <button type="button" data-click="[[&quot;setPlanBuilderField&quot;,&quot;level&quot;,${inlineJsArg(l)}]]" title="${esc(LEVEL_DEFINITIONS[l] || '')}" class="plan-selection-control plan-selection-level py-2 px-3 rounded-xl text-xs font-bold transition ${
          pb.level === l
            ? 'is-selected font-extrabold'
            : 'bg-gray-100 dark:bg-charcoal-800 text-gray-600 dark:text-gray-300'
        }">${esc(l)}</button>
      `).join('');
      const levelDescEl = document.getElementById('plan-level-desc');
      if (levelDescEl) {
        levelDescEl.textContent = `${pb.level}: ${LEVEL_DEFINITIONS[pb.level] || ''}`;
      }

      // Conditional Workout Split Selection (Intermediate & Advanced only)
      const splitSection = document.getElementById('plan-split-section');
      const splitCards = document.getElementById('plan-split-cards');
      const splitErrorEl = document.getElementById('plan-split-error');
      if (splitSection && splitCards) {
        validatePlanSplitSelection(false);
        const levelSplits = getSplitsForLevel(pb.level);
        if (pb.level === 'Beginner') {
          splitSection.classList.add('hidden');
          splitCards.innerHTML = '';
          if (splitErrorEl) {
            splitErrorEl.textContent = '';
            splitErrorEl.classList.add('hidden');
          }
        } else {
          splitSection.classList.remove('hidden');
          splitCards.innerHTML = levelSplits.map(s => {
            const selected = pb.split === s.id;
            return `
              <button type="button" data-click="[[&quot;setPlanBuilderField&quot;,&quot;split&quot;,${inlineJsArg(s.id)}]]" aria-pressed="${selected ? 'true' : 'false'}" class="plan-selection-control text-left p-3.5 rounded-2xl border transition flex flex-col gap-1.5 ${
                selected
                  ? 'is-selected'
                  : 'bg-gray-100 dark:bg-charcoal-800 border-transparent text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-charcoal-700'
              }">
                <div class="flex items-center justify-between gap-2 w-full">
                  <span class="text-xs font-extrabold">${esc(s.name)}</span>
                  <span class="plan-split-badge">${esc(s.days)} Days</span>
                </div>
                <p class="text-[11px] leading-snug ${selected ? 'opacity-90' : 'text-gray-500 dark:text-gray-400'}">${esc(s.description)}</p>
              </button>
            `;
          }).join('');
          if (splitErrorEl) {
            splitErrorEl.textContent = planSplitError;
            splitErrorEl.classList.toggle('hidden', !planSplitError);
          }
        }
      }

      // Duration
      document.getElementById('plan-duration-chips').innerHTML = DURATIONS_LIST.map(d => `
        <button type="button" data-click="[[&quot;setPlanBuilderField&quot;,&quot;duration&quot;,${inlineJsArg(Number(d))}]]" class="plan-selection-control plan-selection-duration py-2 px-2 rounded-xl text-xs font-bold transition ${
          pb.duration === d
            ? 'is-selected font-extrabold'
            : 'bg-gray-100 dark:bg-charcoal-800 text-gray-600 dark:text-gray-300'
        }">${esc(d)}m</button>
      `).join('');

      // Day count presets (2..7)
      document.getElementById('plan-daycount-chips').innerHTML = [2, 3, 4, 5, 6, 7].map(cnt => `
        <button type="button" data-click="[[&quot;setPlanDayCount&quot;,${inlineJsArg(Number(cnt))}]]" class="plan-selection-control plan-selection-day-count w-7 h-7 rounded-full text-xs font-bold transition ${
          pb.selectedDays.length === cnt
            ? 'is-selected font-extrabold'
            : 'bg-gray-100 dark:bg-charcoal-800 text-gray-400'
        }">${esc(cnt)}</button>
      `).join('');

      // Individual Mon-Sun toggles
      document.getElementById('plan-weekdays-selector').innerHTML = WEEKDAYS.map(day => {
        const active = pb.selectedDays.includes(day);
        return `
          <button type="button" data-click="[[&quot;togglePlanWeekday&quot;,${inlineJsArg(day)}]]" class="plan-selection-control plan-selection-weekday py-2 rounded-xl text-xs font-extrabold border transition flex flex-col items-center gap-0.5 ${
            active
              ? 'is-selected'
              : 'bg-gray-100 dark:bg-charcoal-800 border-transparent text-gray-400'
          }">
            <span class="plan-weekday-label">${esc(day)}</span>
            <span class="plan-weekday-status text-[9px] uppercase">${active ? 'Train' : 'Rest'}</span>
          </button>
        `;
      }).join('');

      // Equipment Chips
      document.getElementById('plan-equipment-chips').innerHTML = EQUIPMENT_TYPES.map(eq => {
        const checked = pb.equipment.includes(eq);
        return `
          <button type="button" data-click="[[&quot;togglePlanEquipment&quot;,${inlineJsArg(eq)}]]" class="plan-selection-control plan-selection-equipment pill-chip px-3.5 py-1.5 text-xs border transition flex items-center gap-1.5 ${
            checked
              ? 'is-selected'
              : 'bg-gray-100 dark:bg-charcoal-800 border-transparent text-gray-400'
          }">
            <span>${checked ? '✓' : '+'}</span> ${esc(eq)}
          </button>
        `;
      }).join('');

      // Render Draft or Active Plan
      const planToShow = pb.draftPlan || db.activePlan;
      const output = document.getElementById('plan-schedule-output');
      if (!planToShow) {
        output.innerHTML = `
          <div class="surface-card box-plan-empty-state p-8 text-center">
            <i data-lucide="calendar-plus" class="w-10 h-10 text-volt-500 dark:text-volt-400 mx-auto mb-3"></i>
            <h3 class="text-lg font-bold">${esc(copyText('plan.emptyTitle'))}</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto mt-1">${esc(copyText('plan.emptyDescription'))}</p>
          </div>
        `;
      } else {
        output.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-extrabold">${esc(planToShow.name)} ${pb.draftPlan ? '<span class="text-xs font-bold text-volt-500 dark:text-volt-400 ml-2">(Unsaved Draft)</span>' : '<span class="text-xs font-semibold text-emerald-400 ml-2">(Saved Active)</span>'}</h2>
            <span class="text-xs text-gray-400">${esc(planToShow.goal)} • ${esc(planToShow.level)} • ~${esc(planToShow.duration)} min/session</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${WEEKDAYS.map(day => {
              const d = planToShow.days[day];
              const isToday = day === getWeekdayShort(new Date());
              if (d.isRest) {
                return `
                  <div class="surface-card box-plan-rest-day box-plan-day-${day.toLowerCase()} ${isToday ? 'is-today-plan-day' : ''} p-5 opacity-75 flex items-center justify-between">
                    <div>
                      <span class="text-xs font-extrabold uppercase tracking-wider text-gray-400">${esc(day)}${isToday ? ' · <span class="plan-today-tag">Today</span>' : ''}</span>
                      <h3 class="text-base font-bold mt-0.5">${esc(copyText('plan.rest'))}</h3>
                      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Mobility, light walking, and sleep.</p>
                    </div>
                    <span class="px-3 py-1 rounded-full bg-gray-200 dark:bg-charcoal-800 text-xs font-semibold text-gray-400">${esc(copyText('plan.rest'))}</span>
                  </div>
                `;
              }
              return `
                <div class="surface-card box-plan-training-day box-plan-day-${day.toLowerCase()} ${isToday ? 'is-today-plan-day' : ''} p-5 space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="text-xs font-extrabold uppercase tracking-wider text-volt-600 dark:text-volt-400">${esc(day)}${isToday ? ' · <span class="plan-today-tag">Today</span>' : ''}</span>
                      <h3 class="text-lg font-extrabold">${esc(d.title)}</h3>
                      <p class="text-xs text-gray-500 dark:text-gray-400">${esc(d.muscles)} • Rest: ${esc(d.restInterval)}</p>
                    </div>
                    <button data-click="[[&quot;startPlannedWorkout&quot;,${inlineJsArg(day)},true]]" class="px-3.5 py-1.5 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold transition hover:opacity-90">
                      ${esc(copyText('plan.start'))}
                    </button>
                  </div>
                  <div class="pt-2 border-t border-gray-200 dark:border-charcoal-700 space-y-2">
                    ${d.exercises.length > 1 ? '<p class="text-[11px] text-gray-400">Drag ⋮⋮ to reorder exercises up or down</p>' : ''}
                    <div class="space-y-2" data-plan-day-list="${esc(day)}">
                    ${d.exercises.map((ex, idx) => `
                      <div class="elevated-box p-2.5 flex items-center justify-between gap-2 text-xs plan-exercise-item" data-plan-day="${esc(day)}" data-ex-index="${idx}">
                        <div class="plan-exercise-main flex items-center gap-2 min-w-0">
                          <span class="plan-drag-handle text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-grab active:cursor-grabbing flex-shrink-0 p-1" role="button" tabindex="0" aria-label="Drag to reorder ${esc(ex.name)}" title="Drag to reorder">
                            <i data-lucide="grip-vertical" class="w-4 h-4"></i>
                          </span>
                          <div class="plan-exercise-info min-w-0">
                            <p class="font-bold plan-exercise-title">${idx + 1}. ${esc(ex.name)}</p>
                            <p class="text-[11px] text-gray-400">${esc(ex.equipment)} • ${esc(ex.sets)} sets × ${esc(ex.reps)}</p>
                          </div>
                        </div>
                        <button data-click="[[&quot;removeExerciseFromPlanDay&quot;,${inlineJsArg(day)},${inlineJsArg(Number(idx))}]]" class="plan-exercise-remove text-gray-400 hover:text-rose-400 p-1 flex-shrink-0" title="Remove">
                          <i data-lucide="x" class="w-3.5 h-3.5"></i>
                        </button>
                      </div>
                    `).join('')}
                    </div>
                  </div>
                  <button data-click="[[&quot;openMuscleAddModal&quot;,&quot;day&quot;,${inlineJsArg(day)}]]" class="add-exercise-btn add-exercise-btn--block">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> ${esc(copyText('plan.addExercise'))}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      lucide.createIcons();
    }

    function setPlanBuilderField(key, val) {
      if (key === 'split') {
        const levelSplits = getSplitsForLevel(db.planBuilder.level);
        const chosen = levelSplits.find(s => s.id === val);
        if (!chosen) return;
        if (db.planBuilder.selectedDays.length !== chosen.days) {
          planSplitError = `Please select ${chosen.days} workout days to use this split.`;
          showToast(planSplitError, 'error');
          renderWorkoutPlanBuilder();
          return;
        }
        planSplitError = '';
        db.planBuilder.split = val;
        saveDB();
        renderWorkoutPlanBuilder();
        return;
      }

      db.planBuilder[key] = val;
      if (key === 'level') {
        planSplitError = '';
        validatePlanSplitSelection(true);
      }
      saveDB();
      renderWorkoutPlanBuilder();
    }

    function setPlanDayCount(count) {
      const presets = {
        2: ['Mon', 'Thu'],
        3: ['Mon', 'Wed', 'Fri'],
        4: ['Mon', 'Tue', 'Thu', 'Fri'],
        5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
        6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        7: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      };
      db.planBuilder.selectedDays = presets[count] || ['Mon', 'Wed', 'Fri'];
      validatePlanSplitSelection(true);
      saveDB();
      renderWorkoutPlanBuilder();
    }

    function togglePlanWeekday(day) {
      const idx = db.planBuilder.selectedDays.indexOf(day);
      if (idx >= 0) {
        if (db.planBuilder.selectedDays.length <= 1) {
          showToast('Select at least 1 training day.', 'error');
          return;
        }
        db.planBuilder.selectedDays.splice(idx, 1);
      } else {
        db.planBuilder.selectedDays.push(day);
        db.planBuilder.selectedDays.sort((a, b) => WEEKDAYS.indexOf(a) - WEEKDAYS.indexOf(b));
      }
      validatePlanSplitSelection(true);
      saveDB();
      renderWorkoutPlanBuilder();
    }

    function togglePlanEquipment(eq) {
      const idx = db.planBuilder.equipment.indexOf(eq);
      if (idx >= 0) {
        if (db.planBuilder.equipment.length <= 1) {
          showToast('Keep at least 1 equipment option selected.', 'error');
          return;
        }
        db.planBuilder.equipment.splice(idx, 1);
      } else {
        db.planBuilder.equipment.push(eq);
      }
      saveDB();
      renderWorkoutPlanBuilder();
    }

    const CATEGORY_ALIASES = { Arms: ['Biceps', 'Triceps'], Calves: ['Legs'] };
    const GOAL_EXTRA_CATEGORY = { Calisthenics: 'Calisthenics', 'Fat Loss': 'Cardio', Endurance: 'Cardio' };
    const LEVEL_RANK = { Beginner: 0, Intermediate: 1, Advanced: 2 };

    // Expands legacy split labels ("Arms", "Calves") and adds the category a goal leans on.
    function splitCategoriesForGoal(cats, goal) {
      const expanded = cats.flatMap(c => CATEGORY_ALIASES[c] || [c]);
      const extra = GOAL_EXTRA_CATEGORY[goal];
      if (extra) expanded.push(extra);
      return [...new Set(expanded)];
    }

    // Goal-tagged exercises rank first, then the closest difficulty to the user's level.
    function rankPoolForGoal(pool, goal, level, shuffle) {
      const lvl = LEVEL_RANK[level] ?? 1;
      return pool
        .map(ex => {
          const goalScore = ex.goals?.includes(goal) ? 4 : 0;
          const levelScore = Math.max(0, 2 - Math.abs((LEVEL_RANK[ex.difficulty] ?? 1) - lvl));
          return { ex, score: goalScore + levelScore + (shuffle ? Math.random() * 0.9 : 0) };
        })
        .sort((a, b) => b.score - a.score)
        .map(o => o.ex);
    }

    function generateWorkoutPlan(shuffle = false) {
      const { goal, level, split, duration, selectedDays, equipment } = db.planBuilder;
      const n = selectedDays.length;
      let selectedSplit = null;

      if (level !== 'Beginner') {
        const levelSplits = getSplitsForLevel(level);
        const chosen = levelSplits.find(s => s.id === split);
        if (!chosen) {
          planSplitError = 'Please select a workout split that matches your selected training days.';
          showToast(planSplitError, 'error');
          renderWorkoutPlanBuilder();
          return;
        }
        if (n !== chosen.days) {
          db.planBuilder.split = null;
          planSplitError = `Please select ${chosen.days} workout days to use this split.`;
          saveDB();
          showToast(planSplitError, 'error');
          renderWorkoutPlanBuilder();
          return;
        }
        planSplitError = '';
        selectedSplit = chosen;
      }

      // Smart Split Templates based on number of training days & goal
      const splitTemplates = {
        1: [{ title: 'Full Body Power & Conditioning', cats: ['Chest', 'Back', 'Legs', 'Shoulders', 'Abs'] }],
        2: [
          { title: 'Upper Body Strength & Hypertrophy', cats: ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'] },
          { title: 'Lower Body & Core Foundation', cats: ['Legs', 'Abs', 'Calves', 'Cardio'] }
        ],
        3: [
          { title: 'Push — Chest, Shoulders & Triceps', cats: ['Chest', 'Shoulders', 'Triceps'] },
          { title: 'Pull — Back, Rear Delts & Biceps', cats: ['Back', 'Biceps', 'Forearms'] },
          { title: 'Legs & Core Performance', cats: ['Legs', 'Abs'] }
        ],
        4: [
          { title: 'Upper Body A (Push Focus)', cats: ['Chest', 'Shoulders', 'Triceps', 'Back'] },
          { title: 'Lower Body A (Quad & Core)', cats: ['Legs', 'Abs'] },
          { title: 'Upper Body B (Pull & Arms)', cats: ['Back', 'Biceps', 'Shoulders', 'Forearms'] },
          { title: 'Lower Body B (Posterior & Conditioning)', cats: ['Legs', 'Abs', 'Cardio'] }
        ],
        5: [
          { title: 'Chest & Triceps', cats: ['Chest', 'Triceps'] },
          { title: 'Back & Biceps', cats: ['Back', 'Biceps', 'Forearms'] },
          { title: 'Legs & Abs', cats: ['Legs', 'Abs'] },
          { title: 'Shoulders & Arms', cats: ['Shoulders', 'Biceps', 'Triceps'] },
          { title: 'Full Body Athletic & Conditioning', cats: ['Legs', 'Chest', 'Back', 'Cardio'] }
        ],
        6: [
          { title: 'Chest + Triceps', cats: ['Chest', 'Triceps'] },
          { title: 'Back + Biceps', cats: ['Back', 'Biceps'] },
          { title: 'Legs + Abs', cats: ['Legs', 'Abs'] },
          { title: 'Shoulders + Forearms', cats: ['Shoulders', 'Forearms'] },
          { title: 'Chest + Back Hypertrophy', cats: ['Chest', 'Back'] },
          { title: 'Arms + Core + Conditioning', cats: ['Biceps', 'Triceps', 'Abs', 'Cardio'] }
        ],
        7: [
          { title: 'Chest + Triceps', cats: ['Chest', 'Triceps'] },
          { title: 'Back + Biceps', cats: ['Back', 'Biceps'] },
          { title: 'Legs (Quad Focus)', cats: ['Legs'] },
          { title: 'Shoulders + Abs', cats: ['Shoulders', 'Abs'] },
          { title: 'Upper Body Pump', cats: ['Chest', 'Back', 'Arms'] },
          { title: 'Legs (Posterior) + Forearms', cats: ['Legs', 'Forearms'] },
          { title: 'Calisthenics & Metabolic Conditioning', cats: ['Calisthenics', 'Cardio', 'Abs'] }
        ]
      };

      const templates = selectedSplit ? selectedSplit.schedule : (splitTemplates[n] || splitTemplates[4]);
      const setsCount = level === 'Beginner' ? 3 : level === 'Intermediate' ? 4 : 4;
      const repScheme = goal === 'Strength' ? '5–6' : goal === 'Muscle Growth' ? '8–12' : goal === 'Calisthenics' ? '8–12' : goal === 'Fat Loss' ? '12–15' : '15–20';
      const restInterval = goal === 'Strength' ? '120–180s' : goal === 'Muscle Growth' ? '75–90s' : goal === 'Calisthenics' ? '60–90s' : '45–60s';
      const maxExercises = duration <= 30 ? 4 : duration <= 45 ? 5 : duration <= 60 ? 6 : 7;

      const daysObj = {};
      let trainIdx = 0;

      WEEKDAYS.forEach(day => {
        if (!selectedDays.includes(day)) {
          daysObj[day] = { isRest: true };
          return;
        }
        if (selectedSplit && trainIdx >= selectedSplit.days) {
          daysObj[day] = { isRest: true };
          trainIdx++;
          return;
        }
        const tpl = templates[trainIdx % templates.length];
        trainIdx++;
        const cats = splitCategoriesForGoal(tpl.cats, goal);
        const dayReps = tpl.reps || repScheme;
        const dayRest = tpl.rest || restInterval;

        const usedIds = new Set();
        const chosenExercises = [];

        // Filter exercises matching equipment (with Bodyweight fallback)
        let pool = EXERCISE_DB.filter(ex =>
          (cats.includes(ex.category) || (goal === 'Calisthenics' && ex.category === 'Calisthenics')) &&
          (equipment.includes(ex.equipment) || ex.equipment === 'Bodyweight')
        );
        if (pool.length < 3) {
          pool = EXERCISE_DB.filter(ex => equipment.includes(ex.equipment) || ex.equipment === 'Bodyweight');
        }
        if (shuffle) {
          pool = [...pool].sort(() => Math.random() - 0.5);
        }
        pool = rankPoolForGoal(pool, goal, level, shuffle);

        // Round-robin pick across target categories to avoid duplicate exercises
        let safety = 0;
        while (chosenExercises.length < maxExercises && safety < 50) {
          const cat = cats[safety % cats.length];
          const candidate = pool.find(ex => ex.category === cat && !usedIds.has(ex.id))
            || pool.find(ex => !usedIds.has(ex.id));
          if (candidate) {
            usedIds.add(candidate.id);
            chosenExercises.push({
              exerciseId: candidate.id,
              name: candidate.name,
              equipment: candidate.equipment,
              category: candidate.category,
              sets: setsCount,
              reps: dayReps
            });
          }
          safety++;
        }

        daysObj[day] = {
          isRest: false,
          title: tpl.title,
          muscles: tpl.cats.join(', '),
          duration,
          restInterval: dayRest,
          exercises: chosenExercises
        };
      });

      db.planBuilder.draftPlan = {
        id: 'plan_' + Date.now(),
        name: selectedSplit ? `${selectedSplit.name} (${goal})` : `${n}-Day ${goal} Split`,
        goal,
        level,
        split: selectedSplit ? selectedSplit.id : null,
        duration,
        createdAt: todayISO(),
        days: daysObj
      };
      saveDB();
      renderWorkoutPlanBuilder();
      showToast(shuffle ? 'Fresh exercise picks are ready!' : 'Game plan built! Save it when you’re ready to train.', 'success');
    }

    function saveDraftPlan() {
      const plan = db.planBuilder.draftPlan || db.activePlan;
      if (!plan) {
        showToast('Generate a workout plan first.', 'error');
        return;
      }
      db.activePlan = structuredClone(plan);
      db.savedPlans.unshift(structuredClone(plan));
      db.planBuilder.draftPlan = null;
      saveDB();
      renderWorkoutPlanBuilder();
      if (typeof onPlanUpdatedNotification === 'function') onPlanUpdatedNotification();
      showToast('Game plan saved! Your schedule and today’s session are updated.', 'success');
    }

    function discardDraftPlan() {
      db.planBuilder.draftPlan = null;
      saveDB();
      renderWorkoutPlanBuilder();
      showToast('Draft plan discarded.', 'info');
    }

    function removeExerciseFromPlanDay(day, exIndex) {
      const target = db.planBuilder.draftPlan || db.activePlan;
      if (!target || !target.days[day]) return;
      target.days[day].exercises.splice(exIndex, 1);
      saveDB();
      renderWorkoutPlanBuilder();
    }

    function reorderPlanDayExercises(day, orderIndices) {
      const target = db.planBuilder.draftPlan || db.activePlan;
      if (!target || !target.days[day]) return;
      const list = target.days[day].exercises;
      if (!Array.isArray(list) || orderIndices.length !== list.length) return;
      const reordered = orderIndices.map(i => list[i]).filter(Boolean);
      if (reordered.length !== list.length) return;
      const changed = orderIndices.some((origIdx, pos) => origIdx !== pos);
      if (!changed) return;
      target.days[day].exercises = reordered;
      saveDB();
      renderWorkoutPlanBuilder();
    }

    (function bindPlanExerciseDragAndDrop() {
      let dragState = null;

      function updateLiveNumbers(listEl) {
        const items = listEl.querySelectorAll('.plan-exercise-item');
        items.forEach((el, idx) => {
          const titleEl = el.querySelector('.plan-exercise-title');
          if (!titleEl) return;
          titleEl.textContent = titleEl.textContent.replace(/^\d+\.\s*/, `${idx + 1}. `);
        });
      }

      function onPointerMove(e) {
        if (!dragState) return;
        const { listEl, itemEl } = dragState;
        const items = [...listEl.querySelectorAll('.plan-exercise-item')];
        for (const sib of items) {
          if (sib === itemEl) continue;
          const rect = sib.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          const itemIdx = items.indexOf(itemEl);
          const sibIdx = items.indexOf(sib);
          if (itemIdx < sibIdx && e.clientY > midY) {
            listEl.insertBefore(itemEl, sib.nextSibling);
            updateLiveNumbers(listEl);
            break;
          }
          if (itemIdx > sibIdx && e.clientY < midY) {
            listEl.insertBefore(itemEl, sib);
            updateLiveNumbers(listEl);
            break;
          }
        }
      }

      function endDrag(commit) {
        if (!dragState) return;
        const { day, listEl, itemEl } = dragState;
        dragState = null;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerCancel);
        itemEl.classList.remove('is-dragging');
        listEl.classList.remove('is-drag-sorting');
        if (commit) {
          const orderIndices = [...listEl.querySelectorAll('.plan-exercise-item')]
            .map(el => Number(el.dataset.exIndex));
          reorderPlanDayExercises(day, orderIndices);
        } else {
          renderWorkoutPlanBuilder();
        }
      }

      function onPointerUp() { endDrag(true); }
      function onPointerCancel() { endDrag(false); }

      document.addEventListener('pointerdown', e => {
        const handle = e.target.closest?.('.plan-drag-handle');
        if (!handle) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const itemEl = handle.closest('.plan-exercise-item');
        const listEl = handle.closest('[data-plan-day-list]');
        if (!itemEl || !listEl) return;
        if (listEl.querySelectorAll('.plan-exercise-item').length < 2) return;

        e.preventDefault();
        dragState = {
          day: listEl.dataset.planDayList,
          listEl,
          itemEl
        };
        itemEl.classList.add('is-dragging');
        listEl.classList.add('is-drag-sorting');
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerCancel);
      });
    })();

    /*************************************************************************
     * 9. TAB 3: WORKOUT LOG, ACTIVE SESSION, REST TIMER & PROGRESS PHOTO PROMPT
     *************************************************************************/
    let activeElapsedInterval = null;
    let restTimerState = {
      totalSec: 90,
      remainingSec: 90,
      running: false,
      intervalId: null
    };

    function startPlannedWorkout(day, fromDraft = false) {
      const sourcePlan = fromDraft && db.planBuilder.draftPlan ? db.planBuilder.draftPlan : db.activePlan;
      const dayPlan = sourcePlan?.days?.[day];
      if (!dayPlan || dayPlan.isRest) {
        startEmptyWorkout();
        return;
      }

      db.activeSession = {
        id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        title: dayPlan.title,
        date: todayISO(),
        startedAt: Date.now(),
        plannedWorkout: true,
        planDay: day,
        planId: sourcePlan.id || null,
        exercises: dayPlan.exercises.map(ex => ({
          exerciseId: ex.exerciseId || '',
          name: ex.name,
          skipped: false,
          notes: '',
          sets: Array.from({ length: ex.sets || 3 }, () => ({
            weightKg: '',
            reps: parseInt(ex.reps) || 10,
            completed: false
          }))
        }))
      };
      saveDB();
      switchTab('log');
      showToast(`Let’s get it: ${dayPlan.title} started.`, 'success');
    }

    function startEmptyWorkout() {
      db.activeSession = {
        id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        title: 'Custom Gym Session',
        date: todayISO(),
        startedAt: Date.now(),
        plannedWorkout: false,
        exercises: []
      };
      saveDB();
      switchTab('log');
      showToast('Fresh session started. Add your first exercise below!', 'info');
    }

    function renderWorkoutLogTab() {
      const activeContainer = document.getElementById('active-workout-container');
      const hubContainer = document.getElementById('workout-log-hub');

      if (db.activeSession) {
        hubContainer.classList.add('hidden');
        activeContainer.classList.remove('hidden');
        renderActiveWorkoutScreen();
        return;
      }

      if (activeElapsedInterval) clearInterval(activeElapsedInterval);
      activeContainer.classList.add('hidden');
      hubContainer.classList.remove('hidden');

      // Render This Week's Plan Launcher
      const weekGrid = document.getElementById('log-weekly-plan-grid');
      if (!db.activePlan) {
        weekGrid.innerHTML = `<div class="col-span-full text-xs text-gray-400 py-4">No active game plan yet. Build one in the <strong>${esc(copyText('nav.plan'))}</strong> tab.</div>`;
      } else {
        weekGrid.innerHTML = WEEKDAYS.map(day => {
          const d = db.activePlan.days[day];
          if (d.isRest) {
            return `
              <div class="elevated-box p-3.5 opacity-60">
                <span class="text-[10px] font-bold uppercase text-gray-400"><span class="heading-emoji" aria-hidden="true">🔄</span>${esc(day)}</span>
                <p class="text-xs font-bold mt-0.5">${esc(copyText('plan.rest'))}</p>
              </div>
            `;
          }
          return `
            <div class="elevated-box p-3.5 flex flex-col justify-between gap-2.5">
              <div>
                <span class="text-[10px] font-extrabold uppercase text-volt-600 dark:text-volt-400"><span class="heading-emoji" aria-hidden="true">📅</span>${esc(day)} • ${esc(d.exercises.length)} exercises</span>
                <p class="text-xs font-extrabold mt-0.5 line-clamp-1">${esc(d.title)}</p>
              </div>
              <button data-click="[[&quot;startPlannedWorkout&quot;,${inlineJsArg(day)}]]" class="w-full py-2 rounded-full bg-volt-400/20 hover:bg-volt-400 text-volt-600 dark:text-volt-400 hover:text-charcoal-950 text-xs font-extrabold transition">
                ${esc(copyText('plan.start'))}
              </button>
            </div>
          `;
        }).join('');
      }

      // Saved Plans
      const savedList = document.getElementById('log-saved-plans-list');
      if (db.savedPlans.length === 0) {
        savedList.innerHTML = `<p class="text-xs text-gray-400 py-4"><span class="heading-emoji" aria-hidden="true">📁</span>No saved game plans yet. Your next one starts in the ${esc(copyText('nav.plan'))} tab.</p>`;
      } else {
        savedList.innerHTML = db.savedPlans.slice(0, 5).map((p, idx) => `
          <div class="elevated-box p-3.5 flex items-center justify-between gap-2">
            <div>
              <p class="text-xs font-bold">${esc(p.name)}</p>
              <p class="text-[11px] text-gray-400">${esc(p.goal)} • ${esc(p.level)}</p>
            </div>
            <button data-click="[[&quot;activateSavedPlan&quot;,${inlineJsArg(Number(idx))}]]" class="px-3 py-1.5 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold flex items-center gap-1">
                <span class="heading-emoji" aria-hidden="true">🔋</span>Activate
              </button>
          </div>
        `).join('');
      }

      // Past Completed Workouts
      const pastList = document.getElementById('log-past-workouts-list');
      const past = [...db.workouts].reverse();
      document.getElementById('log-past-count').textContent = `${past.length} sessions`;
      if (past.length === 0) {
        pastList.innerHTML = `<p class="text-xs text-gray-400 py-6 text-center"><span class="heading-emoji" aria-hidden="true">📭</span>No sessions logged yet. Your first workout will show up here.</p>`;
      } else {
        pastList.innerHTML = past.map(w => `
          <div class="elevated-box p-4 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h4 class="text-sm font-extrabold">${esc(w.title)}</h4>
                <p class="text-[11px] text-gray-400">${esc(w.date)} • ${esc(w.durationMin)} min • ${esc(w.totalSets)} sets</p>
              </div>
              <span class="px-3 py-1 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold">${formatWeight(w.totalVolumeKg, true)}</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${w.exercises.map(e => `<span class="text-[11px] px-2 py-0.5 rounded bg-white/60 dark:bg-charcoal-900 text-gray-600 dark:text-gray-300">${esc(e.name)}</span>`).join('')}
            </div>
          </div>
        `).join('');
      }

      lucide.createIcons();
    }

    function activateSavedPlan(idx) {
      const chosen = db.savedPlans[idx];
      if (!chosen) return;
      db.activePlan = structuredClone(chosen);
      saveDB();
      renderWorkoutLogTab();
      showToast(`Activated "${chosen.name}"`, 'success');
    }

    function renderActiveWorkoutScreen() {
      const s = db.activeSession;
      if (!s) return;
      const wUnit = weightUnitLabel();

      const container = document.getElementById('active-workout-container');
      container.innerHTML = `
        <!-- Top Kinetic Active Workout Header -->
        <div class="surface-card box-log-active-session p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-volt-400/40">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2.5 py-0.5 rounded-full bg-volt-400 text-charcoal-950 text-[11px] font-extrabold flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-charcoal-950 animate-ping"></span> <span class="heading-emoji" aria-hidden="true">🏃</span>Workout In Progress
              </span>
              <span class="text-xs text-gray-400">${esc(s.date)}</span>
            </div>
            <input type="text" value="${esc(s.title)}" data-change="[[&quot;setSessionTitle&quot;,{&quot;$&quot;:&quot;value&quot;}]]" class="text-xl sm:text-2xl font-display font-extrabold bg-transparent border-b border-transparent focus:border-volt-400 focus:outline-none w-full" />
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <div class="px-4 py-2 rounded-full bg-gray-100 dark:bg-charcoal-800 border border-gray-200 dark:border-charcoal-700 font-display font-extrabold text-sm text-volt-500 dark:text-volt-400 flex items-center gap-1.5">
              <i data-lucide="timer" class="w-4 h-4"></i>
              <span id="active-session-clock">00:00</span>
            </div>
            <button data-click="[[&quot;openAddExerciseToSessionModal&quot;]]" class="px-4 py-2.5 rounded-full bg-gray-100 dark:bg-charcoal-800 border border-gray-200 dark:border-charcoal-700 text-xs font-bold flex items-center gap-1.5 hover:border-volt-400">
              <i data-lucide="plus" class="w-4 h-4 text-volt-400"></i> <span class="heading-emoji" aria-hidden="true">➕</span>Add to the Session
            </button>
            <button data-click="[[&quot;cancelActiveWorkout&quot;]]" class="px-4 py-2.5 rounded-full bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 text-xs font-bold">
              Cancel
            </button>
            <button data-click="[[&quot;finishActiveWorkout&quot;]]" class="btn-primary px-6 py-2.5 text-xs sm:text-sm flex items-center gap-1.5">
              <i data-lucide="check-circle-2" class="w-4 h-4"></i> <span class="heading-emoji" aria-hidden="true">🏁</span>${esc(copyText('log.finishWorkout'))}
            </button>
          </div>
        </div>

        <!-- Functional Rest Timer Widget -->
        <div class="surface-card box-log-rest-timer p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="relative w-16 h-16 flex items-center justify-center">
              <svg class="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="27" stroke="currentColor" stroke-width="5" fill="none" class="text-gray-200 dark:text-charcoal-800" />
                <circle id="rest-timer-ring" cx="32" cy="32" r="27" stroke="var(--color-primary)" stroke-width="5" fill="none" stroke-dasharray="169.6" stroke-dashoffset="0" stroke-linecap="round" />
              </svg>
              <span id="rest-timer-display" class="absolute font-display font-extrabold text-sm">01:30</span>
            </div>
            <div>
              <h3 class="text-sm font-extrabold"><span class="heading-emoji" aria-hidden="true">⏱️</span>${esc(copyText('log.restTimer'))}</h3>
              <div class="flex items-center gap-1.5 mt-1.5">
                ${[30, 60, 90, 120].map(sec => `
                  <button data-click="[[&quot;setRestDuration&quot;,${inlineJsArg(Number(sec))}]]" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 dark:bg-charcoal-800 hover:bg-volt-400 hover:text-charcoal-950 transition">${esc(sec)}s</button>
                `).join('')}
                <input type="number" min="5" max="600" placeholder="Sec" data-change="[[&quot;setRestFromInput&quot;,{&quot;$&quot;:&quot;value&quot;}]]" class="w-14 px-2 py-1 rounded-full bg-gray-100 dark:bg-charcoal-800 text-[11px] text-center" />
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button data-click="[[&quot;startRestTimer&quot;]]" class="px-4 py-2 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold">Start</button>
            <button data-click="[[&quot;pauseRestTimer&quot;]]" class="px-4 py-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-xs font-bold">Pause</button>
            <button data-click="[[&quot;resetRestTimer&quot;]]" class="px-4 py-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-xs font-bold">Reset</button>
          </div>
        </div>

        <!-- Exercise Cards -->
        <div class="space-y-4">
          ${s.exercises.length === 0 ? `
            <div class="surface-card box-log-empty-session p-8 text-center">
              <p class="text-sm font-bold mb-2"><span class="heading-emoji" aria-hidden="true">🏋️</span>No exercises in this session yet</p>
              <button data-click="[[&quot;openAddExerciseToSessionModal&quot;]]" class="btn-primary px-5 py-2.5 text-xs">➕ Add to the Session</button>
            </div>
          ` : s.exercises.map((ex, exIdx) => `
            <div class="surface-card box-log-session-exercise box-log-session-exercise-${exIdx + 1} p-5 space-y-3 ${ex.skipped ? 'opacity-50' : ''}">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="text-base font-extrabold flex items-center gap-1.5"><span class="heading-emoji" aria-hidden="true">🔢</span>${exIdx + 1}. ${esc(ex.name)} ${ex.skipped ? '<span class="text-xs text-volt-400">(Skipped)</span>' : ''}</h3>
                </div>
                <div class="flex items-center gap-2">
                  ${ex.exerciseId ? `<button data-click="[[&quot;openExerciseDetailModal&quot;,${inlineJsArg(ex.exerciseId)}]]" class="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-charcoal-800 text-gray-500 dark:text-gray-300 hover:text-volt-400">How</button>` : ''}
                  <button data-click="[[&quot;toggleSkipSessionExercise&quot;,${inlineJsArg(Number(exIdx))}]]" class="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-charcoal-800 text-gray-400 hover:text-volt-400">
                    ${ex.skipped ? '🔄 Unskip' : '⏭️ Skip'}
                  </button>
                  <button data-click="[[&quot;removeSessionExercise&quot;,${inlineJsArg(Number(exIdx))}]]" class="p-1.5 rounded-full text-rose-400 hover:bg-rose-500/10" title="Remove Exercise">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Exercise Notes -->
              <input type="text" value="${esc(ex.notes || '')}" placeholder="Add form note, tempo, or machine pin setting..." data-change="[[&quot;setSessionNotes&quot;,${inlineJsArg(exIdx)},{&quot;$&quot;:&quot;value&quot;}]]" class="w-full px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-charcoal-800/80 text-xs focus:outline-none focus:border-volt-400" />

              ${isBodyweightExercise(ex) ? `
                <div class="load-mode" role="group" aria-label="Load type">
                  ${[['bodyweight', 'Bodyweight'], ['extra', 'Extra weight']].map(([mode, label]) => `
                    <button type="button" class="load-mode-btn" aria-pressed="${sessionLoadMode(ex) === mode}" data-click="[[&quot;setSessionLoadMode&quot;,${inlineJsArg(Number(exIdx))},&quot;${mode}&quot;]]">${label}</button>
                  `).join('')}
                </div>
              ` : ''}

              <!-- Sets Table -->
              <div class="space-y-2">
                <div class="grid grid-cols-12 gap-2 text-[11px] font-bold text-gray-400 px-2">
                  <div class="col-span-2">SET</div>
                  <div class="col-span-4">${isBodyweightExercise(ex) ? (sessionLoadMode(ex) === 'extra' ? `EXTRA (${esc(wUnit)})` : 'LOAD') : `WEIGHT (${esc(wUnit)})`}</div>
                  <div class="col-span-4">REPS</div>
                  <div class="col-span-2 text-right">DONE</div>
                </div>
                ${ex.sets.map((set, setIdx) => {
                  const displayW = set.weightKg !== '' ? formatWeight(set.weightKg) : '';
                  return `
                    <div class="grid grid-cols-12 gap-2 items-center p-2 rounded-xl ${set.completed ? 'bg-volt-400/15 border border-volt-400/40' : 'elevated-box'}">
                      <div class="col-span-2 font-display font-extrabold text-xs pl-1">#${setIdx + 1}</div>
                      <div class="col-span-4">
                        ${isBodyweightExercise(ex) && sessionLoadMode(ex) === 'bodyweight' ? '<span class="load-bw">Bodyweight</span>' : `<input type="number" step="0.5" value="${esc(displayW)}" placeholder="0" data-change="[[&quot;updateSessionSet&quot;,${inlineJsArg(Number(exIdx))},${inlineJsArg(Number(setIdx))},&quot;weight&quot;,{&quot;$&quot;:&quot;value&quot;}]]" class="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-charcoal-900 border border-gray-200 dark:border-charcoal-700 text-xs font-bold" />`}
                      </div>
                      <div class="col-span-4">
                        <input type="number" value="${esc(set.reps)}" placeholder="10" data-change="[[&quot;updateSessionSet&quot;,${inlineJsArg(Number(exIdx))},${inlineJsArg(Number(setIdx))},&quot;reps&quot;,{&quot;$&quot;:&quot;value&quot;}]]" class="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-charcoal-900 border border-gray-200 dark:border-charcoal-700 text-xs font-bold" />
                      </div>
                      <div class="col-span-2 flex justify-end">
                        <button data-click="[[&quot;toggleSetCompleted&quot;,${inlineJsArg(Number(exIdx))},${inlineJsArg(Number(setIdx))}]]" type="button" class="set-done-btn" aria-label="Mark set ${setIdx + 1} done" aria-pressed="${!!set.completed}">
                          <i data-lucide="check" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="flex gap-2 pt-1">
                <button data-click="[[&quot;addSetToSessionExercise&quot;,${inlineJsArg(Number(exIdx))}]]" class="text-xs font-bold text-volt-600 dark:text-volt-400 hover:underline">➕ Add Set</button>
                ${ex.sets.length > 1 ? `<button data-click="[[&quot;removeSetFromSessionExercise&quot;,${inlineJsArg(Number(exIdx))}]]" class="text-xs font-semibold text-gray-400 hover:text-rose-400 ml-3">➖ Remove Set</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;

      updateRestTimerUI();
      startElapsedClock();
      lucide.createIcons();
    }

    function startElapsedClock() {
      if (activeElapsedInterval) clearInterval(activeElapsedInterval);
      const update = () => {
        if (!db.activeSession) return;
        const sec = Math.max(0, Math.floor((Date.now() - db.activeSession.startedAt) / 1000));
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        const el = document.getElementById('active-session-clock');
        if (el) el.textContent = `${m}:${s}`;
      };
      update();
      activeElapsedInterval = setInterval(update, 1000);
    }

    function setRestDuration(seconds) {
      restTimerState.totalSec = seconds;
      restTimerState.remainingSec = seconds;
      updateRestTimerUI();
      startRestTimer();
    }

    function startRestTimer() {
      if (restTimerState.running) return;
      if (restTimerState.remainingSec <= 0) restTimerState.remainingSec = restTimerState.totalSec;
      restTimerState.running = true;
      restTimerState.intervalId = setInterval(() => {
        restTimerState.remainingSec--;
        updateRestTimerUI();
        if (restTimerState.remainingSec <= 0) {
          pauseRestTimer();
          playChime();
          showToast('Rest’s done. Ready for the next set?', 'success');
        }
      }, 1000);
    }

    function pauseRestTimer() {
      restTimerState.running = false;
      if (restTimerState.intervalId) clearInterval(restTimerState.intervalId);
    }

    function resetRestTimer() {
      pauseRestTimer();
      restTimerState.remainingSec = restTimerState.totalSec;
      updateRestTimerUI();
    }

    function updateRestTimerUI() {
      const disp = document.getElementById('rest-timer-display');
      const ring = document.getElementById('rest-timer-ring');
      if (!disp || !ring) return;
      const m = String(Math.floor(restTimerState.remainingSec / 60)).padStart(2, '0');
      const s = String(restTimerState.remainingSec % 60).padStart(2, '0');
      disp.textContent = `${m}:${s}`;
      const ratio = restTimerState.totalSec > 0 ? restTimerState.remainingSec / restTimerState.totalSec : 0;
      ring.style.strokeDashoffset = (169.6 * (1 - ratio)).toFixed(1);
    }

    function isBodyweightExercise(ex) {
      const match = EXERCISE_DB.find(e => e.id === ex.exerciseId || e.name === ex.name);
      return match?.equipment === 'Bodyweight';
    }

    function sessionLoadMode(ex) {
      if (ex.loadMode) return ex.loadMode;
      return ex.sets.some(set => Number(set.weightKg) > 0) ? 'extra' : 'bodyweight';
    }

    function setSessionLoadMode(exIdx, mode) {
      const ex = db.activeSession.exercises[exIdx];
      if (sessionLoadMode(ex) === mode) return;
      ex.loadMode = mode;
      ex.sets.forEach(set => {
        if (mode === 'bodyweight') {
          // Remember the added weight so switching back restores it.
          set.extraKg = set.weightKg;
          set.weightKg = '';
        } else {
          set.weightKg = set.extraKg ?? '';
        }
      });
      saveDB();
      renderActiveWorkoutScreen();
    }

    function updateSessionSet(exIdx, setIdx, field, rawVal) {
      const set = db.activeSession.exercises[exIdx].sets[setIdx];
      if (field === 'weight') set.weightKg = toStoredKg(rawVal) ?? '';
      if (field === 'reps') set.reps = parseInt(rawVal) || 0;
      saveDB();
    }

    function toggleSetCompleted(exIdx, setIdx) {
      const set = db.activeSession.exercises[exIdx].sets[setIdx];
      set.completed = !set.completed;
      saveDB();
      renderActiveWorkoutScreen();
      if (set.completed) {
        resetRestTimer();
        startRestTimer();
      }
    }

    function addSetToSessionExercise(exIdx) {
      const prev = db.activeSession.exercises[exIdx].sets.slice(-1)[0] || { weightKg: '', reps: 10 };
      db.activeSession.exercises[exIdx].sets.push({ weightKg: prev.weightKg, reps: prev.reps, completed: false });
      saveDB();
      renderActiveWorkoutScreen();
    }

    function removeSetFromSessionExercise(exIdx) {
      db.activeSession.exercises[exIdx].sets.pop();
      saveDB();
      renderActiveWorkoutScreen();
    }

    function toggleSkipSessionExercise(exIdx) {
      db.activeSession.exercises[exIdx].skipped = !db.activeSession.exercises[exIdx].skipped;
      saveDB();
      renderActiveWorkoutScreen();
    }

    function removeSessionExercise(exIdx) {
      db.activeSession.exercises.splice(exIdx, 1);
      saveDB();
      renderActiveWorkoutScreen();
    }

    function openAddExerciseToSessionModal() {
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold">📦 Add Exercise to Session</h3>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <input type="text" id="session-ex-search" data-input="[[&quot;filterSessionExModal&quot;,{&quot;$&quot;:&quot;value&quot;}]]" placeholder="Filter exercises..." class="w-full px-4 py-2 rounded-full bg-slate-100 dark:bg-navy-800 text-sm" />
          <div id="session-ex-modal-list" class="space-y-2 max-h-72 overflow-y-auto">
            ${EXERCISE_DB.map(ex => `
              <button data-click="[[&quot;appendExerciseToSession&quot;,${inlineJsArg(ex.id)}]]" class="w-full text-left p-3 rounded-xl elevated-box hover:border-ice-400 flex items-center justify-between">
                <div>
                  <p class="text-xs font-bold">${esc(ex.name)}</p>
                  <p class="text-[11px] text-slate-400">${esc(ex.category)} • ${esc(ex.equipment)}</p>
                </div>
                <span class="text-xs font-bold text-ice-400">+ Add</span>
              </button>
            `).join('')}
          </div>
        </div>
      `);
    }

    function filterSessionExModal(query) {
      const q = query.toLowerCase();
      const filtered = EXERCISE_DB.filter(e => e.name.toLowerCase().includes(q) || e.category.toLowerCase().includes(q));
      document.getElementById('session-ex-modal-list').innerHTML = filtered.map(ex => `
        <button data-click="[[&quot;appendExerciseToSession&quot;,${inlineJsArg(ex.id)}]]" class="w-full text-left p-3 rounded-xl elevated-box hover:border-ice-400 flex items-center justify-between">
          <div>
            <p class="text-xs font-bold">${esc(ex.name)}</p>
            <p class="text-[11px] text-slate-400">${esc(ex.category)} • ${esc(ex.equipment)}</p>
          </div>
          <span class="text-xs font-bold text-ice-400">+ Add</span>
        </button>
      `).join('');
    }

    function appendExerciseToSession(exId) {
      const ex = EXERCISE_DB.find(e => e.id === exId);
      if (!ex || !db.activeSession) return;
      db.activeSession.exercises.push({
        exerciseId: ex.id,
        name: ex.name,
        skipped: false,
        notes: '',
        sets: [
          { weightKg: '', reps: 10, completed: false },
          { weightKg: '', reps: 10, completed: false },
          { weightKg: '', reps: 10, completed: false }
        ]
      });
      saveDB();
      closeModal();
      renderActiveWorkoutScreen();
    }

    function cancelActiveWorkout() {
      openModal(`
        <div class="space-y-4">
          <h3 class="text-lg font-extrabold text-rose-400">❓ Cancel Active Workout?</h3>
          <p class="text-sm text-slate-400">Your current unsaved sets will be discarded.</p>
          <div class="flex gap-2 justify-end">
            <button data-click="[[&quot;closeModal&quot;]]" class="px-4 py-2 rounded-full bg-slate-100 dark:bg-navy-800 text-xs font-bold">⏭️ Keep Training</button>
            <button data-click="[[&quot;discardSession&quot;]]" class="px-4 py-2 rounded-full bg-rose-500 text-white text-xs font-bold">🗑️ Discard Session</button>
          </div>
        </div>
      `);
    }

    function finishActiveWorkout() {
      const s = db.activeSession;
      if (!s) return;
      if (db.workouts.some(workout => workout.id === s.id && workout.status === 'completed')) {
        db.activeSession = null;
        saveDB();
        renderWorkoutLogTab();
        showToast('This session is already in your workout history.', 'info');
        return;
      }
      const previousStreak = calculateStats().currentStreak;

      // Calculate metrics & check Personal Records
      const prevMaxByExercise = {};
      db.workouts.forEach(w => {
        w.exercises.forEach(ex => {
          ex.sets.forEach(st => {
            const wKg = Number(st.weightKg) || 0;
            if (wKg > (prevMaxByExercise[ex.name] || 0)) prevMaxByExercise[ex.name] = wKg;
          });
        });
      });

      let totalSets = 0;
      let totalVolumeKg = 0;
      let completedExercises = 0;
      const newPRs = [];

      s.exercises.forEach(ex => {
        if (ex.skipped) return;
        const doneSets = ex.sets.filter(st => st.completed || (Number(st.weightKg) > 0 && Number(st.reps) > 0));
        if (doneSets.length > 0) completedExercises++;
        doneSets.forEach(st => {
          totalSets++;
          const wKg = Number(st.weightKg) || 0;
          const reps = Number(st.reps) || 0;
          totalVolumeKg += wKg * reps;
          if (wKg > 0 && wKg > (prevMaxByExercise[ex.name] || 0)) {
            prevMaxByExercise[ex.name] = wKg;
            if (!newPRs.some(p => p.name === ex.name)) {
              newPRs.push({ name: ex.name, weightKg: wKg });
            }
          }
        });
      });

      const durationMin = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
      const completedRecord = {
        id: s.id,
        title: s.title,
        date: s.date,
        completedAt: new Date().toISOString(),
        plannedWorkout: s.plannedWorkout === true,
        planDay: s.planDay || null,
        planId: s.planId || null,
        status: 'completed',
        durationMin,
        exercisesCompleted: completedExercises,
        totalSets,
        totalVolumeKg: +totalVolumeKg.toFixed(1),
        prs: newPRs,
        exercises: s.exercises
      };

      db.workouts.push(completedRecord);
      const streakIncreased = calculateStats().currentStreak > previousStreak;
      const achievementMessage = newPRs.length
        ? toneMessage('personalRecord')
        : streakIncreased ? toneMessage('streak') : '';
      db.activeSession = null;
      pauseRestTimer();
      const progressionChanges = saveDB();
      showProgressionFeedback(progressionChanges);
      if (typeof onWorkoutCompletedNotification === 'function') onWorkoutCompletedNotification(completedRecord);
      renderNavigation();
      renderWorkoutLogTab();

      // Mandatory Post-Workout Summary + Progress Photo Prompt
      openModal(`
        <div class="space-y-5">
          <div class="text-center">
            <div class="w-12 h-12 rounded-2xl bg-volt-400 text-charcoal-950 flex items-center justify-center mx-auto mb-2">
              <i data-lucide="trophy" class="w-6 h-6"></i>
            </div>
            <h3 class="text-2xl font-display font-extrabold">${esc(toneMessage('completed'))}</h3>
            ${achievementMessage ? `<p class="text-sm text-volt-500 dark:text-volt-400 font-semibold">${esc(achievementMessage)}</p>` : ''}
            <p class="text-xs text-gray-400">${esc(completedRecord.title)} • ${esc(completedRecord.date)}</p>
          </div>

          <div class="grid grid-cols-2 gap-2.5 text-center">
            <div class="elevated-box p-3">
              <p class="text-[11px] text-gray-400">⏱️ Duration</p>
              <p class="text-lg font-extrabold">${durationMin} min</p>
            </div>
            <div class="elevated-box p-3">
              <p class="text-[11px] text-gray-400">📦 Total Volume</p>
              <p class="text-lg font-extrabold text-volt-500 dark:text-volt-400">${formatWeight(totalVolumeKg, true)}</p>
            </div>
            <div class="elevated-box p-3">
              <p class="text-[11px] text-gray-400">🏋️ Exercises / Sets</p>
              <p class="text-lg font-extrabold">${completedExercises} / ${totalSets}</p>
            </div>
            <div class="elevated-box p-3">
              <p class="text-[11px] text-gray-400">🎯 New PRs</p>
              <p class="text-lg font-extrabold text-volt-500 dark:text-volt-400">${newPRs.length}</p>
            </div>
          </div>

          ${newPRs.length > 0 ? `
            <div class="p-3 rounded-2xl bg-volt-400/15 border border-volt-400/40 text-xs">
              <p class="font-extrabold text-volt-500 dark:text-volt-400 mb-1">${esc(copyText('log.prListTitle'))}</p>
              ${newPRs.map(p => `<p>• ${esc(p.name)}: <strong>${formatWeight(p.weightKg, true)}</strong></p>`).join('')}
            </div>
          ` : ''}

          <!-- Post-Workout Private Progress Photo Prompt -->
          <div class="elevated-box p-4 space-y-3 border-volt-400/35">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-extrabold flex items-center gap-1.5">
                <i data-lucide="camera" class="w-4 h-4 text-volt-500 dark:text-volt-400"></i> 📸 Capture Post-Workout Progress Photo
              </h4>
              <span class="private-badge">Private</span>
            </div>
            <p class="text-xs text-gray-400">Add progress photos for your monthly video. They are stored on this device only.</p>

            <input type="text" id="post-workout-photo-note" maxlength="1000" placeholder="Optional note (e.g., Post push-day pump)" class="w-full px-3 py-2 rounded-xl bg-white dark:bg-charcoal-900 border border-gray-200 dark:border-charcoal-700 text-xs" />

            <div class="grid grid-cols-2 gap-2">
              <label class="btn-primary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer">
                <i data-lucide="camera" class="w-3.5 h-3.5 flex-shrink-0"></i> <span>Take Photo</span>
                <input type="file" accept="image/*" capture="environment" class="hidden" data-change="[[&quot;savePostWorkoutPhoto&quot;,{&quot;$&quot;:&quot;event&quot;},${inlineJsArg(completedRecord.id)},${inlineJsArg(completedRecord.date)}]]" />
              </label>
              <label class="py-2.5 px-3 rounded-full bg-gray-200 dark:bg-charcoal-900 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer">
                <i data-lucide="image" class="w-3.5 h-3.5 flex-shrink-0 text-volt-400"></i> <span>Upload Gallery</span>
                <input type="file" accept="image/*" class="hidden" data-change="[[&quot;savePostWorkoutPhoto&quot;,{&quot;$&quot;:&quot;event&quot;},${inlineJsArg(completedRecord.id)},${inlineJsArg(completedRecord.date)}]]" />
              </label>
            </div>
          </div>

          <button data-click="[[&quot;closeModal&quot;]]" class="w-full py-2.5 rounded-full text-xs font-semibold text-gray-400 hover:text-white">
            ⏭️ Skip Photo & Close
          </button>
        </div>
      `);
    }

    async function savePostWorkoutPhoto(event, workoutId, dateStr) {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const note = document.getElementById('post-workout-photo-note')?.value || '';
        if (note.length > 1000) {
          showToast('Keep photo notes under 1,000 characters.', 'error');
          return;
        }
        const dataUrl = await compressImageFile(file);
        const photo = { id: 'photo_' + Date.now(), date: dateStr, dataUrl, note, workoutId };
        await PhotoVault.put(photo);
        db.photos.push(photo);
        saveDB();
        closeModal();
        showToast('Private progress photo saved to your journal!', 'success');
      } catch (err) {
        showToast('Could not process image file.', 'error');
      }
    }

    /*************************************************************************
     * 10. TAB 4: EXERCISE LIBRARY
     *************************************************************************/
    let librarySelectedCategory = 'All';
    let librarySelectedMuscle = 'All';
    let libraryFavoritesOnly = false;

    /*************************************************************************
     * 2b. MUSCLE FIGURE (front/back anatomy map that highlights target muscles)
     *************************************************************************/
    const MUSCLE_LABELS = {
      chest: 'Chest', delts: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
      abs: 'Abs', obliques: 'Obliques', quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes',
      calves: 'Calves', lats: 'Lats', upperBack: 'Upper Back', erectors: 'Lower Back'
    };
    const MUSCLE_RULES = [
      ['chest', /pector|chest/i],
      ['delts', /delt|shoulder/i],
      ['biceps', /bicep|brachialis|\barms?\b/i],
      ['triceps', /tricep|anconeus|\barms?\b/i],
      ['forearms', /forearm|brachioradialis|grip|wrist/i],
      ['abs', /abdom|\babs?\b|core|transverse|hip flexor/i],
      ['obliques', /oblique/i],
      ['quads', /quad|\blegs?\b/i],
      ['hamstrings', /hamstring|posterior chain|\blegs?\b/i],
      ['glutes', /glute|posterior chain|\blegs?\b/i],
      ['calves', /calf|calves|gastrocnem|soleus|\blegs?\b/i],
      ['lats', /latissimus|\blats?\b|\bback\b/i],
      ['upperBack', /trap|rhomboid|mid-back|upper back|\bback\b/i],
      ['erectors', /erector|spinal|posterior chain|lower back/i]
    ];
    const MF_BACK_KEYS = ['lats', 'upperBack', 'erectors', 'glutes', 'hamstrings', 'triceps'];

    // Muscle map drawn for the left half of the body; the right half is mirrored across x = 100.
    const MF_BODY_LEFT = [
      'M64 84 C52 88 48 102 48 118 L46 176 C46 196 42 222 40 246 L36 268 C38 274 50 276 54 270 L60 246 C62 222 64 200 66 180 C70 160 74 140 74 124 C72 104 70 92 64 84 Z',
      'M100 66 C86 66 72 72 62 84 C68 98 74 118 74 136 L72 196 C72 214 70 228 68 240 L100 248 Z',
      'M68 240 C64 280 66 316 70 338 L72 378 C72 386 86 388 88 380 L94 340 C96 310 98 280 100 248 Z',
      'M72 380 L70 394 L92 396 L90 382 Z'
    ];
    const MF_HEAD = '<circle cx="100" cy="34" r="19"/><rect x="92" y="50" width="16" height="18" rx="5"/>';
    const MF_FRONT = [
      { key: 'chest', d: 'M100 92 C92 86 80 88 74 96 C70 104 72 116 78 122 C86 128 96 124 100 116 Z' },
      { key: 'delts', d: 'M66 84 C56 90 50 102 52 116 C58 110 66 102 72 94 Z' },
      { key: 'biceps', d: 'M52 124 C48 140 48 158 52 170 C58 168 62 152 62 134 C62 126 58 122 52 124 Z' },
      { key: 'forearms', d: 'M47 184 C43 206 40 226 38 246 L48 248 C52 226 56 206 61 186 Z' },
      { key: 'abs', d: 'M86 134 L100 134 L100 206 C95 209 90 207 87 200 Z' },
      { key: 'obliques', d: 'M74 142 C72 166 72 186 76 202 L86 200 C85 178 85 158 86 136 C80 134 76 136 74 142 Z' },
      { key: 'quads', d: 'M70 254 C66 282 68 310 72 332 L94 332 C98 306 100 280 98 254 Z' },
      { key: 'calves', d: 'M74 346 C70 360 72 376 76 386 L88 386 C90 370 92 356 92 344 Z' }
    ];
    const MF_BACK = [
      { key: 'delts', d: 'M66 84 C56 90 50 102 52 116 C58 110 66 102 72 94 Z' },
      { key: 'triceps', d: 'M52 124 C48 142 48 160 52 172 C60 170 64 152 62 130 C60 124 56 122 52 124 Z' },
      { key: 'forearms', d: 'M47 184 C43 206 40 226 38 246 L48 248 C52 226 56 206 61 186 Z' },
      { key: 'upperBack', d: 'M100 74 C92 74 84 78 80 84 C84 98 92 114 100 122 Z' },
      { key: 'lats', d: 'M76 104 C70 124 74 152 90 172 L98 138 C90 126 84 114 80 104 Z' },
      { key: 'erectors', d: 'M94 122 L106 122 L106 208 L94 208 Z', center: true },
      { key: 'glutes', d: 'M74 206 C70 222 72 236 84 242 L100 232 L100 206 C90 204 80 204 74 206 Z' },
      { key: 'hamstrings', d: 'M72 254 C68 282 70 310 74 332 L94 332 C98 306 100 280 98 254 Z' },
      { key: 'calves', d: 'M74 346 C70 360 72 376 76 386 L88 386 C90 370 92 356 92 344 Z' }
    ];

    function getExerciseMuscles(ex) {
      const matchKeys = text => MUSCLE_RULES.filter(([, re]) => re.test(text || '')).map(([k]) => k);
      const primary = new Set(matchKeys(ex.target));
      const secondary = new Set(matchKeys(ex.secondary).filter(k => !primary.has(k)));
      return { primary, secondary };
    }

    function mfPair(d, cls, centerOnly = false) {
      const base = `<path class="${cls}" d="${d}"/>`;
      return centerOnly ? base : base + `<path class="${cls}" d="${d}" transform="matrix(-1 0 0 1 200 0)"/>`;
    }

    function mfViewSVG(view, primary, secondary, mini = false) {
      const muscles = view === 'front' ? MF_FRONT : MF_BACK;
      const body = MF_BODY_LEFT.map(d => mfPair(d, 'mf-body')).join('') + `<g class="mf-body">${MF_HEAD}</g>`;
      const parts = muscles.map(m => {
        const state = primary.has(m.key) ? 'mf-primary' : secondary.has(m.key) ? 'mf-secondary' : '';
        return mfPair(m.d, `mf-muscle ${state}`, !!m.center);
      }).join('');
      return `<svg class="mf-svg${mini ? ' mf-svg-mini' : ''}" viewBox="0 0 200 400" role="img" aria-label="${view} muscle map"><g>${body}</g><g>${parts}</g></svg>`;
    }

    function muscleFigureSVG(ex, opts = {}) {
      const { primary, secondary } = getExerciseMuscles(ex);
      if (opts.mini) {
        const view = [...primary].some(k => MF_BACK_KEYS.includes(k)) ? 'back' : 'front';
        return mfViewSVG(view, primary, secondary, true);
      }
      const names = [...primary].map(k => MUSCLE_LABELS[k]);
      return `
        <div class="mf-figure-wrap">
          <figure class="mf-figure">${mfViewSVG('front', primary, secondary)}<figcaption>Front</figcaption></figure>
          <figure class="mf-figure">${mfViewSVG('back', primary, secondary)}<figcaption>Back</figcaption></figure>
        </div>
        <div class="mf-legend">
          <span><i class="mf-dot mf-dot-primary"></i>Primary</span>
          <span><i class="mf-dot mf-dot-secondary"></i>Secondary</span>
        </div>
        <p class="mf-muscle-list">${names.length ? names.join(', ') : 'Whole-body conditioning'}</p>
      `;
    }

    function renderExerciseLibrary() {
      renderInteractiveBodyMap();

      // Category / muscle pills use the same semantic selected-state hook as the
      // other library filters, independent of the general navigation colours.
      document.getElementById('lib-category-pills').innerHTML = EXERCISE_CATEGORIES.map(cat => `
        <button data-click="[[&quot;setLibraryCategory&quot;,${inlineJsArg(cat)}]]" class="library-selection-control library-selection-muscle pill-chip px-3.5 py-1.5 text-xs whitespace-nowrap ${
          librarySelectedCategory === cat
            ? 'is-selected font-extrabold'
            : 'bg-gray-100 dark:bg-charcoal-800 text-gray-600 dark:text-gray-300'
        }">${CATEGORY_EMOJIS[cat] || ''} ${esc(cat)}</button>
      `).join('');

      // Populate Equipment Dropdown once
      const eqSelect = document.getElementById('lib-equipment-select');
      if (eqSelect.options.length === 1) {
        EQUIPMENT_TYPES.forEach(eq => {
          const opt = document.createElement('option');
          opt.value = eq;
          opt.textContent = eq;
          eqSelect.appendChild(opt);
        });
      }

      const query = (document.getElementById('lib-search-input')?.value || '').toLowerCase();
      const eqFilter = eqSelect.value;
      const goalFilter = document.getElementById('lib-goal-select')?.value || 'All';

      const filtered = EXERCISE_DB.filter(ex => {
        if (librarySelectedCategory !== 'All' && ex.category !== librarySelectedCategory) return false;
        if (eqFilter !== 'All' && ex.equipment !== eqFilter) return false;
        if (goalFilter !== 'All' && !(ex.goals || []).includes(goalFilter)) return false;
        if (librarySelectedMuscle !== 'All') {
          const { primary, secondary } = getExerciseMuscles(ex);
          if (!primary.has(librarySelectedMuscle) && !secondary.has(librarySelectedMuscle)) return false;
        }
        if (libraryFavoritesOnly && !db.favorites.includes(ex.id)) return false;
        if (query && !`${ex.name} ${ex.target} ${ex.secondary} ${ex.category}`.toLowerCase().includes(query)) return false;
        return true;
      });

      const grid = document.getElementById('lib-exercises-grid');
      const selectedFilter = document.getElementById('lib-muscle-filter');
      if (selectedFilter) {
        selectedFilter.classList.toggle('hidden', librarySelectedMuscle === 'All');
        selectedFilter.innerHTML = librarySelectedMuscle === 'All' ? '' : `
          <span>Showing ${esc(MUSCLE_LABELS[librarySelectedMuscle] || librarySelectedMuscle)} exercises</span>
          <button type="button" data-click="[[&quot;clearLibraryMuscleFilter&quot;]]" class="im-clear-filter">Clear Filter</button>
        `;
      }
      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full surface-card box-library-empty p-8 text-center text-xs text-gray-400">${esc(copyText('library.empty'))}</div>`;
        return;
      }

      grid.innerHTML = filtered.map(ex => {
        const isFav = db.favorites.includes(ex.id);
        return `
          <div class="surface-card box-library-exercise box-library-exercise-${esc(ex.id)} p-5 flex flex-col justify-between gap-4 hover:border-volt-400/50">
            <div>
              <div class="flex items-start justify-between gap-2 mb-3">
                <div class="mf-mini-wrap">
                  ${muscleFigureSVG(ex, { mini: true })}
                </div>
                <div class="flex items-center gap-1.5">
                  ${ex.custom ? '<span class="custom-badge">Custom</span>' : ''}
                  <span class="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-charcoal-800 text-[10px] font-bold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-charcoal-700">${esc(ex.difficulty)}</span>
                  <button data-click="[[&quot;toggleFavoriteExercise&quot;,${inlineJsArg(ex.id)}]]" class="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-charcoal-800 transition" title="Favorite">
                    <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-volt-400 text-volt-400' : 'text-gray-400'}"></i>
                  </button>
                </div>
              </div>
              <h3 class="text-base font-extrabold">📋 ${esc(ex.name)}</h3>
              <p class="text-xs text-volt-600 dark:text-volt-400 font-semibold mt-0.5">${esc(ex.target)}</p>
              <p class="text-[11px] text-gray-400 mt-1">${esc(ex.category)} • ${esc(ex.equipment)}</p>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-200 dark:border-charcoal-700">
              <button data-click="[[&quot;openExerciseDetailModal&quot;,${inlineJsArg(ex.id)}]]" class="know-your-move-btn px-3 py-1.5 rounded-full bg-gray-100 dark:bg-charcoal-800 hover:bg-gray-200 dark:hover:bg-charcoal-700 text-xs font-bold whitespace-nowrap transition">
                👁️ ${esc(copyText('library.details'))}
              </button>
              <button data-click="[[&quot;openCreateExerciseModal&quot;,&quot;library&quot;]]" class="add-exercise-btn">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Exercise
              </button>
              <button data-click="[[&quot;openAddExerciseToPlanModal&quot;,${inlineJsArg(ex.id)}]]" class="px-3.5 py-2 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold transition hover:opacity-90">
                + Plan
              </button>
            </div>
          </div>
        `;
      }).join('');

      lucide.createIcons();
    }

    function toggleLibraryFavoritesFilter() {
      libraryFavoritesOnly = !libraryFavoritesOnly;
      const btn = document.getElementById('lib-fav-toggle');
      btn.classList.toggle('border-rose-400', libraryFavoritesOnly);
      btn.classList.toggle('text-rose-400', libraryFavoritesOnly);
      renderExerciseLibrary();
    }

    function toggleFavoriteExercise(exId) {
      const idx = db.favorites.indexOf(exId);
      if (idx >= 0) db.favorites.splice(idx, 1);
      else db.favorites.push(exId);
      saveDB();
      renderExerciseLibrary();
    }

    // Form video: link to the specific YouTube video when available, otherwise search YouTube for proper form.
    const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
    function videoWatchURL(ex) {
      if (typeof ex.videoId === 'string' && YOUTUBE_ID_RE.test(ex.videoId)) return `https://www.youtube.com/watch?v=${ex.videoId}`;
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(String(ex.name || '') + ' proper form')}`;
    }

    function renderTextBlock(text) {
      const lines = String(text ?? '').split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length <= 1) {
        return `<p class="text-slate-600 dark:text-slate-300 leading-relaxed">${esc(lines[0] || '')}</p>`;
      }
      return `<ul class="text-bullets">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
    }

    function openExerciseDetailModal(exId) {
      const ex = EXERCISE_DB.find(e => e.id === exId);
      if (!ex) return;
      openModal(`
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-bold text-ice-400 uppercase">${esc(ex.category)} • ${esc(ex.equipment)}</span>
              <h3 class="text-xl font-extrabold mt-0.5">${esc(ex.name)}</h3>
            </div>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>

          <div class="mb-4">${muscleFigureSVG(ex)}</div>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="elevated-box p-3">
              <p class="text-slate-400">Primary Target</p>
              <p class="font-bold mt-0.5">${esc(ex.target)}</p>
            </div>
            <div class="elevated-box p-3">
              <p class="text-slate-400">Recommended</p>
              <p class="font-bold text-ice-400 mt-0.5">${esc(ex.setsReps)}</p>
            </div>
          </div>

          <div class="text-xs">
            <p class="text-slate-400 font-semibold">Secondary Muscles</p>
            <p class="mt-0.5">${esc(ex.secondary)}</p>
          </div>

          <div class="elevated-box p-3.5 text-xs space-y-2">
            <p class="font-bold text-volt-600 dark:text-volt-400">How To Perform</p>
            <ol class="mf-steps">${(ex.steps || []).map(st => `<li>${esc(st)}</li>`).join('')}</ol>
            <a href="${videoWatchURL(ex)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-bold text-volt-600 dark:text-volt-400 hover:underline">Search form on YouTube &#8599;</a>
          </div>
          <div class="elevated-box p-3.5 text-xs space-y-1">
            <p class="font-bold text-emerald-400">Execution Instructions</p>
            ${renderTextBlock(ex.instructions)}
          </div>

          <div class="elevated-box p-3.5 text-xs space-y-1 border-rose-400/25">
            <p class="font-bold text-rose-400">Common Mistakes to Avoid</p>
            ${renderTextBlock(ex.mistakes)}
          </div>

          <button data-click="[[&quot;closeModal&quot;],[&quot;openAddExerciseToPlanModal&quot;,${inlineJsArg(ex.id)}]]" class="btn-primary w-full py-3 text-xs font-bold">
            + Add to Workout Plan
          </button>
          ${ex.custom ? `<button data-click="[[&quot;deleteCustomExercise&quot;,${inlineJsArg(ex.id)}]]" class="w-full py-2.5 rounded-full text-xs font-bold text-rose-400 border border-rose-400/40">Delete Custom Exercise</button>` : ''}
        </div>
      `);
    }

    function openAddExerciseToPlanModal(exId) {
      const ex = EXERCISE_DB.find(e => e.id === exId);
      if (!ex) return;
      const targetPlan = db.planBuilder.draftPlan || db.activePlan;
      if (!targetPlan) {
        openModal(`
          <div class="space-y-4">
            <h3 class="text-lg font-extrabold">No Workout Plan Found</h3>
            <p class="text-xs text-slate-400">Generate a weekly plan first so you can assign <strong>${esc(ex.name)}</strong> to a specific training day.</p>
            <button data-click="[[&quot;closeModal&quot;],[&quot;switchTab&quot;,&quot;plan&quot;]]" class="btn-primary w-full py-2.5 text-xs">Go to Workout Plan Builder</button>
          </div>
        `);
        return;
      }

      openModal(`
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-extrabold">Add "${esc(ex.name)}" to Plan</h3>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <p class="text-xs text-slate-400">Choose which day of <strong>${esc(targetPlan.name)}</strong> to append this exercise to:</p>
          <div class="grid grid-cols-2 gap-2">
            ${WEEKDAYS.map(day => {
              const d = targetPlan.days[day];
              return `
                <button data-click="[[&quot;confirmAddExerciseToPlanDay&quot;,${inlineJsArg(ex.id)},${inlineJsArg(day)}]]" class="p-3 rounded-xl elevated-box hover:border-ice-400 text-left">
                  <p class="text-xs font-extrabold text-ice-400">${day}</p>
                  <p class="text-[11px] truncate">${d.isRest ? 'Convert Rest → Workout' : esc(d.title)}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `);
    }

    /*************************************************************************
     * 10b. ADD EXERCISE BY MUSCLE (tap a muscle on the figure to browse exercises)
     *************************************************************************/
    let muscleAddContext = { mode: 'library', day: null };
    let muscleAddSelectedKey = null;

    function openMuscleAddModal(mode, day = null) {
      if (mode === 'day') {
        const plan = db.planBuilder.draftPlan || db.activePlan;
        if (!plan || !plan.days[day]) {
          showToast('Generate a workout plan first.', 'error');
          return;
        }
      }
      muscleAddContext = { mode, day };
      muscleAddSelectedKey = null;

      const subtitle = mode === 'day'
        ? `Adding to <strong>${esc(day)}</strong>`
        : 'Pick a muscle, then add an exercise to your plan';

      openModal(`
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-bold text-ice-400 uppercase">Add Exercise</span>
              <h3 class="text-xl font-extrabold mt-0.5">Pick Your Muscle</h3>
              <p class="text-xs text-slate-400 mt-0.5">${subtitle}</p>
            </div>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>

          <div class="mf-figure-wrap">
            <figure class="mf-figure">${mfPickerViewSVG('front')}<figcaption>Front</figcaption></figure>
            <figure class="mf-figure">${mfPickerViewSVG('back')}<figcaption>Back</figcaption></figure>
          </div>

          <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input id="muscle-add-search" type="search" placeholder="Search exercises..." aria-label="Search exercises" class="w-full pl-11 pr-4 py-2.5 rounded-full bg-gray-100 dark:bg-charcoal-800 border border-gray-200 dark:border-charcoal-700 text-xs font-semibold focus:outline-none focus:border-volt-400" />
          </div>

          <p id="muscle-add-label" class="mf-muscle-list">Tap a muscle to see exercises</p>
          <div id="muscle-add-list" class="space-y-2 max-h-72 overflow-y-auto">
            <p class="text-xs text-slate-400 text-center py-3">Tap a highlighted muscle above.</p>
          </div>
          <button data-click="[[&quot;createExerciseFromContext&quot;]]" class="add-exercise-btn add-exercise-btn--block"><i data-lucide="plus" class="w-3.5 h-3.5"></i> Create new exercise</button>
        </div>
      `);

      const searchInput = document.getElementById('muscle-add-search');
      if (searchInput) {
        searchInput.addEventListener('input', () => renderMuscleAddList());
      }
    }

    function mfPickerViewSVG(view) {
      const muscles = view === 'front' ? MF_FRONT : MF_BACK;
      const body = MF_BODY_LEFT.map(d => mfPair(d, 'mf-body')).join('') + `<g class="mf-body">${MF_HEAD}</g>`;
      const parts = muscles.map(m => {
        const attrs = `class="mf-muscle mf-pick" data-muscle="${m.key}" data-click="[[&quot;selectMuscleForAdd&quot;,${inlineJsArg(m.key)}]]"`;
        const right = m.center ? '' : `<path ${attrs} d="${m.d}" transform="matrix(-1 0 0 1 200 0)"/>`;
        return `<path ${attrs} d="${m.d}"/>${right}`;
      }).join('');
      return `<svg class="mf-svg" viewBox="0 0 200 400" role="img" aria-label="${view} muscle picker"><g>${body}</g><g>${parts}</g></svg>`;
    }

    function exercisesForMuscle(key) {
      return EXERCISE_DB
        .map(ex => {
          const { primary, secondary } = getExerciseMuscles(ex);
          if (primary.has(key)) return { ex, rank: 0 };
          if (secondary.has(key)) return { ex, rank: 1 };
          return null;
        })
        .filter(Boolean)
        .sort((a, b) => a.rank - b.rank)
        .map(r => r.ex);
    }

    function selectMuscleForAdd(key) {
      muscleAddSelectedKey = key;
      document.querySelectorAll('.mf-pick').forEach(el => {
        el.classList.toggle('is-chosen', el.dataset.muscle === key);
      });
      renderMuscleAddList();
    }

    function renderMuscleAddList() {
      const labelEl = document.getElementById('muscle-add-label');
      const list = document.getElementById('muscle-add-list');
      if (!labelEl || !list) return;

      const query = (document.getElementById('muscle-add-search')?.value || '').trim().toLowerCase();
      const isDay = muscleAddContext.mode === 'day';

      const renderItem = (ex, metaText) => {
        const action = isDay
          ? `[[&quot;confirmAddExerciseToPlanDay&quot;,${inlineJsArg(ex.id)},${inlineJsArg(muscleAddContext.day)},true]]`
          : `[[&quot;openAddExerciseToPlanModal&quot;,${inlineJsArg(ex.id)}]]`;
        return `
          <div class="elevated-box p-3 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-xs font-extrabold truncate">${esc(ex.name)}</p>
              <p class="text-[11px] text-slate-400">${metaText}</p>
            </div>
            <div class="flex items-center gap-1.5 flex-shrink-0">
              <button data-click="[[&quot;openExerciseDetailModal&quot;,${inlineJsArg(ex.id)}]]" class="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-charcoal-800 text-xs font-bold">Form</button>
              <button data-click="${action}" class="px-3 py-1.5 rounded-full bg-volt-400 text-charcoal-950 text-xs font-extrabold">${isDay ? '+ Add' : '+ Plan'}</button>
            </div>
          </div>`;
      };

      if (query) {
        const matches = EXERCISE_DB.filter(ex => (ex.name || '').toLowerCase().includes(query));
        labelEl.textContent = `Search Results (${matches.length})`;
        if (matches.length === 0) {
          list.innerHTML = '<p class="text-xs text-slate-400 text-center py-3">No exercises found</p>';
          return;
        }
        list.innerHTML = matches.map(ex =>
          renderItem(ex, `${esc(ex.category)} • ${esc(ex.equipment)} • ${esc(ex.difficulty)}`)
        ).join('');
        return;
      }

      if (!muscleAddSelectedKey) {
        labelEl.textContent = 'Tap a muscle to see exercises';
        list.innerHTML = '<p class="text-xs text-slate-400 text-center py-3">Tap a highlighted muscle above.</p>';
        return;
      }

      const key = muscleAddSelectedKey;
      labelEl.textContent = MUSCLE_LABELS[key] || key;
      const exs = exercisesForMuscle(key);
      if (exs.length === 0) {
        list.innerHTML = `<p class="text-xs text-slate-400 text-center py-3">No exercises tagged for ${esc(MUSCLE_LABELS[key] || key)} yet.</p>`;
        return;
      }

      list.innerHTML = exs.map(ex => {
        const isPrimary = getExerciseMuscles(ex).primary.has(key);
        return renderItem(ex, `${esc(ex.equipment)} • ${isPrimary ? 'Primary' : 'Secondary'} • ${esc(ex.difficulty)}`);
      }).join('');
    }

    /*************************************************************************
     * 10c. CREATE CUSTOM EXERCISE
     *************************************************************************/
    let ceContext = { mode: 'library', day: null };
    let ceGoals = [];

    function openCreateExerciseModal(mode = 'library', day = null) {
      if (mode === 'day') {
        const plan = db.planBuilder.draftPlan || db.activePlan;
        if (!plan || !plan.days[day]) {
          showToast('Generate a workout plan first.', 'error');
          return;
        }
      }
      ceContext = { mode, day };
      ceGoals = [];
      const opts = list => list.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('');

      openModal(`
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-bold text-ice-400 uppercase">New Exercise</span>
              <h3 class="text-xl font-extrabold mt-0.5">Create Exercise</h3>
              <p class="text-xs text-slate-400 mt-0.5">${mode === 'day' ? `It will be added to <strong>${esc(day)}</strong> after saving.` : 'It will be saved to your exercise library.'}</p>
            </div>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>

          <div>
            <label class="ce-label" for="ce-name">Exercise name</label>
            <input id="ce-name" class="ce-input" type="text" maxlength="80" placeholder="e.g. Cable Crossover" />
          </div>

          <div class="ce-grid">
            <div>
              <label class="ce-label" for="ce-category">Muscle group</label>
              <select id="ce-category" class="ce-select">${opts(EXERCISE_CATEGORIES.filter(c => c !== 'All'))}</select>
            </div>
            <div>
              <label class="ce-label" for="ce-equipment">Equipment</label>
              <select id="ce-equipment" class="ce-select">${opts(EQUIPMENT_TYPES)}</select>
            </div>
          </div>

          <div class="ce-grid">
            <div>
              <label class="ce-label" for="ce-difficulty">Difficulty</label>
              <select id="ce-difficulty" class="ce-select">${opts(LEVELS_LIST)}</select>
            </div>
            <div>
              <label class="ce-label" for="ce-setsreps">Recommended sets × reps</label>
              <input id="ce-setsreps" class="ce-input" type="text" placeholder="e.g. 3 sets × 10–12 reps" />
            </div>
          </div>

          <div class="ce-grid">
            <div>
              <label class="ce-label" for="ce-target">Primary target</label>
              <input id="ce-target" class="ce-input" type="text" placeholder="e.g. Pectoralis Major" />
            </div>
            <div>
              <label class="ce-label" for="ce-secondary">Secondary muscles</label>
              <input id="ce-secondary" class="ce-input" type="text" placeholder="e.g. Triceps, Front Delts" />
            </div>
          </div>

          <div>
            <span class="ce-label">Goals</span>
            <div class="ce-chips">
              ${GOALS_LIST.map(g => `<button type="button" class="ce-chip" data-goal="${esc(g)}" data-click="[[&quot;toggleCustomGoal&quot;,{&quot;$&quot;:&quot;el&quot;}]]">${esc(g)}</button>`).join('')}
            </div>
          </div>

          <div>
            <label class="ce-label" for="ce-steps">How to perform (one step per line)</label>
            <textarea id="ce-steps" class="ce-textarea" placeholder="Press Enter for the next step"></textarea>
          </div>
          <div>
            <label class="ce-label" for="ce-instructions">Execution instructions</label>
            <textarea id="ce-instructions" class="ce-textarea" placeholder="Press Enter for the next point"></textarea>
          </div>
          <div>
            <label class="ce-label" for="ce-mistakes">Common mistakes to avoid</label>
            <textarea id="ce-mistakes" class="ce-textarea" placeholder="Press Enter for the next point"></textarea>
          </div>
          <div>
            <label class="ce-label" for="ce-video">YouTube form video (optional)</label>
            <input id="ce-video" class="ce-input" type="text" placeholder="https://www.youtube.com/watch?v=..." />
          </div>

          <p id="ce-error" class="ce-error" role="alert"></p>
          <div class="ce-actions">
            <button data-click="[[&quot;closeModal&quot;]]" class="px-4 py-2.5 rounded-full text-xs font-bold text-gray-400">Cancel</button>
            <button data-click="[[&quot;saveCustomExercise&quot;]]" class="btn-primary px-6 py-2.5 text-xs font-bold">Save Exercise</button>
          </div>
        </div>
      `);
      bindListTextareas();
    }

    // Auto list behaviour: numbered steps (1. 2. 3.) or bullets (•).
    function listMarker(numbered, n) {
      return numbered ? `${n}. ` : '• ';
    }

    function enableListTyping(ta, numbered) {
      if (!ta) return;
      ta.addEventListener('focus', () => {
        if (!ta.value.trim()) ta.value = listMarker(numbered, 1);
        ta.setSelectionRange(ta.value.length, ta.value.length);
      });
      ta.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.shiftKey) return;
        e.preventDefault();
        const caret = ta.selectionStart;
        const lineStart = ta.value.slice(0, caret).lastIndexOf('\n') + 1;
        const line = ta.value.slice(lineStart, caret);
        const marker = numbered ? /^\d+\. $/ : /^• $/;

        // Enter on an empty item ends the list
        if (marker.test(line)) {
          ta.setRangeText('', lineStart, caret, 'end');
          return;
        }
        const before = ta.value.slice(0, caret);
        const filled = before.split('\n').filter(l => l.trim()).length;
        ta.setRangeText('\n' + listMarker(numbered, filled + 1), caret, ta.selectionEnd, 'end');
      });
    }

    function bindListTextareas() {
      enableListTyping(document.getElementById('ce-steps'), true);
      enableListTyping(document.getElementById('ce-instructions'), false);
      enableListTyping(document.getElementById('ce-mistakes'), false);
    }

    // Strip list markers ("1. ", "• ", "- ") and empty lines before saving.
    function cleanLines(id) {
      return document.getElementById(id).value
        .split('\n')
        .map(l => l.replace(/^\s*(\d+\.|•|-|\*)\s*/, '').trim())
        .filter(Boolean);
    }

    function toggleCustomGoal(btn) {
      const goal = btn.dataset.goal;
      const i = ceGoals.indexOf(goal);
      if (i >= 0) ceGoals.splice(i, 1);
      else ceGoals.push(goal);
      btn.classList.toggle('is-on', i < 0);
    }

    function parseYouTubeId(url) {
      try {
        const parsed = new URL(String(url || ''));
        if (parsed.protocol !== 'https:' ||
            !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(parsed.hostname)) return '';
        const candidate = parsed.hostname === 'youtu.be'
          ? parsed.pathname.split('/')[1]
          : parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})$/)?.[1];
        return typeof candidate === 'string' && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : '';
      } catch (_) {
        return '';
      }
    }

    function saveCustomExercise() {
      const get = id => document.getElementById(id).value.trim();
      const fail = msg => { document.getElementById('ce-error').textContent = msg; };

      const name = get('ce-name');
      const target = get('ce-target');
      const steps = cleanLines('ce-steps');
      const videoRaw = get('ce-video');
      const videoId = parseYouTubeId(videoRaw);
      const category = get('ce-category');
      const equipment = get('ce-equipment');
      const difficulty = get('ce-difficulty');
      const secondary = get('ce-secondary') || 'None';
      const setsReps = get('ce-setsreps') || '3 sets × 8–12 reps';
      const instructions = cleanLines('ce-instructions').join('\n') || steps.join(' ');
      const mistakes = cleanLines('ce-mistakes').join('\n') || 'None noted';

      if (!name) return fail('Enter an exercise name.');
      if (name.length > 80 || target.length > 120 || secondary.length > 120 || setsReps.length > 80 ||
          steps.length > 40 || steps.some(step => step.length > 300) ||
          instructions.length > 2000 || mistakes.length > 2000) {
        return fail('Keep exercise details within the allowed length limits.');
      }
      if (!EXERCISE_CATEGORIES.includes(category) || category === 'All' ||
          !EQUIPMENT_TYPES.includes(equipment) || !LEVELS_LIST.includes(difficulty)) {
        return fail('Choose a valid muscle group, equipment type, and difficulty.');
      }
      if (EXERCISE_DB.some(e => e.name.toLowerCase() === name.toLowerCase())) return fail('An exercise with this name already exists.');
      if (!target) return fail('Enter the primary target muscle.');
      if (steps.length === 0) return fail('Add at least one step under How to perform.');
      if (videoRaw && !videoId) return fail('Enter a valid YouTube link or leave it empty.');

      const ex = {
        id: 'custom_' + Date.now(),
        name,
        category,
        equipment,
        difficulty,
        target,
        secondary,
        setsReps,
        steps,
        instructions,
        mistakes,
        goals: [...ceGoals],
        ...(videoId ? { videoId } : {})
      };

      db.customExercises = db.customExercises || [];
      db.customExercises.push(ex);
      syncCustomExercises();
      saveDB();

      if (ceContext.mode === 'day') {
        confirmAddExerciseToPlanDay(ex.id, ceContext.day);
      } else {
        closeModal();
        renderExerciseLibrary();
        showToast(`Created ${name}`, 'success');
      }
    }

    function deleteCustomExercise(exId) {
      if (!confirm('Delete this custom exercise? Plans that already include it keep their copy.')) return;
      db.customExercises = (db.customExercises || []).filter(e => e.id !== exId);
      db.favorites = db.favorites.filter(id => id !== exId);
      syncCustomExercises();
      saveDB();
      closeModal();
      renderExerciseLibrary();
      showToast('Custom exercise deleted.', 'info');
    }

    function confirmAddExerciseToPlanDay(exId, day, keepOpen = false) {
      const ex = EXERCISE_DB.find(e => e.id === exId);
      const targetPlan = db.planBuilder.draftPlan || db.activePlan;
      if (!ex || !targetPlan) return;

      if (targetPlan.days[day].isRest) {
        targetPlan.days[day] = {
          isRest: false,
          title: `${ex.category} Focus`,
          muscles: ex.category,
          duration: 45,
          restInterval: '75s',
          exercises: []
        };
      }
      targetPlan.days[day].exercises.push({
        exerciseId: ex.id,
        name: ex.name,
        equipment: ex.equipment,
        category: ex.category,
        sets: 3,
        reps: '10–12'
      });
      saveDB();
      if (!keepOpen) closeModal();
      renderWorkoutPlanBuilder();
      showToast(`Added ${ex.name} to ${day}!`, 'success');
    }

    /*************************************************************************
     * 11. TAB 5: CALENDAR
     *************************************************************************/
    let calViewYear = new Date().getFullYear();
    let calViewMonth = new Date().getMonth();
    let calSelectedDate = todayISO();

    function getDateStatus(dateStr) {
      if (db.activeSession && db.activeSession.date === dateStr) return 'inprogress';
      const hasCompleted = db.workouts.some(w => w.date === dateStr && w.status === 'completed');
      if (hasCompleted) return 'completed';

      const dObj = new Date(dateStr + 'T12:00:00');
      const weekday = getWeekdayShort(dObj);
      const todayStr = todayISO();

      if (db.activePlan) {
        const planDay = db.activePlan.days[weekday];
        if (!planDay || planDay.isRest) return 'rest';
        if (dateStr < todayStr && dateStr >= (db.activePlan.createdAt || '2000-01-01')) return 'missed';
        if (dateStr >= todayStr) return 'planned';
      }
      return 'rest';
    }

    function changeCalendarMonth(delta) {
      calViewMonth += delta;
      if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
      if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
      renderCalendar();
    }

    function renderCalendar() {
      const monthDate = new Date(calViewYear, calViewMonth, 1);
      document.getElementById('cal-current-month-title').textContent = monthDate.toLocaleDateString('en-US', {
        month: 'long', year: 'numeric'
      });

      const startOffset = (monthDate.getDay() + 6) % 7;
      const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

      let counts = { completed: 0, missed: 0, planned: 0, rest: 0 };
      let gridHtml = '';
      for (let i = 0; i < startOffset; i++) gridHtml += `<div></div>`;

      const dotBadge = {
        completed: 'bg-emerald-400',
        missed: 'bg-rose-400',
        planned: 'bg-ice-400',
        inprogress: 'bg-amber-400',
        rest: 'bg-slate-500'
      };

      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const status = getDateStatus(dateStr);
        if (counts[status] !== undefined) counts[status]++;
        const isSelected = dateStr === calSelectedDate;
        const hasPhoto = db.photos.some(p => p.date === dateStr);

        gridHtml += `
          <button data-click="[[&quot;selectCalendarDate&quot;,${inlineJsArg(dateStr)}]]" class="p-2 sm:p-3 rounded-2xl border text-left flex flex-col justify-between aspect-square transition ${
            isSelected
              ? 'bg-ice-400/20 border-ice-400'
              : 'elevated-box hover:border-ice-400/40'
          }">
            <div class="flex items-center justify-between w-full">
              <span class="text-xs sm:text-sm font-extrabold">${day}</span>
              <span class="w-2 h-2 rounded-full ${dotBadge[status]}"></span>
            </div>
            <div class="flex items-center justify-between w-full">
              <span class="text-[9px] text-slate-400 capitalize hidden sm:inline">${status}</span>
              ${hasPhoto ? '<i data-lucide="camera" class="w-3 h-3 text-cyan-400"></i>' : ''}
            </div>
          </button>
        `;
      }

      document.getElementById('calendar-days-grid').innerHTML = gridHtml;
      document.getElementById('cal-stat-completed').textContent = counts.completed;
      document.getElementById('cal-stat-missed').textContent = counts.missed;
      document.getElementById('cal-stat-planned').textContent = counts.planned;
      document.getElementById('cal-stat-rest').textContent = counts.rest;

      const denom = counts.completed + counts.missed;
      const consistency = denom > 0 ? Math.round((counts.completed / denom) * 100) : (counts.completed > 0 ? 100 : 0);
      document.getElementById('cal-stat-consistency').textContent = `${consistency}%`;

      renderCalendarDayDetail();
      lucide.createIcons();
    }

    function renderCalendarDayDetail() {
      const detailEl = document.getElementById('calendar-day-detail');
      const dObj = new Date(calSelectedDate + 'T12:00:00');
      const weekday = getWeekdayShort(dObj);
      const status = getDateStatus(calSelectedDate);
      const completedLogs = db.workouts.filter(w => w.date === calSelectedDate && w.status === 'completed');
      const scheduled = db.activePlan?.days?.[weekday];
      const dayPhotos = db.photos.filter(p => p.date === calSelectedDate);

      detailEl.innerHTML = `
        <div class="space-y-4">
          <div>
            <span class="text-xs font-bold uppercase text-ice-400">${dObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
            <h3 class="text-xl font-extrabold mt-0.5 capitalize">Status: ${esc(status)}</h3>
          </div>

          <div class="elevated-box p-3.5 text-xs space-y-1">
            <p class="text-slate-400 font-semibold">Scheduled Plan (${esc(weekday)})</p>
            <p class="font-bold">${scheduled ? (scheduled.isRest ? 'Rest Day' : scheduled.title) : 'No active plan'}</p>
          </div>

          ${completedLogs.length > 0 ? completedLogs.map(w => `
            <div class="elevated-box p-3.5 text-xs space-y-2 border-emerald-400/30">
              <div class="flex justify-between font-bold text-emerald-400">
                <span>✓ ${esc(w.title)}</span>
                <span>${esc(w.durationMin)} min</span>
              </div>
              <p class="text-slate-400">Volume: ${formatWeight(w.totalVolumeKg, true)} • ${esc(w.totalSets)} sets</p>
              <div class="space-y-1 pt-1 border-t border-slate-200 dark:border-ice-400/10">
                ${w.exercises.map(ex => `<p>• ${esc(ex.name)} (${esc(ex.sets.length)} sets)</p>`).join('')}
              </div>
            </div>
          `).join('') : `<p class="text-xs text-slate-400">No completed workout logged on this date.</p>`}

          ${dayPhotos.length > 0 ? `
            <div class="space-y-2">
              <p class="text-xs font-bold text-cyan-400">Progress Photo</p>
              ${dayPhotos.map(p => `
                <img src="${esc(validImageDataUrl(p.dataUrl) ? p.dataUrl : '')}" data-click="[[&quot;openFullPhotoModal&quot;,${inlineJsArg(p.id)}]]" class="w-full h-44 object-cover rounded-2xl cursor-pointer border border-ice-400/30" />
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }

    /*************************************************************************
     * 12. TAB 6: BODY PROGRESS & PHOTO COMPARISON
     *************************************************************************/
    let bodyProgressChartInstance = null;
    let progressTrendRange = 'ALL';

    /*************************************************************************
     * BODY MAP: tap a muscle to see its measurement and change since your first entry
     *************************************************************************/
    const BM_META = {
      shoulders: { label: 'Shoulders', m: 'Shoulders', key: 'shouldersCm' },
      chest: { label: 'Chest', m: 'Chest', key: 'chestCm' },
      biceps: { label: 'Biceps', m: 'Arm', key: 'armsCm' },
      forearms: { label: 'Forearms', m: 'Forearm', key: 'forearmsCm' },
      abs: { label: 'Abs', m: 'Waist', key: 'waistCm' },
      obliques: { label: 'Obliques', m: 'Waist', key: 'waistCm' },
      quads: { label: 'Quads', m: 'Thigh', key: 'thighsCm' },
      calves: { label: 'Calves', m: 'Calf', key: 'calvesCm' },
      traps: { label: 'Traps', m: 'Neck (traps proxy)', key: 'neckCm' },
      lats: { label: 'Lats', m: 'Upper back (lats proxy)', key: 'upperBackCm' },
      triceps: { label: 'Triceps', m: 'Arm', key: 'armsCm' },
      lowerback: { label: 'Lower back', m: 'Waist', key: 'waistCm' },
      glutes: { label: 'Glutes', m: 'Hips / Glutes', key: 'hipsCm' },
      hamstrings: { label: 'Hamstrings', m: 'Thigh', key: 'thighsCm' }
    };
    const BM_LISTS = {
      front: ['shoulders', 'traps', 'chest', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'quads', 'calves'],
      back: ['traps', 'shoulders', 'lats', 'triceps', 'forearms', 'lowerback', 'glutes', 'hamstrings', 'calves']
    };
    // Muscle shapes for the left half (mirrored across x=150), in draw order.
    // f = front view, b = back view, each as [shape path, fibre lines path].
    const BM_ANATOMY = {
      chest: { f: ["M148 121C132 115 116 116 108 123C98 134 92 152 97 164C110 180 136 180 148 170Z", "M146 130Q122 132 100 150M146 148Q122 150 103 162"], b: null },
      shoulders: { f: ["M108 113C86 114 70 130 70 160Q71 176 80 171C88 150 96 135 114 120Z", "M104 117Q84 134 77 164"], b: ["M108 113C86 114 70 130 70 160Q71 176 80 171C88 150 96 135 114 120Z", "M104 117Q84 134 77 164"] },
      traps: { f: ["M136 92L134 105L111 112Q128 110 146 116L140 104Z", ""], b: ["M149 82L137 92C130 106 112 109 100 115C122 126 136 150 149 200Z", "M147 100L112 113M147 135L124 120"] },
      biceps: { f: ["M82 169C94 157 99 168 96 186C93 206 84 222 73 231C66 229 65 218 68 204C71 188 74 176 82 169Z", "M88 170Q80 195 72 222"], b: null },
      triceps: { f: ["M71 175C64 192 60 214 62 234C68 222 68 202 75 180Z", ""], b: ["M80 169C92 158 99 167 96 182C94 200 86 219 74 232C64 232 62 224 64 213C66 196 70 180 80 169Z", "M84 172Q82 200 70 226"] },
      forearms: { f: ["M64 235C74 225 84 233 80 249C75 272 64 298 52 321L40 316C42 290 50 260 64 235Z", "M70 238L46 314M77 245L50 316"], b: ["M64 235C74 225 84 233 80 249C75 272 64 298 52 321L40 316C42 290 50 260 64 235Z", "M70 238L46 314M77 245L50 316"] },
      abs: { f: ["M148 180Q135 178 126 184L127 202Q138 205 148 201ZM148 205Q136 204 127 208L128 227Q138 231 148 227ZM148 231Q137 230 128 233L130 252Q140 256 148 252ZM148 256L130 258Q132 292 148 310Z", ""], b: null },
      obliques: { f: ["M101 177L122 183C122 215 125 250 131 292L113 275C112 240 104 210 101 177Z", "M104 190L122 214M108 212L123 238M112 236L126 264"], b: null },
      lats: { f: null, b: ["M100 150C114 156 136 176 148 207L148 235C134 250 122 257 114 262C112 230 101 190 100 150Z", "M104 164L145 222M108 196L138 240"] },
      lowerback: { f: null, b: ["M148 239C138 248 124 258 116 272L119 293C132 290 142 298 148 307Z", "M141 254V296"] },
      glutes: { f: null, b: ["M148 309C136 293 112 293 105 310C97 330 101 355 118 363C134 369 147 360 148 346Z", "M142 308Q118 318 108 345"] },
      quads: { f: ["M112 295C100 320 96 370 104 418C106 440 114 455 123 447C130 432 135 440 141 444C147 420 148 380 147 348C134 330 120 312 112 295Z", "M113 310Q128 370 125 440M108 340Q104 390 114 440M143 385Q146 420 134 438"], b: null },
      hamstrings: { f: null, b: ["M104 364C118 376 134 374 147 362C149 392 144 422 139 454L130 438L120 456C106 440 100 404 104 364Z", "M125 374V438M112 380Q110 420 120 448"] },
      calves: { f: ["M113 464C103 486 106 518 119 556C123 525 124 490 122 468ZM134 464C145 482 144 516 134 546C130 520 130 490 134 464Z", ""], b: ["M122 462C108 468 101 490 107 515C112 532 120 534 124 521C127 535 136 533 141 514C147 490 140 468 128 462L125 478Z", "M124 478V518M123 530L128 596"] }
    };
    const LIBRARY_BM_IDS = {
      shoulders: 'delts',
      chest: 'chest',
      biceps: 'biceps',
      forearms: 'forearms',
      abs: 'abs',
      obliques: 'obliques',
      quads: 'quads',
      calves: 'calves',
      traps: 'upperBack',
      lats: 'lats',
      triceps: 'triceps',
      lowerback: 'erectors',
      glutes: 'glutes',
      hamstrings: 'hamstrings'
    };
    let bodyMapView = 'front';
    let bodyMapMuscle = 'chest';

    function bodyMapSVG(view, mapId = 'progress') {
      const isLibraryMap = mapId !== 'progress';
      const front = view === 'front';
      // Ids are prefixed per map so the three maps on the page never share gradients or filters.
      const p = `bm-${mapId}-`;
      const visible = new Set(BM_LISTS[view]);
      const zones = Object.keys(BM_ANATOMY).filter(id => visible.has(id)).map(id => {
        const shape = BM_ANATOMY[id][front ? 'f' : 'b'];
        if (!shape) return '';
        const [d, fibres] = shape;
        const muscleId = isLibraryMap ? LIBRARY_BM_IDS[id] : id;
        const muscle = isLibraryMap
          ? INTERACTIVE_MUSCLE_MAP[view].find(item => item.id === muscleId)
          : null;
        const label = muscle ? muscle.label : BM_META[id].label;
        const selected = isLibraryMap
          ? librarySelectedMuscle === muscleId
          : bodyMapMuscle === id;
        const activation = isLibraryMap
          ? `[[&quot;selectInteractiveMuscle&quot;,${inlineJsArg(muscleId)},${mapId === 'dashboard'},{&quot;$&quot;:&quot;event&quot;}]]`
          : `[[&quot;selectBodyMuscle&quot;,${inlineJsArg(id)}]]`;
        const half = `<path d="${d}" fill="url(#${p}${selected ? 'sel' : 'meat'})" stroke="${selected ? 'var(--color-primary)' : '#52647A'}" stroke-width="${selected ? 0.9 : 0.7}"/>`
          + (fibres ? `<path d="${fibres}" fill="none" stroke="${selected ? '#F4FFC2' : '#f3c2ae'}" stroke-width=".6" opacity=".45" pointer-events="none"/>` : '');
        return `<g class="bm-zone${selected ? ' is-active' : ''}" data-muscle="${esc(muscleId)}" role="button" tabindex="0" aria-label="${isLibraryMap ? 'Select ' : ''}${esc(label)}" aria-pressed="${selected}" data-click="${activation}" data-keyactivate>${half}<g transform="matrix(-1 0 0 1 300 0)">${half}</g></g>`;
      }).join('');
      const mapLabel = isLibraryMap
        ? `${front ? 'Front' : 'Back'} anatomical muscle map`
        : `${view} muscle map`;
      return `<svg viewBox="12 8 276 634" class="bm-svg${isLibraryMap ? ' bm-svg-interactive' : ''}" role="group" aria-label="${mapLabel}">
<defs>
<linearGradient id="${p}skin" x1="0" x2="1"><stop stop-color="#8d5540"/><stop offset=".3" stop-color="#d69a7a"/><stop offset=".5" stop-color="#e8b294"/><stop offset=".7" stop-color="#d69a7a"/><stop offset="1" stop-color="#8d5540"/></linearGradient>
<radialGradient id="${p}meat" cx=".42" cy=".35" r=".7"><stop stop-color="var(--map-muscle-base)"/><stop offset=".55" stop-color="var(--map-muscle-mid)"/><stop offset="1" stop-color="var(--map-muscle-deep)"/></radialGradient>
<radialGradient id="${p}sel" cx=".42" cy=".35" r=".7"><stop stop-color="var(--map-muscle-selected-soft)"/><stop offset=".55" stop-color="var(--map-muscle-selected)"/><stop offset="1" stop-color="var(--map-muscle-selected-deep)"/></radialGradient>
<filter id="${p}vol" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".6" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="45"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".7"/></filter>
</defs>
<g filter="url(#${p}vol)" fill="url(#${p}skin)">
<ellipse cx="150" cy="48" rx="25" ry="33"/>
<path id="${p}half" d="M151 76L135 74L133 98C118 108 96 108 82 120C66 132 66 160 68 180C62 205 56 220 54 240C46 262 40 292 39 316L53 321C66 292 76 266 80 246C86 224 92 210 94 196L100 176C102 205 110 235 112 262C110 285 102 300 100 325C94 370 98 420 112 455C108 480 104 500 108 525C112 560 120 580 120 600L138 600L138 590C142 560 148 530 144 500C142 480 142 465 144 450C148 420 151 390 151 350Z"/>
<use href="#${p}half" transform="matrix(-1 0 0 1 300 0)"/>
<g id="${p}ends" stroke="#8d5540" stroke-width=".7"><path d="M39 314C35 322 32 328 28 334C22 340 16 348 19 351C22 353 27 346 32 342C31 352 27 364 27 371C28 375 31 374 32 370L36 355C35 366 33 378 35 380C38 382 40 376 40 370L42 356C42 366 41 379 44 380C47 381 47 372 48 366L48 355C49 362 49 373 52 373C55 372 54 362 54 354C55 342 56 332 53 320Z"/>${front ? '<path d="M120 598C119 608 111 613 106 621C102 624 103 630 107 629C109 630 111 629 112 627C111 632 117 633 119 629C119 634 125 634 126 630C126 635 132 636 133 631C133 638 145 639 146 630C147 622 139 611 138 598Z"/>' : ''}${front ? '' : '<path d="M120 598C121 606 118 610 116 616C112 619 111 624 115 625C114 632 120 635 128 635C137 635 142 631 141 623C142 617 138 611 138 605L138 598Z"/>'}</g>
<use href="#${p}ends" transform="matrix(-1 0 0 1 300 0)"/>
</g>
<g filter="url(#${p}vol)">${zones}</g>
<g fill="none" stroke="#8d5540" stroke-width=".8" stroke-linecap="round">${front ? `<g><path id="${p}palm" d="M33 341Q42 340 45 328M34 346Q43 350 52 343M32 355L36 356M36 356L41 357M42 356L48 356"/><use href="#${p}palm" transform="matrix(-1 0 0 1 300 0)"/></g><g><g id="${p}tl"><path d="M112 627Q113 623 115 620M119 629Q120 624 121 621M126 630L127 621M133 631Q133 625 134 620M127 603L133 618M124 603L121 617M121 598Q118 602 121 606M137 599Q140 603 137 607"/><path stroke="#f6d3c4" stroke-width="2" d="M106.500 627H107.500M114.500 629.500H116M121.500 630.500H123.500M128.500 631.500H130.500M137.500 633H141"/></g><use href="#${p}tl" transform="matrix(-1 0 0 1 300 0)"/></g>` : `<g><path id="${p}hl" d="M126 578Q127 596 125 614M133 580Q132 598 134 613M117 622Q120 613 128 613Q138 613 139 622M117 627Q128 633 139 627M121 601Q118 604 121 608M137 601Q140 604 137 608"/><use href="#${p}hl" transform="matrix(-1 0 0 1 300 0)"/></g><g stroke="#f6d3c4" stroke-width="2"><path id="${p}nl" d="M20 348L22 346M28.500 369L29 366M36 377L36.500 374M43.500 377V374M51 370V367"/><use href="#${p}nl" transform="matrix(-1 0 0 1 300 0)"/></g>`}</g>
<g fill="url(#${p}skin)" stroke="#8d5540" stroke-width=".8"><path d="M126 44Q117 41 119 52Q121 63 128 61ZM174 44Q183 41 181 52Q179 63 172 61Z"/></g>
${front ? `<g stroke-linecap="round" fill="none">
<defs><radialGradient id="${p}fg" cx=".45" cy=".38" r=".62"><stop stop-color="#f0c2a4"/><stop offset=".65" stop-color="#d39777"/><stop offset="1" stop-color="#94593f"/></radialGradient><filter id="${p}soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
<path fill="url(#${p}fg)" d="M126 40C126 20 137 17 150 17S174 20 174 40C175 55 172 66 165 73Q158 81 150 81T135 73C128 66 125 55 126 40Z"/>
<g filter="url(#${p}soft)" fill="#7a4330" opacity=".38"><ellipse cx="140" cy="46" rx="8" ry="4.5"/><ellipse cx="160" cy="46" rx="8" ry="4.5"/><path d="M128 55L139 70L134 70ZM172 55L161 70L166 70ZM147 49L145 62L148 61ZM143 64Q150 68 157 64L150 67ZM142 76Q150 72 158 76L150 78Z"/></g>
<g filter="url(#${p}soft)" fill="#ffe0c8" opacity=".6"><ellipse cx="150" cy="31" rx="12" ry="5"/><ellipse cx="150.5" cy="54" rx="1.3" ry="7"/><ellipse cx="134" cy="56" rx="4" ry="2.5"/><ellipse cx="166" cy="56" rx="4" ry="2.5"/><ellipse cx="150" cy="77" rx="5" ry="2"/></g>
<path fill="#5a3a2c" opacity=".16" filter="url(#${p}soft)" d="M129 60Q139 70 150 67Q161 70 171 60Q168 77 150 81Q132 77 129 60Z"/>
<path fill="#eee2da" d="M134.5 47.5Q140 43.5 145.5 48Q140 50.8 134.5 47.5ZM154.5 48Q160 43.5 165.5 47.5Q160 50.8 154.5 48Z"/>
<g fill="#5b3a22" stroke="#2a170e" stroke-width=".6"><circle cx="140" cy="47.4" r="2.2"/><circle cx="160" cy="47.4" r="2.2"/></g>
<g fill="#120a06"><circle cx="140" cy="47.4" r="1"/><circle cx="160" cy="47.4" r="1"/></g>
<g fill="#fff"><circle cx="139.2" cy="46.6" r=".55"/><circle cx="159.2" cy="46.6" r=".55"/></g>
<path stroke="#2f1a12" stroke-width="1.2" d="M134 47.6Q140 43 146 48M154 48Q160 43 166 47.6"/>
<path stroke="#8a5140" stroke-width=".6" d="M134.5 44.5Q140 41 146 45M154 45Q160 41 165.500 44.500M136 50Q140 52 144 50M156 50Q160 52 164 50"/>
<path stroke="#3a2318" stroke-width=".8" d="M132 41L135 37M135 41L139 36.500M138 40L142 37M141 40L145 38M144 41L146 39.500M168 41L165 37M165 41L161 36.500M162 40L158 37M159 40L155 38M156 41L154 39.500M132 41Q139 37 146 40M154 40Q161 37 168 41"/>
<path stroke="#8a4d39" stroke-width=".9" d="M145.500 59Q143 63 147 63.500M154.500 59Q157 63 153 63.500M148 64Q150 65.500 152 64"/>
<path fill="#9e5149" d="M141 70.500Q146 67 148.500 68L150 69L151.500 68Q154 67 159 70.500Q150 72 141 70.500Z"/>
<path fill="#bd6f64" d="M141.500 71Q150 72.500 158.500 71Q155 75.500 150 75.500T141.500 71Z"/>
<path stroke="#5e2a26" stroke-width=".7" d="M140.500 70.500Q146 71.800 150 71.200Q154 71.800 159.500 70.500"/>
<path fill="#2b1a12" d="M126 45C119 20 133 9 153 11C171 9 182 23 174 45Q173 31 167 27Q158 31 150 27Q141 31 133 27Q128 33 126 45Z"/>
<path stroke="#6b4632" stroke-width=".7" d="M131 25Q137 14 150 15M140 27Q147 17 162 14M150 26Q160 18 170 22M163 27Q170 24 173 32"/>
</g>
` : `<path fill="#2b1a12" d="M125 48C119 18 134 12 150 12C166 12 181 18 175 48Q172 68 163 74Q150 80 137 74Q128 68 125 48Z"/>`}
      </svg>`;
    }

    /*************************************************************************
     * SHARED INTERACTIVE MUSCLE MAP
     * Anatomically layered SVG regions use the library's existing muscle keys.
     *************************************************************************/
    let interactiveMapView = 'front';
    const INTERACTIVE_MUSCLE_MAP = {
      front: [
        { id: 'delts', label: 'Front Deltoids' },
        { id: 'upperBack', label: 'Traps' },
        { id: 'chest', label: 'Chest' },
        { id: 'biceps', label: 'Biceps' },
        { id: 'triceps', label: 'Triceps' },
        { id: 'forearms', label: 'Forearms' },
        { id: 'abs', label: 'Abs' },
        { id: 'obliques', label: 'Obliques' },
        { id: 'quads', label: 'Quadriceps' },
        { id: 'calves', label: 'Calves' }
      ],
      back: [
        { id: 'upperBack', label: 'Traps' },
        { id: 'delts', label: 'Rear Deltoids' },
        { id: 'triceps', label: 'Triceps' },
        { id: 'forearms', label: 'Forearms' },
        { id: 'lats', label: 'Lats' },
        { id: 'erectors', label: 'Lower Back' },
        { id: 'glutes', label: 'Glutes' },
        { id: 'hamstrings', label: 'Hamstrings' },
        { id: 'calves', label: 'Calves' }
      ]
    };

    function renderInteractiveBodyMap() {
      const mounts = [
        { el: document.getElementById('dashboard-body-map'), compact: true },
        { el: document.getElementById('library-body-map'), compact: false }
      ];
      mounts.forEach(({ el, compact }) => {
        if (!el) return;
        const muscles = INTERACTIVE_MUSCLE_MAP[interactiveMapView];
        const selected = muscles.find(muscle => muscle.id === librarySelectedMuscle);
        const selectedLabel = selected ? selected.label : (librarySelectedMuscle !== 'All' ? MUSCLE_LABELS[librarySelectedMuscle] : 'Choose a muscle');
        const matches = librarySelectedMuscle === 'All' ? 0 : EXERCISE_DB.filter(ex => {
          const targets = getExerciseMuscles(ex);
          return targets.primary.has(librarySelectedMuscle) || targets.secondary.has(librarySelectedMuscle);
        }).length;
        const rows = compact ? '' : muscles.map(muscle => `
          <button type="button" class="im-muscle-option${librarySelectedMuscle === muscle.id ? ' is-selected' : ''}" aria-pressed="${librarySelectedMuscle === muscle.id}" data-click="[[&quot;selectInteractiveMuscle&quot;,${inlineJsArg(muscle.id)},${compact ? true : false},{&quot;$&quot;:&quot;event&quot;}]]">
            <span>${esc(muscle.label)}</span><span class="im-option-mark" aria-hidden="true"></span>
          </button>
        `).join('');

        el.innerHTML = `
          <div class="im-map-card${compact ? ' im-map-compact' : ' im-map-full'}" ${compact ? 'role="link" tabindex="0" aria-label="Explore the interactive muscle map in Exercise Library" data-click="[[&quot;openExerciseLibraryFromMap&quot;,{&quot;$&quot;:&quot;event&quot;}]]" data-keyactivate' : ''}>
            <div class="im-map-header">
              <div>
                <h2>Muscle Map</h2>
                <p>Tap a muscle to find exercises for it.</p>
              </div>
              <div class="im-view-toggle" role="group" aria-label="Anatomy view">
                <button type="button" class="${interactiveMapView === 'front' ? 'is-on' : ''}" aria-pressed="${interactiveMapView === 'front'}" data-click="[[&quot;setInteractiveMapView&quot;,&quot;front&quot;,{&quot;$&quot;:&quot;event&quot;}]]">Front</button>
                <button type="button" class="${interactiveMapView === 'back' ? 'is-on' : ''}" aria-pressed="${interactiveMapView === 'back'}" data-click="[[&quot;setInteractiveMapView&quot;,&quot;back&quot;,{&quot;$&quot;:&quot;event&quot;}]]">Back</button>
              </div>
            </div>
            <div class="im-map-layout">
              <div class="im-figure-stage">${bodyMapSVG(interactiveMapView, compact ? 'dashboard' : 'library')}</div>
              <div class="im-map-details">
                <div class="im-selected-muscle">
                  <span class="im-overline">${librarySelectedMuscle === 'All' ? 'SELECT A MUSCLE' : 'SELECTED MUSCLE'}</span>
                  <strong>${esc(selectedLabel)}</strong>
                  ${librarySelectedMuscle !== 'All' ? `<span class="im-match-count">${matches} matching exercise${matches === 1 ? '' : 's'} in your library</span>` : '<span class="im-match-count">Choose a region on the figure or list.</span>'}
                </div>
                <div class="im-muscle-options" aria-label="Muscle groups for the ${interactiveMapView} view">${rows}</div>
                ${compact ? '<p class="im-map-tip">Tap a muscle on the figure to see matching exercises.</p>' : ''}
                <div class="im-map-actions">
                  ${librarySelectedMuscle !== 'All' && !compact ? '<button type="button" class="im-clear-filter" data-click="[[&quot;clearLibraryMuscleFilter&quot;,{&quot;$&quot;:&quot;event&quot;}]]">Clear Filter</button>' : ''}
                  ${compact ? '<button type="button" class="btn-primary im-explore-button" data-click="[[&quot;openExerciseLibraryFromMap&quot;,{&quot;$&quot;:&quot;event&quot;}]]">Explore Muscle Map <span aria-hidden="true">→</span></button>' : ''}
                </div>
              </div>
            </div>
          </div>`;
      });
    }

    function setInteractiveMapView(view, event) {
      if (event) event.stopPropagation();
      if (!INTERACTIVE_MUSCLE_MAP[view]) return;
      interactiveMapView = view;
      renderInteractiveBodyMap();
    }

    function selectInteractiveMuscle(id, compact, event) {
      if (event) event.stopPropagation();
      if (!MUSCLE_LABELS[id]) return;
      librarySelectedMuscle = id;
      librarySelectedCategory = 'All';
      if (compact) {
        switchTab('library');
        return;
      }
      renderInteractiveBodyMap();
      if (activeTab === 'library') renderExerciseLibrary();
    }

    function openExerciseLibraryFromMap(event) {
      if (event) event.stopPropagation();
      switchTab('library');
    }

    function clearLibraryMuscleFilter(event) {
      if (event) event.stopPropagation();
      librarySelectedMuscle = 'All';
      renderInteractiveBodyMap();
      if (activeTab === 'library') renderExerciseLibrary();
    }

    function bodyMapStats(key) {
      if (!key) return null;
      const pts = db.measurements.filter(m => m[key] !== null && m[key] !== undefined);
      if (!pts.length) return null;
      const first = Number(formatLength(pts[0][key]));
      const last = Number(formatLength(pts[pts.length - 1][key]));
      return { first, last, diff: +(last - first).toFixed(1), count: pts.length };
    }

    function selectBodyMuscle(id) { bodyMapMuscle = id; renderBodyMap(); }
    function setBodyMapView(view) {
      bodyMapView = view;
      if (!BM_LISTS[view].includes(bodyMapMuscle)) bodyMapMuscle = BM_LISTS[view][0];
      renderBodyMap();
    }

    function renderBodyMap() {
      const el = document.getElementById('body-map-card');
      if (!el) return;
      const unit = lengthUnitLabel();
      const meta = BM_META[bodyMapMuscle];
      const st = bodyMapStats(meta.key);

      const rows = BM_LISTS[bodyMapView].map(id => {
        const s = bodyMapStats(BM_META[id].key);
        const arrow = !s || s.diff === 0 ? 'minus' : s.diff > 0 ? 'trending-up' : 'trending-down';
        const tone = !s || s.diff === 0 ? 'flat' : s.diff > 0 ? 'up' : 'down';
        return `<button type="button" class="bm-row${id === bodyMapMuscle ? ' is-active' : ''}" data-click="[[&quot;selectBodyMuscle&quot;,${inlineJsArg(id)}]]">
          <span>${esc(BM_META[id].label)}</span><i data-lucide="${arrow}" class="bm-arrow ${tone}"></i></button>`;
      }).join('');

      let panel;
      if (!meta.key) {
        panel = `<p class="bm-name">${esc(meta.label)}</p><p class="bm-note">The app has no tape measurement for this muscle. Train it from the Exercise Library.</p>`;
      } else if (!st) {
        panel = `<p class="bm-name">${esc(meta.label)}</p><p class="bm-note">No ${esc(meta.m.toLowerCase())} measurement yet.</p>
          <button type="button" class="btn-primary px-4 py-2 text-xs mt-3" data-click="[[&quot;scrollToMeasurements&quot;]]">Add measurement</button>`;
      } else {
        const sign = st.diff > 0 ? '+' : '';
        panel = `<div class="bm-panel-top"><p class="bm-name">${esc(meta.label)}</p><span class="trend-badge ${st.diff < 0 ? 'is-down' : ''}">${sign}${esc(st.diff)} ${esc(unit)}</span></div>
          <p class="bm-value">${esc(st.last)} <small>${esc(unit)}</small></p>
          <p class="bm-note">${esc(meta.m)} measurement. ${st.count > 1 ? `First entry was ${esc(st.first)} ${esc(unit)}.` : 'Add another entry to see the change.'}</p>`;
      }

      el.innerHTML = `
        <div class="bm-head-row">
          <h2>Body map</h2>
          <div class="bm-toggle" role="tablist">
            <button type="button" class="${bodyMapView === 'front' ? 'is-on' : ''}" data-click="[[&quot;setBodyMapView&quot;,&quot;front&quot;]]">Front</button>
            <button type="button" class="${bodyMapView === 'back' ? 'is-on' : ''}" data-click="[[&quot;setBodyMapView&quot;,&quot;back&quot;]]">Back</button>
          </div>
        </div>
        <div class="bm-grid">
          <div class="bm-figure">${bodyMapSVG(bodyMapView, 'progress')}</div>
          <div class="bm-side"><div class="bm-list">${rows}</div><div class="bm-panel">${panel}</div></div>
        </div>`;
      lucide.createIcons();
    }

    function renderBodyProgressTab() {
      const dateInput = document.getElementById('meas-date');
      if (dateInput && !dateInput.value) dateInput.value = todayISO();

      // Range Pills
      const ranges = ['7D', '30D', '3M', '6M', '1Y', 'ALL'];
      document.getElementById('trend-range-pills').innerHTML = ranges.map(r => `
        <button data-click="[[&quot;setTrendRange&quot;,${inlineJsArg(r)}]]" class="px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
          progressTrendRange === r ? 'bg-ice-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-800 text-slate-400'
        }">${esc(r)}</button>
      `).join('');

      renderBodyMap();
      renderProgressChart();
      renderMeasurementHistory();
      renderProgressPhotos();
      lucide.createIcons();
    }

    function saveMeasurementEntry(e) {
      e.preventDefault();
      const editId = document.getElementById('meas-edit-id').value;
      const previousWeightKg = db.profile.currentWeightKg;
      const date = document.getElementById('meas-date').value;
      const entry = {
        id: editId || 'meas_' + Date.now(),
        date,
        weightKg: toStoredKg(document.getElementById('meas-weight').value),
        bodyFat: parseFloat(document.getElementById('meas-bodyfat').value) || null,
        chestCm: toStoredCm(document.getElementById('meas-chest').value),
        armsCm: toStoredCm(document.getElementById('meas-arms').value),
        forearmsCm: toStoredCm(document.getElementById('meas-forearms').value),
        neckCm: toStoredCm(document.getElementById('meas-neck').value),
        waistCm: toStoredCm(document.getElementById('meas-waist').value),
        hipsCm: toStoredCm(document.getElementById('meas-hips').value),
        upperBackCm: toStoredCm(document.getElementById('meas-upperback').value),
        thighsCm: toStoredCm(document.getElementById('meas-thighs').value),
        shouldersCm: toStoredCm(document.getElementById('meas-shoulders').value),
        calvesCm: toStoredCm(document.getElementById('meas-calves').value)
      };

      const hasAnyValue = [entry.weightKg, entry.bodyFat, entry.chestCm, entry.armsCm, entry.forearmsCm, entry.neckCm, entry.waistCm, entry.hipsCm, entry.upperBackCm, entry.thighsCm, entry.shouldersCm, entry.calvesCm].some(v => v !== null);
      if (!hasAnyValue) {
        showToast('Enter at least one body measurement value.', 'error');
        return;
      }

      if (editId) {
        const idx = db.measurements.findIndex(m => m.id === editId);
        if (idx >= 0) db.measurements[idx] = entry;
      } else {
        db.measurements.push(entry);
      }

      let weightTargetReached = false;
      if (entry.weightKg) {
        weightTargetReached = !editId
          && !isAtWeightGoal(previousWeightKg)
          && isAtWeightGoal(entry.weightKg);
        db.profile.currentWeightKg = entry.weightKg;
      }
      db.measurements.sort((a, b) => a.date.localeCompare(b.date));
      const progressionChanges = saveDB();
      resetMeasurementForm();
      renderBodyProgressTab();
      showToast(weightTargetReached ? toneMessage('goalReached') : 'Progress logged. Nice work! 📈', 'success');
      if (!editId) showProgressionFeedback(progressionChanges);
    }

    function isAtWeightGoal(weightKg) {
      const weight = Number(weightKg);
      const target = Number(db.profile.targetWeightKg);
      if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(target) || target <= 0) return false;
      // A target filled in automatically at sign-up (because the user skipped it) is not a goal.
      try { if (JSON.parse(localStorage.getItem('weGogym_athlete'))?.autoTarget === target) return false; } catch (_) { /* no card data */ }
      if (db.profile.goal === 'Fat Loss') return weight <= target;
      if (db.profile.goal === 'Muscle Growth') return weight >= target;
      return false;
    }

    function editMeasurementEntry(id) {
      const m = db.measurements.find(x => x.id === id);
      if (!m) return;
      document.getElementById('meas-edit-id').value = m.id;
      document.getElementById('meas-form-title').textContent = 'Edit Measurement';
      document.getElementById('meas-cancel-edit').classList.remove('hidden');
      document.getElementById('meas-date').value = m.date;
      document.getElementById('meas-weight').value = m.weightKg !== null ? formatWeight(m.weightKg) : '';
      document.getElementById('meas-bodyfat').value = m.bodyFat ?? '';
      document.getElementById('meas-chest').value = m.chestCm !== null ? formatLength(m.chestCm) : '';
      document.getElementById('meas-arms').value = m.armsCm !== null ? formatLength(m.armsCm) : '';
      document.getElementById('meas-forearms').value = m.forearmsCm != null ? formatLength(m.forearmsCm) : '';
      document.getElementById('meas-neck').value = m.neckCm != null ? formatLength(m.neckCm) : '';
      document.getElementById('meas-waist').value = m.waistCm !== null ? formatLength(m.waistCm) : '';
      document.getElementById('meas-hips').value = m.hipsCm != null ? formatLength(m.hipsCm) : '';
      document.getElementById('meas-upperback').value = m.upperBackCm != null ? formatLength(m.upperBackCm) : '';
      document.getElementById('meas-thighs').value = m.thighsCm !== null ? formatLength(m.thighsCm) : '';
      document.getElementById('meas-shoulders').value = m.shouldersCm !== null ? formatLength(m.shouldersCm) : '';
      document.getElementById('meas-calves').value = m.calvesCm !== null ? formatLength(m.calvesCm) : '';
    }

    function resetMeasurementForm() {
      document.getElementById('measurement-form').reset();
      document.getElementById('meas-edit-id').value = '';
      document.getElementById('meas-date').value = todayISO();
      document.getElementById('meas-form-title').textContent = copyText('progress.measurements');
      document.getElementById('meas-cancel-edit').classList.add('hidden');
    }

    function deleteMeasurementEntry(id) {
      db.measurements = db.measurements.filter(m => m.id !== id);
      saveDB();
      renderBodyProgressTab();
      showToast('Measurement deleted.', 'info');
    }

    function renderProgressChart() {
      const metric = document.getElementById('trend-metric-select')?.value || 'weight';
      const fieldMap = {
        weight: { key: 'weightKg', conv: formatWeight, unit: weightUnitLabel() },
        bodyFat: { key: 'bodyFat', conv: v => v, unit: '%' },
        chest: { key: 'chestCm', conv: formatLength, unit: lengthUnitLabel() },
        arms: { key: 'armsCm', conv: formatLength, unit: lengthUnitLabel() },
        forearms: { key: 'forearmsCm', conv: formatLength, unit: lengthUnitLabel() },
        neck: { key: 'neckCm', conv: formatLength, unit: lengthUnitLabel() },
        waist: { key: 'waistCm', conv: formatLength, unit: lengthUnitLabel() },
        hips: { key: 'hipsCm', conv: formatLength, unit: lengthUnitLabel() },
        upperBack: { key: 'upperBackCm', conv: formatLength, unit: lengthUnitLabel() },
        thighs: { key: 'thighsCm', conv: formatLength, unit: lengthUnitLabel() },
        shoulders: { key: 'shouldersCm', conv: formatLength, unit: lengthUnitLabel() },
        calves: { key: 'calvesCm', conv: formatLength, unit: lengthUnitLabel() }
      };
      const cfg = fieldMap[metric];

      const rangeDays = { '7D': 7, '30D': 30, '3M': 90, '6M': 180, '1Y': 365, 'ALL': 99999 }[progressTrendRange];
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - rangeDays);

      const points = db.measurements
        .filter(m => m[cfg.key] !== null && m[cfg.key] !== undefined && new Date(m.date + 'T12:00:00') >= cutoff)
        .map(m => ({ date: m.date, val: Number(cfg.conv(m[cfg.key])) }));

      // Changes Since First Entry
      const changesEl = document.getElementById('changes-since-first');
      if (points.length === 0) {
        changesEl.innerHTML = `<div class="col-span-full text-xs text-gray-400">Log a measurement to see changes over time.</div>`;
      } else {
        const first = points[0].val;
        const latest = points[points.length - 1].val;
        const diff = +(latest - first).toFixed(1);
        const pct = first !== 0 ? +((diff / first) * 100).toFixed(1) : 0;
        const sign = diff > 0 ? '+' : '';
        changesEl.innerHTML = `
          <div class="elevated-box p-2.5">
            <p class="text-[10px] text-gray-400">Initial</p>
            <p class="text-sm font-extrabold">${esc(first)} ${esc(cfg.unit)}</p>
          </div>
          <div class="elevated-box p-2.5">
            <p class="text-[10px] text-gray-400">Latest</p>
            <p class="text-sm font-extrabold text-volt-500 dark:text-volt-400">${esc(latest)} ${esc(cfg.unit)}</p>
          </div>
          <div class="elevated-box p-2.5">
            <p class="text-[10px] text-gray-400">Total Change</p>
            <p class="text-sm font-extrabold ${diff >= 0 ? 'text-emerald-400' : 'text-volt-400'}">${esc(sign)}${esc(diff)} ${esc(cfg.unit)}</p>
          </div>
          <div class="elevated-box p-2.5">
            <p class="text-[10px] text-gray-400">% Change</p>
            <p class="text-sm font-extrabold">${esc(sign)}${esc(pct)}%</p>
          </div>
        `;
      }

      const deltaEl = document.getElementById('trend-delta');
      if (deltaEl) {
        if (points.length < 2) {
          deltaEl.innerHTML = '';
        } else {
          const past = points[0].val, current = points[points.length - 1].val;
          const diff = +(current - past).toFixed(1);
          deltaEl.innerHTML = `
            <span class="trend-pair"><span>Past: <b>${esc(past)} ${esc(cfg.unit)}</b></span><span class="trend-arrow"><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></span><span>Current: <b>${esc(current)} ${esc(cfg.unit)}</b></span></span>
            <span class="trend-badge ${diff < 0 ? 'is-down' : ''}">${diff > 0 ? '+' : ''}${esc(diff)} ${esc(cfg.unit)}</span>`;
          lucide.createIcons();
        }
      }

      const ctx = document.getElementById('bodyProgressChart');
      if (!ctx) return;
      if (bodyProgressChartInstance) bodyProgressChartInstance.destroy();
      
      bodyProgressChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: points.map(p => p.date),
          datasets: [{
            label: `${metric.toUpperCase()} (${cfg.unit})`,
            data: points.map(p => p.val),
            borderColor: chartAccentColor(),
            borderWidth: 2.5,
            backgroundColor: (c) => {
              const { ctx: g, chartArea } = c.chart;
              if (!chartArea) return chartAccentRgba(0.12);
              const grad = g.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              grad.addColorStop(0, chartAccentRgba(0.24));
              grad.addColorStop(1, chartAccentRgba(0));
              return grad;
            },
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: chartAccentColor()
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              grid: { color: () => chartGridColor() },
              ticks: { color: () => chartTextColor(), font: { size: 11 } }
            },
            x: {
              grid: { display: false },
              ticks: { color: () => chartTextColor(), font: { size: 11 } }
            }
          }
        }
      });
    }

    function renderMeasurementHistory() {
      const container = document.getElementById('measurement-history-container');
      if (db.measurements.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 py-4">${esc(toneMessage('noProgress'))} Log your first measurement to get started.</p>`;
        return;
      }
      const rows = [...db.measurements].reverse();
      container.innerHTML = `
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-slate-200 dark:border-ice-400/15 text-slate-400">
              <th class="py-2.5 pr-3">Date</th>
              <th class="py-2.5 px-2">Weight</th>
              <th class="py-2.5 px-2">BF%</th>
              <th class="py-2.5 px-2">Chest</th>
              <th class="py-2.5 px-2">Arms</th>
              <th class="py-2.5 px-2">Forearms</th>
              <th class="py-2.5 px-2">Neck / Traps</th>
              <th class="py-2.5 px-2">Waist</th>
              <th class="py-2.5 px-2">Hips / Glutes</th>
              <th class="py-2.5 px-2">Upper Back / Lats</th>
              <th class="py-2.5 px-2">Thighs</th>
              <th class="py-2.5 px-2">Shoulders</th>
              <th class="py-2.5 px-2">Calves</th>
              <th class="py-2.5 pl-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-ice-400/10">
            ${rows.map(m => `
              <tr>
                <td class="py-2.5 pr-3 font-bold whitespace-nowrap">${esc(m.date)}</td>
                <td class="py-2.5 px-2 font-semibold text-ice-400">${formatWeight(m.weightKg)}</td>
                <td class="py-2.5 px-2">${m.bodyFat ?? '—'}</td>
                <td class="py-2.5 px-2">${formatLength(m.chestCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.armsCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.forearmsCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.neckCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.waistCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.hipsCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.upperBackCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.thighsCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.shouldersCm)}</td>
                <td class="py-2.5 px-2">${formatLength(m.calvesCm)}</td>
                <td class="py-2.5 pl-2 text-right whitespace-nowrap">
                  <button data-click="[[&quot;editMeasurementEntry&quot;,${inlineJsArg(m.id)}]]" class="text-ice-400 hover:underline mr-2">Edit</button>
                  <button data-click="[[&quot;deleteMeasurementEntry&quot;,${inlineJsArg(m.id)}]]" class="text-rose-400 hover:underline">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    async function handleDirectPhotoUpload(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        const photo = { id: 'photo_' + Date.now(), date: todayISO(), dataUrl, note: 'Progress check-in', workoutId: null };
        await PhotoVault.put(photo);
        db.photos.push(photo);
        saveDB();
        renderProgressPhotos();
        showToast('Private progress photo added!', 'success');
      } catch (e) {
        showToast('Failed to load photo.', 'error');
      }
    }

    function renderProgressPhotos() {
      const baSection = document.getElementById('before-after-section');
      const grid = document.getElementById('progress-photos-grid');
      if (arePhotosLocked()) {
        if (baSection) baSection.classList.add('hidden');
        if (grid) {
          grid.innerHTML = `<div class="col-span-full text-center py-8 px-4 space-y-2.5 text-xs text-slate-400 border border-dashed border-slate-300 dark:border-ice-400/20 rounded-2xl">
            <p class="font-bold text-gray-800 dark:text-gray-100">Progress photos are locked by your Vault passphrase</p>
            <p>Unlock your Vault to view, upload, or compare private progress photos.</p>
            <button type="button" data-click="[[&quot;vaultPromptUnlock&quot;]]" class="btn-primary px-4 py-2 text-xs font-extrabold">Unlock Vault</button>
          </div>`;
        }
        return;
      }
      const filterMonth = document.getElementById('photo-filter-month')?.value || '';
      const sorted = [...db.photos].sort((a, b) => a.date.localeCompare(b.date));
      const filtered = filterMonth ? sorted.filter(p => p.date.startsWith(filterMonth)) : sorted;

      // Before/After Comparison Section
      if (sorted.length >= 2) {
        baSection.classList.remove('hidden');
        const beforeSel = document.getElementById('ba-before-select');
        const afterSel = document.getElementById('ba-after-select');
        const prevB = beforeSel.value;
        const prevA = afterSel.value;

        const opts = sorted.map((p, idx) => `<option value="${esc(p.id)}">#${idx + 1} • ${esc(p.date)}</option>`).join('');
        beforeSel.innerHTML = opts;
        afterSel.innerHTML = opts;

        beforeSel.value = sorted.some(p => p.id === prevB) ? prevB : sorted[0].id;
        afterSel.value = sorted.some(p => p.id === prevA) ? prevA : sorted[sorted.length - 1].id;
        updateBeforeAfterViewer();
      } else {
        baSection.classList.add('hidden');
      }

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-8 text-xs text-slate-400 border border-dashed border-slate-300 dark:border-ice-400/20 rounded-2xl">No progress photos yet. Add one after your next workout or upload one above.</div>`;
        return;
      }

      grid.innerHTML = filtered.map(p => `
        <div class="group relative rounded-2xl overflow-hidden aspect-[3/4] bg-navy-950 border border-ice-400/20">
          <img src="${esc(validImageDataUrl(p.dataUrl) ? p.dataUrl : '')}" data-click="[[&quot;openFullPhotoModal&quot;,${inlineJsArg(p.id)}]]" alt="Progress ${esc(p.date)}" class="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition duration-300" />
          <div class="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-navy-950/90 via-navy-950/50 to-transparent text-white">
            <p class="text-[11px] font-bold">${esc(p.date)}</p>
            ${p.note ? `<p class="text-[10px] text-slate-300 truncate">${esc(p.note)}</p>` : ''}
          </div>
          <button data-click="[[&quot;deleteProgressPhoto&quot;,${inlineJsArg(p.id)}]]" class="absolute top-2 right-2 w-7 h-7 rounded-full bg-navy-950/75 text-rose-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition" title="Delete Photo">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `).join('');

      lucide.createIcons();
    }

    function updateBeforeAfterViewer() {
      const bId = document.getElementById('ba-before-select').value;
      const aId = document.getElementById('ba-after-select').value;
      const bPhoto = db.photos.find(p => p.id === bId);
      const aPhoto = db.photos.find(p => p.id === aId);
      if (!bPhoto || !aPhoto) return;

      document.getElementById('ba-before-img').src = bPhoto.dataUrl;
      document.getElementById('ba-after-img').src = aPhoto.dataUrl;
      document.getElementById('ba-before-label').textContent = `Before (${bPhoto.date})`;
      document.getElementById('ba-after-label').textContent = `After (${aPhoto.date})`;

      const box = document.getElementById('ba-slider-box');
      if (box) {
        document.getElementById('ba-after-img').style.width = box.offsetWidth + 'px';
      }
    }

    function slideBeforeAfter(val) {
      document.getElementById('ba-after-wrapper').style.width = `${val}%`;
      document.getElementById('ba-divider').style.left = `${val}%`;
    }

    function openFullPhotoModal(photoId) {
      if (arePhotosLocked()) {
        showToast('Unlock your Vault to view full progress photos.', 'info');
        if (window.VaultCrypto?.showUnlockOverlay) window.VaultCrypto.showUnlockOverlay();
        return;
      }
      const p = db.photos.find(x => x.id === photoId);
      if (!p) return;
      if (!validImageDataUrl(p.dataUrl)) {
        showToast('This progress photo is invalid or unavailable.', 'error');
        return;
      }
      openModal(`
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-extrabold">${esc(p.date)}</h3>
              <p class="text-xs text-slate-400">${esc(p.note || 'Private Progress Entry')}</p>
            </div>
            <button data-click="[[&quot;closeModal&quot;]]" aria-label="Close" class="p-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-700 dark:text-gray-200 hover:text-volt-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <img src="${esc(p.dataUrl)}" class="w-full max-h-[70vh] object-contain rounded-2xl bg-navy-950" />
        </div>
      `);
    }

    async function deleteProgressPhoto(id) {
      try {
        await PhotoVault.remove(id);
      } catch (err) {
        console.error(err);
        showToast('Could not delete that photo. Please try again.', 'error');
        return;
      }
      db.photos = db.photos.filter(p => p.id !== id);
      saveDB();
      renderProgressPhotos();
      showToast('Photo removed.', 'info');
    }

    /*************************************************************************
     * 13. TAB 7: MONTHLY REPORT & AUTOMATIC MONTHLY PROGRESS VIDEO ENGINE
     *************************************************************************/
    let videoGenerationState = {
      consentGranted: false,
      musicEnabled: true,
      selectedPhotoIds: [],
      generatedUrl: null,
      generatedMonth: null,
      generatedExt: 'webm',
      rendering: false
    };

    function renderMonthlyReport() {
      const picker = document.getElementById('report-month-picker');
      if (!picker.value) picker.value = todayISO().slice(0, 7);
      const ym = picker.value; // YYYY-MM
      const [yearStr, monthStr] = ym.split('-');
      const year = parseInt(yearStr);
      const monthIdx = parseInt(monthStr) - 1;
      const monthName = new Date(year, monthIdx, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      // Check if today is last calendar day of the month
      const now = new Date();
      const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const isLastCalendarDay = now.getDate() === lastDayOfMonth;
      document.getElementById('eom-badge').textContent = isLastCalendarDay
        ? 'Last day of the month: your recap is ready to generate'
        : `End-of-Month Recap (${monthName})`;

      // Header Metadata
      document.getElementById('rep-subtitle-month').textContent = `Reporting Period: ${monthName}`;
      document.getElementById('rep-user-line').textContent = `${db.profile.name} • Goal: ${db.profile.goal} (${db.profile.level})`;
      document.getElementById('rep-generated-date').textContent = `Generated: ${new Date().toLocaleDateString()}`;

      // Current Month Workouts vs Previous Month
      const prevMonthDate = new Date(year, monthIdx - 1, 1);
      const prevYm = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

      const curWorkouts = db.workouts.filter(w => w.date.startsWith(ym) && w.status === 'completed');
      const prevWorkouts = db.workouts.filter(w => w.date.startsWith(prevYm) && w.status === 'completed');

      const curVol = curWorkouts.reduce((s, w) => s + (Number(w.totalVolumeKg) || 0), 0);
      const prevVol = prevWorkouts.reduce((s, w) => s + (Number(w.totalVolumeKg) || 0), 0);
      const avgDur = curWorkouts.length > 0 ? Math.round(curWorkouts.reduce((s, w) => s + (w.durationMin || 0), 0) / curWorkouts.length) : 0;
      const activeDays = new Set(curWorkouts.map(w => w.date)).size;

      // Consistency calculation for selected month
      const daysInSelMonth = new Date(year, monthIdx + 1, 0).getDate();
      let plannedInMonth = 0;
      const nowDate = new Date();
      const isCurrentMonth = nowDate.getFullYear() === year && nowDate.getMonth() === monthIdx;
      const elapsedDays = isCurrentMonth ? nowDate.getDate() : daysInSelMonth;
      if (db.activePlan) {
        for (let d = 1; d <= elapsedDays; d++) {
          const wd = getWeekdayShort(new Date(year, monthIdx, d));
          if (db.activePlan.days[wd] && !db.activePlan.days[wd].isRest) plannedInMonth++;
        }
      }
      const consistencyPct = plannedInMonth > 0 ? Math.min(100, Math.round((activeDays / plannedInMonth) * 100)) : (activeDays > 0 ? 100 : 0);

      const deltaWorkouts = curWorkouts.length - prevWorkouts.length;
      const deltaVolKg = curVol - prevVol;

      document.getElementById('rep-overview-grid').innerHTML = `
        <div class="elevated-box report-kpi report-kpi-workouts p-3.5">
          <p class="report-kpi-label text-[11px] text-slate-400">${esc(copyText('report.workouts'))}</p>
          <p class="report-kpi-value text-xl font-extrabold mt-0.5">${esc(curWorkouts.length)}</p>
          <p class="report-kpi-delta text-[10px] ${deltaWorkouts >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${deltaWorkouts >= 0 ? '+' : ''}${esc(deltaWorkouts)} vs prev month</p>
        </div>
        <div class="elevated-box report-kpi report-kpi-volume p-3.5">
          <p class="report-kpi-label text-[11px] text-slate-400">${esc(copyText('report.monthGains'))} · Volume</p>
          <p class="report-kpi-value text-xl font-extrabold text-ice-400 mt-0.5">${formatWeight(curVol, true)}</p>
          <p class="report-kpi-delta text-[10px] ${deltaVolKg >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${deltaVolKg >= 0 ? '+' : ''}${formatWeight(deltaVolKg, true)} vs prev</p>
        </div>
        <div class="elevated-box report-kpi report-kpi-consistency p-3.5">
          <p class="report-kpi-label text-[11px] text-slate-400">${esc(activeDays > 0 ? copyText('report.consistency') : 'Consistency')}</p>
          <p class="report-kpi-value text-xl font-extrabold text-cyan-400 mt-0.5">${esc(consistencyPct)}%</p>
          <p class="report-kpi-delta text-[10px] text-slate-400">${esc(activeDays)} active days</p>
        </div>
        <div class="elevated-box report-kpi report-kpi-duration p-3.5">
          <p class="report-kpi-label text-[11px] text-slate-400">Avg Duration</p>
          <p class="report-kpi-value text-xl font-extrabold mt-0.5">${esc(avgDur)} min</p>
          <p class="report-kpi-delta text-[10px] text-slate-400">Per session</p>
        </div>
        <div class="elevated-box report-kpi report-kpi-days p-3.5 col-span-2 sm:col-span-1">
          <p class="report-kpi-label text-[11px] text-slate-400">Active Days</p>
          <p class="report-kpi-value text-xl font-extrabold mt-0.5">${esc(activeDays)}</p>
          <p class="report-kpi-delta text-[10px] text-slate-400">Out of ${esc(daysInSelMonth)} days</p>
        </div>
      `;

      // Body Measurements Start vs End of Month
      const monthMeas = db.measurements.filter(m => m.date.startsWith(ym)).sort((a, b) => a.date.localeCompare(b.date));
      const measEl = document.getElementById('rep-measurements-table');
      if (monthMeas.length === 0) {
        measEl.innerHTML = `<p class="text-xs text-slate-400">No body measurements recorded during ${esc(monthName)}.</p>`;
      } else {
        const startM = monthMeas[0];
        const endM = monthMeas[monthMeas.length - 1];
        const rows = [
          { label: 'Weight', s: startM.weightKg, e: endM.weightKg, fmt: formatWeight, unit: weightUnitLabel() },
          { label: 'Body Fat %', s: startM.bodyFat, e: endM.bodyFat, fmt: v => v ?? '—', unit: '%' },
          { label: 'Chest', s: startM.chestCm, e: endM.chestCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Arms', s: startM.armsCm, e: endM.armsCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Forearms', s: startM.forearmsCm, e: endM.forearmsCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Neck (traps proxy)', s: startM.neckCm, e: endM.neckCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Waist', s: startM.waistCm, e: endM.waistCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Hips / Glutes', s: startM.hipsCm, e: endM.hipsCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Upper Back (lats proxy)', s: startM.upperBackCm, e: endM.upperBackCm, fmt: formatLength, unit: lengthUnitLabel() },
          { label: 'Thighs', s: startM.thighsCm, e: endM.thighsCm, fmt: formatLength, unit: lengthUnitLabel() }
        ];
        measEl.innerHTML = `
          <table class="report-measurement-table w-full text-left text-xs">
            <thead>
              <tr class="border-b border-slate-200 dark:border-ice-400/15 text-slate-400">
                <th class="py-2">Metric</th>
                <th class="py-2">Start (${esc(startM.date)})</th>
                <th class="py-2">End (${esc(endM.date)})</th>
                <th class="py-2">Change</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-ice-400/10">
              ${rows.map(r => {
                const diff = (r.s != null && r.e != null) ? +(Number(r.fmt(r.e)) - Number(r.fmt(r.s))).toFixed(1) : null;
                return `
                  <tr>
                    <td class="py-2 font-bold">${esc(r.label)}</td>
                    <td class="py-2">${r.s != null ? `${r.fmt(r.s)} ${esc(r.unit)}` : '—'}</td>
                    <td class="py-2">${r.e != null ? `${r.fmt(r.e)} ${esc(r.unit)}` : '—'}</td>
                    <td class="py-2 font-bold ${diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-cyan-400' : ''}">${diff !== null ? `${diff > 0 ? '+' : ''}${esc(diff)} ${esc(r.unit)}` : '—'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        `;
      }

      // Top Lifts & PRs in Month
      const maxLiftMap = {};
      curWorkouts.forEach(w => {
        w.exercises.forEach(ex => {
          ex.sets.forEach(st => {
            const wKg = Number(st.weightKg) || 0;
            if (wKg > (maxLiftMap[ex.name] || 0)) maxLiftMap[ex.name] = wKg;
          });
        });
      });
      const prEntries = Object.entries(maxLiftMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
      document.getElementById('rep-prs-grid').innerHTML = prEntries.length === 0
        ? `<p class="text-xs text-slate-400 col-span-full">No weighted lifts logged in ${esc(monthName)}.</p>`
        : prEntries.map(([name, wKg]) => `
          <div class="elevated-box report-pr-card p-3 flex items-center justify-between text-xs">
            <span class="font-bold truncate pr-2">${esc(name)}</span>
            <span class="font-extrabold text-ice-400 whitespace-nowrap">${formatWeight(wKg, true)}</span>
          </div>
        `).join('');

      // Chronological Photos for Selected Month
      const monthPhotos = db.photos.filter(p => p.date.startsWith(ym)).sort((a, b) => a.date.localeCompare(b.date));
      document.getElementById('rep-photos-grid').innerHTML = monthPhotos.length === 0
        ? `<p class="text-xs text-slate-400 col-span-full">No progress photographs uploaded for ${esc(monthName)}.</p>`
        : monthPhotos.map(p => `
          <div class="report-photo-card rounded-xl overflow-hidden border border-slate-200 dark:border-ice-400/20">
            <img src="${esc(validImageDataUrl(p.dataUrl) ? p.dataUrl : '')}" class="w-full aspect-[3/4] object-cover" />
            <div class="report-photo-date p-2 text-[10px] font-bold bg-slate-100 dark:bg-navy-800">${esc(p.date)}</div>
          </div>
        `).join('');

      // Render Automatic Monthly Video Studio
      renderMonthlyVideoStudio(monthPhotos, monthName, {
        workoutsCount: curWorkouts.length,
        volumeStr: formatWeight(curVol, true),
        consistencyPct
      });

      lucide.createIcons();
    }

    function renderMonthlyVideoStudio(monthPhotos, monthName, statsObj) {
      const studioEl = document.getElementById('monthly-video-studio-body');
      const selectedYm = document.getElementById('report-month-picker').value;
      // A rendered video belongs to the month it was made for; never show another month's file.
      const visibleUrl = videoGenerationState.generatedMonth === selectedYm ? videoGenerationState.generatedUrl : null;

      // Honest validation: require >= 2 real photos; never fake transformation
      if (monthPhotos.length < 2) {
        studioEl.innerHTML = `
          <div class="elevated-box p-4 flex items-start gap-3 border-amber-400/30">
            <i data-lucide="info" class="w-5 h-5 text-amber-400 shrink-0 mt-0.5"></i>
            <div class="text-xs space-y-1">
              <p class="font-bold text-amber-400">Insufficient Progress Photos for ${esc(monthName)} (${esc(monthPhotos.length)}/2 minimum)</p>
              <p class="text-slate-500 dark:text-slate-300 leading-relaxed">
                bodYBhai never generates fake or synthetic body transformations. Upload at least <strong>2 chronological progress photos</strong> during ${esc(monthName)} to create your monthly transformation video.
              </p>
            </div>
          </div>
        `;
        return;
      }

      // Sync default selection
      if (videoGenerationState.selectedPhotoIds.length === 0 || !monthPhotos.some(p => videoGenerationState.selectedPhotoIds.includes(p.id))) {
        videoGenerationState.selectedPhotoIds = monthPhotos.map(p => p.id);
      }

      studioEl.innerHTML = `
        <div class="space-y-4">
          <!-- Photo Selection Strip -->
          <div>
            <p class="text-xs font-bold mb-2">1. Select Chronological Photos to Include (${esc(videoGenerationState.selectedPhotoIds.length)} selected)</p>
            <div class="flex gap-2.5 overflow-x-auto pb-2">
              ${monthPhotos.map(p => {
                const checked = videoGenerationState.selectedPhotoIds.includes(p.id);
                return `
                  <label class="relative shrink-0 w-20 rounded-xl overflow-hidden border-2 cursor-pointer ${checked ? 'border-ice-400' : 'border-transparent opacity-50'}">
                    <img src="${esc(validImageDataUrl(p.dataUrl) ? p.dataUrl : '')}" class="w-full h-24 object-cover" />
                    <input type="checkbox" ${checked ? 'checked' : ''} data-change="[[&quot;toggleVideoPhotoSelection&quot;,${inlineJsArg(p.id)}]]" class="absolute top-1.5 right-1.5 accent-sky-400" />
                    <span class="block text-[9px] font-bold text-center bg-navy-950/85 text-white py-0.5">${p.date.slice(5)}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Permission & Audio Options -->
          <div class="elevated-box p-3.5 space-y-2.5 text-xs">
            <label class="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" ${videoGenerationState.consentGranted ? 'checked' : ''} data-change="[[&quot;setVideoConsent&quot;,{&quot;$&quot;:&quot;checked&quot;}]]" class="mt-0.5 accent-sky-400" />
              <span><strong>Privacy Permission:</strong> I authorize bodYBhai to locally process my selected private progress photos on this device to render my transformation video. Photos are encrypted on this device and never uploaded. Anyone who can use this unlocked browser can still view them.</span>
            </label>
            <label class="flex items-center gap-2.5 cursor-pointer pt-1 border-t border-slate-200 dark:border-ice-400/10">
              <input type="checkbox" ${videoGenerationState.musicEnabled ? 'checked' : ''} data-change="[[&quot;setVideoMusic&quot;,{&quot;$&quot;:&quot;checked&quot;}]]" class="accent-sky-400" />
              <span>Add electronic background music</span>
            </label>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center gap-2.5">
            <button data-click="[[&quot;compileMonthlyTransformationVideo&quot;,${inlineJsArg(monthName)},${inlineJsArg(statsObj)}]]" ${videoGenerationState.rendering ? 'disabled' : ''} class="btn-primary px-5 py-2.5 text-xs flex items-center gap-2">
              <i data-lucide="clapperboard" class="w-4 h-4"></i>
              ${videoGenerationState.rendering ? 'Rendering Video...' : (visibleUrl ? 'Regenerate Video' : 'Generate Monthly Video')}
            </button>

            ${visibleUrl ? `
              <a href="${esc(visibleUrl)}" download="bodYBhai_${monthName.replace(/\s+/g, '_')}_Transformation.${esc(videoGenerationState.generatedExt)}" class="px-4 py-2.5 rounded-full bg-emerald-400/20 text-emerald-400 border border-emerald-400/30 text-xs font-bold flex items-center gap-1.5">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Download Video
              </a>
              <button data-click="[[&quot;shareTransformationVideo&quot;,${inlineJsArg(monthName)}]]" class="px-4 py-2.5 rounded-full bg-slate-100 dark:bg-navy-800 text-xs font-bold flex items-center gap-1.5">
                <i data-lucide="share-2" class="w-3.5 h-3.5 text-ice-400"></i> Share
              </button>
            ` : ''}
          </div>

          <!-- Video Player Output -->
          ${visibleUrl ? `
            <div class="max-w-sm mx-auto pt-2">
              <video src="${esc(visibleUrl)}" controls playsinline class="w-full rounded-2xl border border-ice-400/30 shadow-xl bg-navy-950"></video>
            </div>
          ` : ''}
        </div>
      `;
    }

    function toggleVideoPhotoSelection(photoId) {
      const idx = videoGenerationState.selectedPhotoIds.indexOf(photoId);
      if (idx >= 0) videoGenerationState.selectedPhotoIds.splice(idx, 1);
      else videoGenerationState.selectedPhotoIds.push(photoId);
      renderMonthlyReport();
    }

    async function compileMonthlyTransformationVideo(monthName, statsObj) {
      if (!videoGenerationState.consentGranted) {
        showToast('Please check the Privacy Permission box before processing your photos.', 'error');
        return;
      }

      const ym = document.getElementById('report-month-picker').value;
      const selectedPhotos = db.photos
        .filter(p => p.date.startsWith(ym) && videoGenerationState.selectedPhotoIds.includes(p.id))
        .sort((a, b) => a.date.localeCompare(b.date));

      if (selectedPhotos.length < 2) {
        showToast('Select at least 2 photos to render a transformation video.', 'error');
        return;
      }

      if (typeof MediaRecorder === 'undefined') {
        showToast('Video recording is not supported in this browser.', 'error');
        return;
      }

      videoGenerationState.rendering = true;
      let recorder = null;
      let audioCtx = null;
      let onVisibility = null;
      renderMonthlyReport();
      showToast('Rendering your video. Keep bodYBhai open and visible until it finishes.', 'info');

      try {
        // Load all HTMLImageElements
        const loadedImgs = await Promise.all(selectedPhotos.map(p => new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => res({ img: im, date: p.date, note: p.note });
          im.onerror = rej;
          im.src = p.dataUrl;
        })));

        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 960;
        const ctx = canvas.getContext('2d');

        const stream = canvas.captureStream(30);

        // Optional Synthesized Ambient Background Audio via Web Audio API
        if (videoGenerationState.musicEnabled) {
          try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const dest = audioCtx.createMediaStreamDestination();
            const master = audioCtx.createGain();
            master.gain.value = 0.08;
            master.connect(dest);

            // Warm ambient chord pad (A minor 9)
            [220, 261.63, 329.63, 392.00].forEach(freq => {
              const osc = audioCtx.createOscillator();
              osc.type = 'triangle';
              osc.frequency.value = freq;
              osc.connect(master);
              osc.start();
            });
            dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
          } catch (_) {}
        }

        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : (MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm');
        videoGenerationState.generatedExt = mimeType.includes('mp4') ? 'mp4' : 'webm';

        const chunks = [];
        recorder = new MediaRecorder(stream, { mimeType });
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

        const recordingDone = new Promise(resolve => {
          recorder.onstop = () => {
            if (audioCtx) audioCtx.close().catch(() => {});
            const blob = new Blob(chunks, { type: mimeType });
            resolve(URL.createObjectURL(blob));
          };
        });

        recorder.start();

        // Render timeline frames: Intro (1.2s) + Each Photo (1.3s with smooth crossfade) + End Stats (1.8s)
        const fps = 30;
        const introFrames = 36;
        const perPhotoFrames = 39;
        const outroFrames = 54;
        const totalFrames = introFrames + loadedImgs.length * perPhotoFrames + outroFrames;

        // Frames are scheduled against the clock, so pauses do not accumulate into a longer video.
        const renderStart = performance.now();
        const frameMs = 1000 / fps;
        onVisibility = () => {
          if (document.hidden) showToast('Rendering slows down while bodYBhai is in the background. Return to the app to finish faster.', 'info');
        };
        document.addEventListener('visibilitychange', onVisibility);

        for (let f = 0; f < totalFrames; f++) {
          const frameWait = renderStart + f * frameMs - performance.now();
          if (frameWait > 0) await new Promise(r => setTimeout(r, frameWait));

          ctx.fillStyle = '#0F1115';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          if (f < introFrames) {
            // Intro Title Card
            const alpha = Math.min(1, f / 15);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = chartAccentColor();
            ctx.font = 'bold 26px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('bodYBhai TRANSFORMATION', canvas.width / 2, 410);
            ctx.fillStyle = '#F3F4F6';
            ctx.font = '800 54px sans-serif';
            ctx.fillText(monthName.toUpperCase(), canvas.width / 2, 480);
            ctx.fillStyle = '#9CA3AF';
            ctx.font = '500 24px sans-serif';
            ctx.fillText(`${db.profile.name} • ${loadedImgs.length} Check-Ins`, canvas.width / 2, 535);
            ctx.globalAlpha = 1;
          } else if (f < introFrames + loadedImgs.length * perPhotoFrames) {
            const rel = f - introFrames;
            const photoIdx = Math.min(loadedImgs.length - 1, Math.floor(rel / perPhotoFrames));
            const localFrame = rel % perPhotoFrames;
            const item = loadedImgs[photoIdx];

            // Draw fitted photo with subtle zoom
            const zoom = 1 + (localFrame / perPhotoFrames) * 0.04;
            drawCoverPhoto(ctx, item.img, canvas.width, canvas.height, zoom);

            // Crossfade from previous photo during first 10 frames
            if (photoIdx > 0 && localFrame < 10) {
              ctx.globalAlpha = 1 - localFrame / 10;
              drawCoverPhoto(ctx, loadedImgs[photoIdx - 1].img, canvas.width, canvas.height, 1.04);
              ctx.globalAlpha = 1;
            }

            // Top Brand Pill & Bottom Date Overlay
            ctx.fillStyle = 'rgba(15, 17, 21, 0.78)';
            ctx.fillRect(0, 0, canvas.width, 76);
            ctx.fillStyle = chartAccentColor();
            ctx.font = '800 24px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('bodYBhai', 34, 48);
            ctx.fillStyle = '#D1D5DB';
            ctx.font = '600 20px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(monthName, canvas.width - 34, 48);

            ctx.fillStyle = 'rgba(15, 17, 21, 0.85)';
            ctx.fillRect(0, canvas.height - 110, canvas.width, 110);
            ctx.fillStyle = '#F3F4F6';
            ctx.font = '800 32px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(item.date, 34, canvas.height - 58);
            ctx.fillStyle = chartAccentColor();
            ctx.font = '600 20px sans-serif';
            ctx.fillText(item.note || `Check-in ${photoIdx + 1} of ${loadedImgs.length}`, 34, canvas.height - 25);
          } else {
            // End Screen Monthly Progress Statistics
            ctx.fillStyle = chartAccentColor();
            ctx.font = '800 30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('bodYBhai MONTHLY SUMMARY', canvas.width / 2, 260);

            ctx.fillStyle = '#F3F4F6';
            ctx.font = '800 46px sans-serif';
            ctx.fillText(monthName, canvas.width / 2, 325);

            const lines = [
              `Workouts Completed: ${statsObj.workoutsCount}`,
              `Total Volume Lifted: ${statsObj.volumeStr}`,
              `Monthly Consistency: ${statsObj.consistencyPct}%`,
              `Transformation Check-Ins: ${loadedImgs.length}`
            ];
            lines.forEach((line, idx) => {
              ctx.fillStyle = idx % 2 === 0 ? '#E5E7EB' : chartAccentColor();
              ctx.font = '700 30px sans-serif';
              ctx.fillText(line, canvas.width / 2, 440 + idx * 68);
            });
          }

        }

        recorder.stop();
        document.removeEventListener('visibilitychange', onVisibility);
        const newUrl = await recordingDone;
        if (videoGenerationState.generatedUrl && videoGenerationState.generatedUrl !== newUrl) {
          URL.revokeObjectURL(videoGenerationState.generatedUrl);
        }
        videoGenerationState.generatedUrl = newUrl;
        videoGenerationState.generatedMonth = ym;
        videoGenerationState.rendering = false;
        renderMonthlyReport();
        showToast('Monthly transformation video rendered successfully!', 'success');
      } catch (err) {
        console.error(err);
        if (onVisibility) document.removeEventListener('visibilitychange', onVisibility);
        // Release everything a half-finished render may still hold.
        if (recorder && recorder.state !== 'inactive') {
          recorder.onstop = null;
          try { recorder.stop(); } catch (_) {}
        }
        if (audioCtx) audioCtx.close().catch(() => {});
        videoGenerationState.rendering = false;
        renderMonthlyReport();
        showToast('Video rendering failed on this device/browser.', 'error');
      }
    }

    function drawCoverPhoto(ctx, img, cw, ch, zoom = 1) {
      const scale = Math.max(cw / img.width, ch / img.height) * zoom;
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    async function shareTransformationVideo(monthName) {
      if (!videoGenerationState.generatedUrl) return;
      try {
        const res = await fetch(videoGenerationState.generatedUrl);
        const blob = await res.blob();
        const file = new File([blob], `bodYBhai_${monthName.replace(/\s+/g, '_')}_Transformation.${videoGenerationState.generatedExt}`, { type: blob.type });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `My ${monthName} Transformation — bodYBhai`,
            files: [file]
          });
          return;
        }
      } catch (_) {}
      showToast('Use the Download Video button to save and share your video.', 'info');
    }

    function stripEmojisForPDF(root) {
      if (!root) return;
      const emojiRe = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(node => {
        if (emojiRe.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(emojiRe, '').replace(/\s{2,}/g, ' ').trim();
        }
      });
    }

    function downloadReportPDF() {
      renderMonthlyReport();
      stripEmojisForPDF(document.getElementById('printable-report-area'));
      if (typeof window.decorateMonthlyReport === 'function') window.decorateMonthlyReport();
      // The page title becomes the suggested PDF file name.
      const title = document.title;
      document.title = `bodYBhai-Recap-${document.getElementById('report-month-picker').value}`;
      window.addEventListener('afterprint', () => {
        document.title = title;
        renderMonthlyReport();
        if (typeof window.decorateMonthlyReport === 'function') window.decorateMonthlyReport();
      }, { once: true });
      window.print();
    }

    /*************************************************************************
     * 14. ATHLETE DETAILS, DEMO DATA & RESET ZONE
     *************************************************************************/
    function toggleSettingsPanel(forceOpen) {
      const panel = document.getElementById('profile-settings-panel');
      const trigger = document.getElementById('profile-settings-toggle');
      const chevron = document.getElementById('profile-settings-chevron');
      if (!panel || !trigger) return;
      const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !shouldOpen);
      trigger.setAttribute('aria-expanded', String(shouldOpen));
      if (chevron) chevron.style.transform = shouldOpen ? 'rotate(180deg)' : '';
      if (shouldOpen) {
        if (window.DeviceStorage?.renderStorageManager) window.DeviceStorage.renderStorageManager();
        if (window.VaultCrypto?.renderVaultSecurityCard) window.VaultCrypto.renderVaultSecurityCard();
        if (typeof renderReminderSettings === 'function') renderReminderSettings();
        if (window.lucide?.createIcons) window.lucide.createIcons();
        setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
      }
    }
    window.toggleSettingsPanel = toggleSettingsPanel;

    function renderProfileTab() {
      updateLastBackupInfo();
      const p = db.profile;
      document.getElementById('prof-name').value = p.name || '';
      document.getElementById('prof-age').value = p.age || '';
      document.getElementById('prof-sex').value = p.sex || 'unspecified';
      document.getElementById('prof-height').value = p.heightCm ? formatLength(p.heightCm) : '';
      document.getElementById('prof-weight').value = p.currentWeightKg ? formatWeight(p.currentWeightKg) : '';
      document.getElementById('prof-target-weight').value = p.targetWeightKg ? formatWeight(p.targetWeightKg) : '';
      document.getElementById('prof-goal').value = p.goal || 'Muscle Growth';
      document.getElementById('prof-level').value = p.level || 'Intermediate';
      document.getElementById('prof-schedule-time').value = p.scheduleTime || '07:30';
      const remEl = document.getElementById('pref-reminders');
      if (remEl) remEl.checked = !!db.settings.reminders;
      if (typeof renderReminderSettings === 'function') renderReminderSettings();
      document.getElementById('pref-copy-tone').value = Object.prototype.hasOwnProperty.call(COPY_TONES, db.settings.copyTone)
        ? db.settings.copyTone
        : 'friendly';

      const avatarBox = document.getElementById('profile-avatar-preview');
      avatarBox.innerHTML = validImageDataUrl(p.avatar)
        ? `<img src="${esc(p.avatar)}" class="w-full h-full object-cover" />`
        : esc((p.name || 'BB').slice(0, 2).toUpperCase());

      // Unit button highlights
      ['metric', 'imperial', 'stone'].forEach(u => {
        const btn = document.getElementById(`unit-btn-${u}`);
        if (btn) {
          const isActive = db.settings.units === u;
          btn.className = unitToggleClass(isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        }
      });

      // Overall Progress Summary
      const stats = calculateStats();
      const firstWeightEntry = db.measurements.find(m => m.weightKg !== null);
      const firstW = firstWeightEntry ? firstWeightEntry.weightKg : p.currentWeightKg;

      document.getElementById('profile-progress-summary').innerHTML = `
        <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-ice-400/10">
          <span class="text-slate-400">${esc(copyText('dashboard.workouts'))}</span>
          <span class="font-bold">${esc(stats.totalWorkouts)}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-ice-400/10">
          <span class="text-slate-400">${esc(stats.currentStreak > 0 ? copyText('dashboard.streak') : 'Current Streak')}</span>
          <span class="font-bold text-cyan-400">${esc(stats.currentStreak)} days</span>
        </div>
        <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-ice-400/10">
          <span class="text-slate-400">Total Training Volume</span>
          <span class="font-bold text-ice-400">${formatWeight(stats.totalVolumeKg, true)}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-ice-400/10">
          <span class="text-slate-400">First Recorded Weight</span>
          <span class="font-bold">${formatWeight(firstW, true)}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b border-slate-200 dark:border-ice-400/10">
          <span class="text-slate-400">Current → Target Weight</span>
          <span class="font-bold">${formatWeight(p.currentWeightKg, true)} → ${formatWeight(p.targetWeightKg, true)}</span>
        </div>
      `;

      lucide.createIcons();
      if (window.DeviceStorage?.renderStorageManager) {
        window.DeviceStorage.renderStorageManager();
      }
      if (window.VaultCrypto?.renderVaultSecurityCard) {
        window.VaultCrypto.renderVaultSecurityCard();
      }
    }

    function saveUserProfile(e) {
      e.preventDefault();
      const rawName = document.getElementById('prof-name').value.trim();
      const rawAge = document.getElementById('prof-age').value.trim();
      const rawHeight = document.getElementById('prof-height').value.trim();
      const rawWeight = document.getElementById('prof-weight').value.trim();
      const rawTarget = document.getElementById('prof-target-weight').value.trim();

      const nextName = rawName || db.profile.name || 'Athlete';
      const nextAge = rawAge === '' ? db.profile.age : Number(rawAge);
      const nextHeight = rawHeight === '' ? db.profile.heightCm : toStoredCm(rawHeight);
      const nextWeight = rawWeight === '' ? db.profile.currentWeightKg : toStoredKg(rawWeight);
      const nextTarget = rawTarget === '' ? nextWeight : toStoredKg(rawTarget);

      if (!Number.isInteger(nextAge) || nextAge < 13 || nextAge > 100) {
        showToast('Enter a whole-number age between 13 and 100.', 'error');
        return;
      }
      if (!Number.isFinite(nextHeight) || nextHeight < 100 || nextHeight > 250) {
        showToast('Enter a height between 100 and 250 cm.', 'error');
        return;
      }
      if (!Number.isFinite(nextWeight) || nextWeight < 25 || nextWeight > 300) {
        showToast('Enter a current weight between 25 and 300 kg.', 'error');
        return;
      }
      if (!Number.isFinite(nextTarget) || nextTarget < 25 || nextTarget > 300) {
        showToast('Enter a target weight between 25 and 300 kg, or leave it blank.', 'error');
        return;
      }

      db.profile.name = nextName;
      db.profile.age = nextAge;
      db.profile.sex = document.getElementById('prof-sex').value;
      db.profile.heightCm = nextHeight;
      db.profile.currentWeightKg = nextWeight;
      db.profile.targetWeightKg = nextTarget;
      db.profile.goal = document.getElementById('prof-goal').value;
      db.profile.level = document.getElementById('prof-level').value;
      db.profile.scheduleTime = document.getElementById('prof-schedule-time').value;
      saveDB();
      // Recalculate nutrition after profile update
      initNutrition();
      
      // Set up real-time profile change listeners
      setupNutritionProfileListeners();
      
      renderProfileTab();
      showToast('Your stats are updated. Let’s keep moving! 💪', 'success');
    }

    async function handleAvatarUpload(e) {
      const input = e.target;
      const file = input?.files?.[0];
      if (input) input.value = '';
      if (!file) return;
      try {
        db.profile.avatar = await compressImageFile(file, 300, 0.8);
        saveDB();
        renderProfileTab();
        showToast('Profile photo updated!', 'success');
      } catch (err) {
        showToast(err.message || 'Could not load that image. Choose a JPEG, PNG, or WebP photo.', 'error');
      }
    }

    function toggleReminderSetting(val) {
      db.settings.reminders = val;
      saveDB();
      showToast(val ? 'Workout reminders enabled.' : 'Workout reminders muted.', 'info');
    }

    function setCopyTone(tone) {
      if (!Object.prototype.hasOwnProperty.call(COPY_TONES, tone)) {
        showToast('Choose a valid communication tone.', 'error');
        return;
      }
      db.settings.copyTone = tone;
      saveDB();
      if (activeTab === 'dashboard') renderDashboard();
      showToast(`${tone.charAt(0).toUpperCase() + tone.slice(1)} mode is on.`, 'success');
    }

    function cloneSnapshot(value) {
      try {
        return JSON.parse(JSON.stringify(value));
      } catch (_) {
        return null;
      }
    }

    function confirmDestructiveAction(scope) {
      const details = {
        workouts: {
          title: 'Reset Workout History',
          action: 'deletes all logged workouts and any active session.',
          safe: 'Body measurements, progress photos, plans, and profile settings will be preserved.',
          cta: 'Reset Workout History'
        },
        measurements: {
          title: 'Reset Body Measurements',
          action: 'deletes all saved weight and tape measurement logs.',
          safe: 'Workout history, progress photos, plans, and profile settings will be preserved.',
          cta: 'Reset Body Measurements'
        },
        photos: {
          title: 'Delete Progress Photos',
          action: 'removes all stored private progress photos from this device.',
          safe: 'Workout history, body measurements, plans, and profile settings will be preserved.',
          cta: 'Delete Progress Photos'
        },
        all: {
          title: 'Reset All App Data',
          action: 'permanently deletes ALL locally stored application data on this device — including workouts, body measurements, progress photos, plans, profile, and settings.',
          safe: 'Export a backup first if you want to keep a copy. You will have 7 seconds to undo before returning to setup.',
          cta: 'Yes, Reset All App Data'
        }
      };
      if (!Object.prototype.hasOwnProperty.call(details, scope)) {
        showToast('That reset option is not recognized. No data was changed.', 'error');
        return;
      }
      const info = details[scope];
      openModal(`
        <div class="space-y-4">
          <div class="flex items-center gap-2 text-rose-500">
            <i data-lucide="alert-octagon" class="w-6 h-6"></i>
            <h3 class="text-lg font-extrabold text-gray-900 dark:text-white">${info.title}</h3>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-300">This action <strong class="text-gray-900 dark:text-white">${info.action}</strong></p>
          <p class="text-xs rounded-xl border border-gray-200 dark:border-charcoal-700 bg-gray-50 dark:bg-charcoal-800/70 px-3 py-2 text-gray-600 dark:text-gray-300">${info.safe}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" data-click="[[&quot;closeModal&quot;]]" class="px-4 py-2 rounded-full bg-gray-100 dark:bg-charcoal-800 text-gray-800 dark:text-gray-100 text-xs font-bold">Cancel</button>
            <button type="button" id="reset-confirm-button" class="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700">${info.cta}</button>
          </div>
        </div>
      `);
      document.getElementById('reset-confirm-button')?.addEventListener('click', () => executeDestructiveReset(scope), { once: true });
    }

    async function executeDestructiveReset(scope) {
      if (!['workouts', 'measurements', 'photos', 'all'].includes(scope)) {
        showToast('That reset option is not recognized. No data was changed.', 'error');
        return;
      }
      const button = document.getElementById('reset-confirm-button');
      if (button) button.disabled = true;

      const allKeys = [
        DB_KEY,
        BACKUP_INFO_KEY,
        RECOVERY_STORAGE_KEY,
        'weGogym_athlete',
        `${DB_KEY}_corrupt_copy`,
        'bodybhai_daily_checkin_v1',
        'bodybhai_set_tags_v1'
      ];

      try {
        if (storageWritesBlocked && scope !== 'all') {
          throw new Error('existing storage is protected because it could not be recovered');
        }

        if (scope === 'all') {
          const lsBackup = {};
          allKeys.forEach(key => {
            const val = localStorage.getItem(key);
            if (val !== null) lsBackup[key] = val;
          });
          let photoBackup = [];
          try {
            photoBackup = await PhotoVault.loadAllStrict();
          } catch (photoReadErr) {
            console.warn('Could not snapshot photos before full reset:', photoReadErr);
          }

          await PhotoVault.clearAll();
          allKeys.forEach(key => localStorage.removeItem(key));
          closeModal();

          const finishRedirect = () => {
            location.replace('index.html');
          };

          if (typeof window.showDestructiveUndoToast === 'function') {
            window.showDestructiveUndoToast({
              message: 'All app data reset — leaving in 7s',
              durationMs: 7000,
              onUndo: async () => {
                Object.entries(lsBackup).forEach(([k, v]) => localStorage.setItem(k, v));
                for (const photo of photoBackup) {
                  if (photo && photo.id && photo.dataUrl) {
                    await PhotoVault.put(photo);
                  }
                }
                showToast('All app data restored.', 'success');
                window.location.reload();
              },
              onExpire: finishRedirect
            });
          } else {
            finishRedirect();
          }
          return;
        }

        let undoMessage = 'Data deleted';
        let restoreFn = null;

        if (scope === 'workouts') {
          const prevWorkouts = cloneSnapshot(db.workouts) || [];
          const prevActiveSession = cloneSnapshot(db.activeSession);
          db.workouts = [];
          db.activeSession = null;
          undoMessage = 'Workout history cleared';
          restoreFn = () => {
            db.workouts = prevWorkouts;
            db.activeSession = prevActiveSession;
            saveDB();
            applyThemeAndUnits();
            if (typeof renderDashboard === 'function') renderDashboard();
            if (typeof renderWorkoutLogTab === 'function') renderWorkoutLogTab();
            showToast('Workout history restored.', 'success');
          };
        } else if (scope === 'measurements') {
          const prevMeasurements = cloneSnapshot(db.measurements) || [];
          db.measurements = [];
          undoMessage = 'Body measurements reset';
          restoreFn = () => {
            db.measurements = prevMeasurements;
            saveDB();
            applyThemeAndUnits();
            if (typeof renderDashboard === 'function') renderDashboard();
            if (typeof renderMeasurements === 'function') renderMeasurements();
            showToast('Body measurements restored.', 'success');
          };
        } else if (scope === 'photos') {
          const prevDbPhotos = cloneSnapshot(db.photos) || [];
          let prevVaultPhotos = [];
          try {
            prevVaultPhotos = await PhotoVault.loadAllStrict();
          } catch (photoReadErr) {
            console.warn('Could not snapshot photos before deletion:', photoReadErr);
          }
          await PhotoVault.clear();
          db.photos = [];
          videoGenerationState.generatedUrl = null;
          undoMessage = 'Progress photos deleted';
          restoreFn = async () => {
            for (const photo of prevVaultPhotos) {
              if (photo && photo.id && photo.dataUrl) {
                await PhotoVault.put(photo);
              }
            }
            db.photos = prevDbPhotos;
            saveDB();
            if (typeof renderProgressPhotos === 'function') renderProgressPhotos();
            showToast('Progress photos restored.', 'success');
          };
        }

        saveDB();
        const persisted = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
        if (!isPlainObject(persisted) ||
            (scope === 'workouts' && (persisted.workouts.length || persisted.activeSession)) ||
            (scope === 'measurements' && persisted.measurements.length) ||
            (scope === 'photos' && persisted.photos.length)) {
          throw new Error('the cleared state could not be verified in browser storage');
        }
        closeModal();
        applyThemeAndUnits();
        switchTab('dashboard');

        if (typeof window.showDestructiveUndoToast === 'function' && restoreFn) {
          window.showDestructiveUndoToast({
            message: undoMessage,
            durationMs: 6500,
            onUndo: restoreFn
          });
        } else {
          showToast(`${undoMessage}.`, 'info');
        }
      } catch (error) {
        console.error(`Could not complete the ${scope} data reset.`, error);
        showToast(`Could not complete the reset: ${error.message || 'storage deletion failed'}. No success was reported.`, 'error');
        if (button) button.disabled = false;
      }
    }

    /*************************************************************************
     * 15. OPTIONAL DEMO DATA LOADER (For Quick Evaluation)
     *************************************************************************/
    function loadDemoData() {
      // Sample data replaces logs and measurements, so never do that to real entries silently.
      const hasReal = [...(db.workouts || []), ...(db.measurements || [])].some(x => !/^(demo_|dm_)/.test(String(x.id)));
      if (hasReal && !confirm('Sample data will replace your logged workouts and measurements. Download a backup first if you want to keep them. Replace now?')) return;

      // Build the sample plan without needing a split to be chosen first.
      const chosenLevel = db.planBuilder.level;
      db.planBuilder.level = 'Beginner';
      generateWorkoutPlan(false);
      saveDraftPlan();
      db.planBuilder.level = chosenLevel;

      const dMinus = (days) => {
        const d = new Date();
        d.setDate(d.getDate() - days);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      };

      db.workouts = [
        {
          id: 'demo_w1', title: 'Upper Body A (Push Focus)', date: dMinus(5), status: 'completed', durationMin: 54, exercisesCompleted: 4, totalSets: 14, totalVolumeKg: 4280, prs: [],
          exercises: [
            { name: 'Barbell Bench Press', sets: [{ weightKg: 80, reps: 8, completed: true }, { weightKg: 85, reps: 6, completed: true }] },
            { name: 'Incline Dumbbell Press', sets: [{ weightKg: 30, reps: 10, completed: true }] }
          ]
        },
        {
          id: 'demo_w2', title: 'Lower Body A (Quad & Core)', date: dMinus(3), status: 'completed', durationMin: 61, exercisesCompleted: 4, totalSets: 15, totalVolumeKg: 6150, prs: [],
          exercises: [
            { name: 'Barbell Back Squat', sets: [{ weightKg: 110, reps: 8, completed: true }, { weightKg: 120, reps: 6, completed: true }] },
            { name: 'Romanian Deadlift (RDL)', sets: [{ weightKg: 100, reps: 8, completed: true }] }
          ]
        },
        {
          id: 'demo_w3', title: 'Upper Body B (Pull & Arms)', date: dMinus(1), status: 'completed', durationMin: 52, exercisesCompleted: 5, totalSets: 16, totalVolumeKg: 4890, prs: [{ name: 'Bent-Over Barbell Row', weightKg: 75 }],
          exercises: [
            { name: 'Bent-Over Barbell Row', sets: [{ weightKg: 75, reps: 8, completed: true }] },
            { name: 'Wide-Grip Lat Pulldown', sets: [{ weightKg: 65, reps: 10, completed: true }] }
          ]
        }
      ];

      db.measurements = [
        { id: 'dm_1', date: dMinus(28), weightKg: 74.0, bodyFat: 15.2, chestCm: 100.5, armsCm: 37.5, waistCm: 80.5, thighsCm: 57.0, shouldersCm: 116.5, calvesCm: 37.5 },
        { id: 'dm_2', date: dMinus(14), weightKg: 74.8, bodyFat: 14.8, chestCm: 101.2, armsCm: 38.0, waistCm: 79.8, thighsCm: 57.6, shouldersCm: 117.2, calvesCm: 37.8 },
        { id: 'dm_3', date: dMinus(1), weightKg: 75.5, bodyFat: 14.3, chestCm: 102.0, armsCm: 38.5, waistCm: 79.0, thighsCm: 58.2, shouldersCm: 118.0, calvesCm: 38.0 }
      ];

      saveDB();
      switchTab('dashboard');
      showToast('Sample training logs, plan, and measurements loaded!', 'success');
    }

    /*************************************************************************
     * 16. INITIALIZE APPLICATION ON LOAD
     *************************************************************************/
    /*************************************************************************
     * NUTRITION WIRING (profile -> nutrition.js -> every [data-nut] element)
     *************************************************************************/
    let nutritionListenersBound = false;

    // Profile form has no activity field; map the training level to an activity multiplier.
    const LEVEL_TO_ACTIVITY = {
      Beginner: 'lightly_active',
      Intermediate: 'moderately_active',
      Advanced: 'very_active'
    };

    // Values are written to every element with data-nut="<key>", so the Profile
    // card and Dashboard overview always show the same numbers.
    const NUTRITION_WARNING_TEXT = {
      carb_floor_exceeds_target: 'Minimum carbs do not fit inside this calorie target, so the macros total more than it. Your target is unchanged. Consider a less aggressive goal, and review it with a dietitian.',
      macros_do_not_match_target: 'The macros do not add up exactly to the calorie target.',
      below_safe_calorie_floor: 'This target is below the commonly recommended minimum for your profile. Please review it with a doctor or dietitian before following it.'
    };

    function setNutWarnings(messages) {
      document.querySelectorAll('[data-nut-warnings]').forEach(el => {
        el.textContent = messages.join(' ');
        el.classList.toggle('hidden', messages.length === 0);
      });
    }

    function setNut(key, value) {
      document.querySelectorAll(`[data-nut="${key}"]`).forEach(el => { el.textContent = value; });
    }

    function setNutBar(key, percent) {
      const pct = Math.max(0, Math.min(100, Math.round(percent)));
      document.querySelectorAll(`[data-nut-bar="${key}"]`).forEach(el => { el.style.width = `${pct}%`; });
    }

    function readNutritionSliderValues() {
      const protein = parseFloat(document.getElementById('protein-factor-num')?.value);
      const fat = parseFloat(document.getElementById('fat-factor-num')?.value);
      return {
        proteinFactor: Number.isFinite(protein) ? protein : (Number.isFinite(db.settings?.proteinFactor) ? db.settings.proteinFactor : 2.0),
        fatFactor: Number.isFinite(fat) ? fat : (Number.isFinite(db.settings?.fatFactor) ? db.settings.fatFactor : 0.8)
      };
    }

    function syncNutritionSliderInputs() {
      const protein = storedNumber(db.settings?.proteinFactor, 1.0, 3.0, 2.0);
      const fat = storedNumber(db.settings?.fatFactor, 0.4, 1.2, 0.8);
      const pairs = [
        { slider: 'protein-factor-slider', num: 'protein-factor-num', display: 'protein-factor-display', value: protein, digits: 1, unit: 'g/kg' },
        { slider: 'fat-factor-slider', num: 'fat-factor-num', display: 'fat-factor-display', value: fat, digits: 2, unit: 'g/kg' }
      ];
      pairs.forEach(({ slider, num, display, value, digits, unit }) => {
        const s = document.getElementById(slider);
        const n = document.getElementById(num);
        const label = document.getElementById(display);
        if (s) s.value = String(value);
        if (n) n.value = String(value);
        if (label) label.textContent = `${value.toFixed(digits)} ${unit}`;
      });
    }

    function initNutrition() {
      if (typeof wegogymNutrition === 'undefined') {
        console.error('nutrition.js did not load; nutrition targets were not calculated.');
        return;
      }

      const p = db.profile;
      const result = wegogymNutrition.calculateNutrition({
        age: p.age,
        sex: p.sex || 'unspecified',
        heightCm: p.heightCm,
        currentWeightKg: p.currentWeightKg,
        activityLevel: LEVEL_TO_ACTIVITY[p.level] || 'moderately_active',
        fitnessGoal: p.goal,
        ...readNutritionSliderValues()
      });

      if (result.error) {
        setNutWarnings([result.message]);
        return;
      }

      setNutWarnings((result.warnings || []).map(code => NUTRITION_WARNING_TEXT[code] || code));

      const kcal = result.dailyCalories;
      const { protein, carbs, fat } = result;
      const adj = result.calorieAdjustment;
      const adjText = adj > 0 ? `+${adj}% surplus` : adj < 0 ? `${adj}% deficit` : 'At maintenance';

      const proteinPct = (protein * 4 / kcal) * 100;
      const carbsPct = (carbs * 4 / kcal) * 100;
      const fatPct = (fat * 9 / kcal) * 100;

      setNut('kcal', kcal);
      setNut('protein', protein);
      setNut('carbs', carbs);
      setNut('fat', fat);
      setNut('bmr', result.bmr);
      setNut('tdee', result.tdee);
      setNut('goal-name', p.goal || 'Maintenance');
      setNut('adj-text', adjText);
      setNut('protein-pct', Math.round(proteinPct));
      setNut('carbs-pct', Math.round(carbsPct));
      setNut('fat-pct', Math.round(fatPct));

      setNutBar('protein', proteinPct);
      setNutBar('carbs', carbsPct);
      setNutBar('fat', fatPct);
    }

    function setupNutritionProfileListeners() {
      syncNutritionSliderInputs();
      if (nutritionListenersBound) return;
      nutritionListenersBound = true;

      const pairs = [
        { key: 'proteinFactor', min: 1.0, max: 3.0, slider: 'protein-factor-slider', num: 'protein-factor-num', display: 'protein-factor-display', digits: 1, unit: 'g/kg' },
        { key: 'fatFactor', min: 0.4, max: 1.2, slider: 'fat-factor-slider', num: 'fat-factor-num', display: 'fat-factor-display', digits: 2, unit: 'g/kg' }
      ];

      pairs.forEach(({ key, min, max, slider, num, display, digits, unit }) => {
        const s = document.getElementById(slider);
        const n = document.getElementById(num);
        if (!s || !n) return;

        const onChange = (src) => {
          const v = parseFloat(src.value);
          if (!Number.isFinite(v)) return;
          const clamped = Math.min(Math.max(v, min), max);
          s.value = clamped;
          n.value = clamped;
          db.settings[key] = clamped;
          saveDB();
          const label = document.getElementById(display);
          if (label) label.textContent = `${clamped.toFixed(digits)} ${unit}`;
          initNutrition();
        };

        s.addEventListener('input', () => onChange(s));
        n.addEventListener('input', () => onChange(n));
      });
    }

    /*************************************************************************
     * 17. UNIVERSAL STYLE HOOKS
     * Every visible interface element receives both a reusable type class
     * (for example .ui-button or .ui-select) and its own unique class
     * (for example .ui-button-0042). This includes rendered/dynamic content.
     *************************************************************************/
    let styleHookSequence = 0;
    let styleHookObserver = null;

    const STYLE_HOOK_ROLES = {
      HTML: 'root', BODY: 'page',
      BUTTON: 'button', A: 'link',
      INPUT: 'input', SELECT: 'select', OPTION: 'option', TEXTAREA: 'textarea',
      LABEL: 'label', FORM: 'form',
      H1: 'heading', H2: 'heading', H3: 'heading', H4: 'heading', H5: 'heading', H6: 'heading',
      P: 'text', SPAN: 'text-inline', SMALL: 'text-small', STRONG: 'text-strong', B: 'text-bold',
      DIV: 'container', SECTION: 'section', ARTICLE: 'article', HEADER: 'header', FOOTER: 'footer',
      ASIDE: 'aside', NAV: 'navigation',
      UL: 'list', OL: 'list', LI: 'list-item',
      TABLE: 'table', THEAD: 'table-head', TBODY: 'table-body', TR: 'table-row', TH: 'table-header', TD: 'table-cell',
      DETAILS: 'details', SUMMARY: 'summary',
      IMG: 'image', SVG: 'icon', I: 'icon', CANVAS: 'canvas', VIDEO: 'video',
      FIGURE: 'figure', FIGCAPTION: 'caption', HR: 'divider'
    };

    const STYLE_HOOK_IGNORED_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'NOSCRIPT', 'TEMPLATE']);

    function assignStyleHook(element) {
      if (!(element instanceof Element) || STYLE_HOOK_IGNORED_TAGS.has(element.tagName)) return;
      if (element.dataset.uiHook) return;

      const role = STYLE_HOOK_ROLES[element.tagName] || 'element';
      const sequence = String(++styleHookSequence).padStart(4, '0');
      const uniqueClass = `ui-${role}-${sequence}`;

      // data-ui-hook is a convenient inspector label; the two CSS classes are the
      // actual hooks to use for restyling. The unique class never repeats in a page.
      element.dataset.uiHook = uniqueClass;
      element.classList.add('ui-element', `ui-${role}`, uniqueClass);
    }

    function assignStyleHooks(root = document) {
      const elements = [];
      if (root instanceof Element) elements.push(root);
      if (root.querySelectorAll) elements.push(...root.querySelectorAll('*'));
      elements.forEach(assignStyleHook);
    }

    function initializeStyleHooks() {
      // Disabled eager global MutationObserver (no CSS rules depend on .ui-element hooks).
      // Keeps refreshStyleHooks() available on demand for debugging without hurting mobile scroll FPS.
      window.refreshStyleHooks = () => assignStyleHooks(document);
    }

    function ensureTabFooters() {
      document.querySelectorAll('.tab-section').forEach(section => {
        if (Array.from(section.children).some(child => child.classList.contains('app-credit-footer'))) return;
        const footer = document.createElement('footer');
        footer.className = 'app-credit-footer';
        footer.innerHTML = '<span>Designed & developed by Mohit Singh Mahra</span><span>bodYBhai Athletic OS</span>';
        section.appendChild(footer);
      });
    }

    window.addEventListener('DOMContentLoaded', () => {
      // Render shell and Dashboard immediately without blocking on IndexedDB / photo decryption.
      applyConfiguredCopy();
      applyThemeAndUnits();
      renderBackupPreview();
      renderNavigation();
      initNutrition();
      setupNutritionProfileListeners();
      switchTab('dashboard');
      ensureTabFooters();
      initializeStyleHooks();
      updateInstallControls();
      refreshChartThemes();
      scheduleChallengeBoundaryRefresh();
      scheduleProgressionCelebration();
      if (typeof initNotificationSystem === 'function') initNotificationSystem();
      if (window.VaultCrypto?.isEnabled()) {
        window.VaultCrypto.showUnlockOverlay();
      }
      if (storageRecoveryNotice) showToast(storageRecoveryNotice, 'error');

      // Run IndexedDB photo hydration, migration, and storage checks after first paint.
      const runDeferredStartup = async () => {
        try {
          await hydratePhotos();
          if (window.DeviceStorage?.migrateFromLocalStorage) {
            await window.DeviceStorage.migrateFromLocalStorage(db, db.photos);
          }
          if (activeTab === 'progress' && typeof renderProgressPhotos === 'function') {
            renderProgressPhotos();
          }
          if (window.DeviceStorage?.renderStorageManager) window.DeviceStorage.renderStorageManager();
          if (window.VaultCrypto?.renderVaultSecurityCard) window.VaultCrypto.renderVaultSecurityCard();
          if (window.DeviceStorage?.checkStorageWarnings) window.DeviceStorage.checkStorageWarnings().catch(() => {});
        } catch (err) {
          console.error('Deferred startup check failed:', err);
        }
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => { runDeferredStartup(); }, { timeout: 600 });
      } else {
        setTimeout(runDeferredStartup, 50);
      }

      if (window.DeviceStorage?.checkBackupReminder) setTimeout(() => window.DeviceStorage.checkBackupReminder(), 2200);
      setTimeout(() => checkForWhatsNewUpdates(), 1200);
    });