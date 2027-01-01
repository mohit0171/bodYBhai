// Delegated event handling. Markup declares actions as JSON in data-click,
// data-change, data-input and data-submit, so the CSP can block all inline script.
// Only the functions listed in ALLOWED can be called from markup.
(() => {
  'use strict';
  const custom = {
    setSessionTitle(value) { db.activeSession.title = value; saveDB(); },
    setSessionNotes(index, value) { db.activeSession.exercises[index].notes = value; saveDB(); },
    setRestFromInput(value) { if (value) setRestDuration(parseInt(value, 10)); },
    discardSession() { db.activeSession = null; saveDB(); closeModal(); renderWorkoutLogTab(); },
    setLibraryCategory(category) { librarySelectedCategory = category; renderExerciseLibrary(); },
    createExerciseFromContext() { openCreateExerciseModal(muscleAddContext.mode, muscleAddContext.day); },
    selectCalendarDate(date) { calSelectedDate = date; renderCalendar(); },
    setTrendRange(range) { progressTrendRange = range; renderProgressChart(); },
    setVideoConsent(checked) { videoGenerationState.consentGranted = checked; },
    setVideoMusic(checked) { videoGenerationState.musicEnabled = checked; },
    printReport() { if (typeof window.decorateMonthlyReport === 'function') window.decorateMonthlyReport(); window.print(); },
    pickBackupFile() { document.getElementById('backup-file-input').click(); },
    clearPhotoFilter() { document.getElementById('photo-filter-month').value = ''; renderProgressPhotos(); },
    scrollToMeasurements() { document.getElementById('measurement-form').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    closeMoreOnBackdrop(event, el) { if (event.target === el) toggleMobileMore(false); },
    closeModalOnBackdrop(event, el) { if (event.target === el) closeModal(); }
  };
  const ALLOWED = new Set(`
    activateSavedPlan
    addSetToSessionExercise
    appendExerciseToSession
    cancelActiveWorkout
    changeCalendarMonth
    clearLibraryMuscleFilter
    clearAllNotifications
    clearPhotoFilter
    closeModal
    closeModalOnBackdrop
    closeMoreOnBackdrop
    closeNotificationCenterOnBackdrop
    closeThemeMenus
    compileMonthlyTransformationVideo
    confirmAddExerciseToPlanDay
    confirmDestructiveAction
    confirmRestoreBackup
    createExerciseFromContext
    deleteCustomExercise
    deleteMeasurementEntry
    deleteNotificationItem
    deleteProgressPhoto
    discardDraftPlan
    discardSession
    dismissNotificationIntro
    dismissProgressionCelebration
    dismissWelcomeBanner
    downloadDataBackup
    downloadRecoveryBackup
    downloadReportPDF
    editMeasurementEntry
    filterSessionExModal
    finishActiveWorkout
    generateWorkoutPlan
    handleAvatarUpload
    handleBackupFileSelected
    handleDirectPhotoUpload
    loadDemoData
    markAllNotificationsRead
    openAddExerciseToPlanModal
    openAddExerciseToSessionModal
    openBadgeDetail
    openCreateExerciseModal
    openExerciseDetailModal
    openExerciseLibraryFromMap
    openFullPhotoModal
    openGitHubRepo
    openMuscleAddModal
    openNotificationItem
    openStorageManager
    openWhatsNewFromEntry
    pauseRestTimer
    pickBackupFile
    printReport
    removeExerciseFromPlanDay
    removeSessionExercise
    removeSetFromSessionExercise
    renderExerciseLibrary
    renderMonthlyReport
    renderProgressChart
    renderProgressPhotos
    resetMeasurementForm
    resetReminderPreferences
    resetRestTimer
    requestNotificationPermission
    saveCustomExercise
    saveDraftPlan
    saveMeasurementEntry
    savePostWorkoutPhoto
    saveStrengthMilestone
    saveUserProfile
    scrollToMeasurements
    selectBodyMuscle
    selectCalendarDate
    selectInteractiveMuscle
    selectMuscleForAdd
    sendTestNotification
    setBodyMapView
    setCopyTone
    setInteractiveMapView
    setLibraryCategory
    setPlanBuilderField
    setPlanDayCount
    setRestDuration
    setRestFromInput
    setSessionNotes
    setSessionTitle
    setTheme
    setTrendRange
    setUnits
    setVideoConsent
    setVideoMusic
    shareTransformationVideo
    slideBeforeAfter
    smDeleteBackup
    smDeletePhoto
    smDeleteSelectedPhotos
    smExportPhotosBackup
    smRefreshStorage
    smRequestPersist
    smRetrySave
    smSavePhotosToDeviceFolder
    smSaveSnapshot
    smTogglePhotoSelect
    startEmptyWorkout
    startPlannedWorkout
    startRestTimer
    switchTab
    toggleCustomGoal
    toggleFavoriteExercise
    toggleLibraryFavoritesFilter
    toggleMobileMore
    toggleNotificationCenter
    togglePlanEquipment
    togglePlanWeekday
    toggleReminderSetting
    toggleSetCompleted
    toggleSettingsPanel
    toggleSkipSessionExercise
    toggleTheme
    toggleThemeMenu
    toggleVideoPhotoSelection
    triggerInstallPWA
    updateBeforeAfterViewer
    updateReminderSetting
    updateReminderTime12hPart
    updateSessionSet
    setSessionLoadMode
    vaultChangePassphrase
    vaultDisable
    vaultEnable
    vaultExportEncryptedBackup
    vaultHandleEncryptedBackupFile
    vaultLockNow
    vaultPickEncryptedBackup
    vaultPromptUnlock
  `.trim().split(/\s+/));

  function resolve(arg, event, el) {
    if (!arg || typeof arg !== 'object') return arg;
    switch (arg.$) {
      case 'value': return el.value;
      case 'checked': return el.checked;
      case 'event': return event;
      case 'el': return el;
      default: return arg;
    }
  }

  ['click', 'change', 'input', 'submit'].forEach(type => {
    document.addEventListener(type, event => {
      const chain = [];
      for (let el = event.target; el && el.nodeType === 1; el = el.parentElement) {
        if (el.hasAttribute(`data-${type}`)) chain.push(el);
      }
      for (const el of chain) {
        let calls;
        try { calls = JSON.parse(el.getAttribute(`data-${type}`)); } catch (_) { continue; }
        for (const [name, ...args] of calls) {
          if (!ALLOWED.has(name)) continue;
          const fn = Object.hasOwn(custom, name) ? custom[name] : (Object.hasOwn(window, name) ? window[name] : undefined);
          if (typeof fn !== 'function') continue;
          fn(...args.map(arg => resolve(arg, event, el)));
        }
        if (event.cancelBubble) break;
      }
    });
  });

  document.addEventListener('keydown', event => {
    const el = event.target;
    if ((event.key !== 'Enter' && event.key !== ' ') || !el.hasAttribute?.('data-keyactivate')) return;
    event.preventDefault();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
})();
