(() => {
  const headingText = document.getElementById("heading-text");
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const targetForm = document.getElementById("target-form");
  const launchInput = document.getElementById("launch-datetime");
  const targetStatus = document.getElementById("target-status");
  const quickButtons = document.querySelectorAll(".quick-btn");

  if (
    !headingText ||
    !daysEl ||
    !hoursEl ||
    !minutesEl ||
    !secondsEl ||
    !targetForm ||
    !launchInput ||
    !targetStatus
  ) {
    return;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function createDefaultTargetDate() {
    const date = new Date();
    date.setDate(date.getDate() + 20);
    return date;
  }

  function formatDateTimeLocal(date) {
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  function formatFriendlyDate(date) {
    return date.toLocaleString("en-GB", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function setStatus(message, type = "") {
    targetStatus.textContent = message;
    targetStatus.classList.remove("error", "success");
    if (type) {
      targetStatus.classList.add(type);
    }
  }

  function updateInputMin() {
    const minDate = new Date();
    minDate.setSeconds(0, 0);
    launchInput.min = formatDateTimeLocal(minDate);
  }

  function syncInputWithTargetDate() {
    launchInput.value = formatDateTimeLocal(targetDate);
  }

  let targetDate = createDefaultTargetDate();
  let timerId = null;

  function stopTicker() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateDisplay(remainingMs) {
    if (remainingMs <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  function tick() {
    const remainingMs = targetDate.getTime() - Date.now();

    if (remainingMs <= 0) {
      headingText.textContent = "We are Live Now!";
      updateDisplay(0);
      stopTicker();
      setStatus("Countdown finished. Choose a new launch date/time.", "success");
      updateInputMin();
      return;
    }

    updateDisplay(remainingMs);
  }

  function applyTargetDate(selectedDate, statusPrefix = "Launch set for") {
    if (selectedDate.getTime() <= Date.now()) {
      setStatus("Launch date/time must be in the future.", "error");
      return false;
    }

    targetDate = selectedDate;
    headingText.textContent = "We are Coming Soon!";
    syncInputWithTargetDate();
    setStatus(`${statusPrefix} ${formatFriendlyDate(targetDate)}.`, "success");
    startTicker();
    return true;
  }

  function startTicker() {
    stopTicker();
    tick();
    timerId = setInterval(tick, 1000);
  }

  targetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateInputMin();

    const rawValue = launchInput.value;
    if (!rawValue) {
      setStatus("Please select a launch date and time.", "error");
      return;
    }

    const selectedDate = new Date(rawValue);
    if (Number.isNaN(selectedDate.getTime())) {
      setStatus("Invalid date/time. Please choose a valid value.", "error");
      return;
    }

    applyTargetDate(selectedDate);
  });

  quickButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateInputMin();

      const quickDate = new Date();
      quickDate.setSeconds(0, 0);

      const offset = button.dataset.quickOffset;
      if (offset === "1d") {
        quickDate.setDate(quickDate.getDate() + 1);
      } else if (offset === "1w") {
        quickDate.setDate(quickDate.getDate() + 7);
      } else if (offset === "1m") {
        quickDate.setMonth(quickDate.getMonth() + 1);
      } else {
        return;
      }

      applyTargetDate(quickDate, "Quick launch set for");
    });
  });

  updateInputMin();
  syncInputWithTargetDate();
  setStatus(`Launch set for ${formatFriendlyDate(targetDate)}.`, "success");
  startTicker();
})();
