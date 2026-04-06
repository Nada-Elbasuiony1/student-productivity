let openBtn = document.getElementById("addTask");
let tasksList = document.querySelector(".today-tasks .col");
let closeBtn = document.getElementById("btn-close");
let overlay = document.querySelector(".overlay");
let addBtn = document.getElementById("btn");
let inputbtn = document.querySelector("#name");
let completedBox = document.querySelector(".completed-tasks");
let priorityList = document.querySelectorAll(".priority");
let numOfTasks = document.getElementById("numTasks");
let savetasks = JSON.parse(localStorage.getItem("tasks")) || [];
let dateEl = document.getElementById("date");
let progress = document.querySelector(".progress-fill");
let focusStatus = document.querySelector(".focus-status");
let completedTasks = document.querySelector(".numOfcompletedTasks");

let MAX_TASKS = 10;

// ================= DATE =================
let now = new Date();
let options = {
  weekday: 'long',
  month: 'long',
  day: 'numeric'
};
dateEl.innerText = now.toLocaleDateString('en-US', options);

// ================= SAVE =================
function saveToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(savetasks));
}

// ================= PROGRESS =================
function updateProgress() {
  let total = savetasks.length;
  let completed = savetasks.filter(t => t.complete).length;

  let progressRate = total === 0 ? 0 : (completed / total) * 100;

  progress.style.width = `${progressRate}%`;
  numOfTasks.innerText = total;
}

// ================= PRIORITY =================
priorityList.forEach((e) => {
  e.addEventListener("click", () => {
    priorityList.forEach(item => item.classList.remove("active"));
    e.classList.add("active");
  });
});

// ================= OPEN / CLOSE =================
openBtn.addEventListener("click", () => {
  if (savetasks.length >= MAX_TASKS) {
    alert("You reached the daily limit (10 tasks)");
    return;
  }
  overlay.classList.add("show");
});

closeBtn.addEventListener("click", () => {
  overlay.classList.remove("show");
});

// ================= ADD TASK =================
addBtn.addEventListener("click", () => {
  addTask();
  renderAll();
});

function addTask() {
  let taskName = inputbtn.value.trim();

  if (taskName === "") return;

  if (savetasks.length >= MAX_TASKS) {
    alert("Max 10 tasks only!");
    return;
  }

  let priority = "medium";

  priorityList.forEach((element) => {
    if (element.classList.contains("active")) {
      priority = element.dataset.id;
    }
  });

  let task = {
    name: taskName,
    priority: priority,
    complete: false,
  };

  savetasks.push(task);
  saveToLocalStorage();

  inputbtn.value = "";

  priorityList.forEach(item => item.classList.remove("active"));
  document.querySelector(".medium").classList.add("active");

  overlay.classList.remove("show");
}

// ================= RENDER =================
function renderAll() {
  renderTasks();
  renderCompleted();
  updateProgress();
}

// ================= ACTIVE TASKS =================
function renderTasks() {
  tasksList.innerHTML = "";

  savetasks.forEach((e, index) => {
    if (e.complete) return;

    tasksList.innerHTML += `
      <div class="task">
        <div class="task-name">
          <input type="checkbox" class="check-box" data-id="${index}">
          <p>${e.name}</p>
        </div>

        <div class="task-info">
          <div class="${e.priority} priority">
            <i class="fa-solid fa-flag"></i>
            <p>${e.priority}</p>
          </div>

          <div class="focus" data-id="${index}">
            <i class="fa-solid fa-play"></i>
            <p>focus</p>
          </div>
        </div>
      </div>
    `;
  });

  // complete task
  document.querySelectorAll(".check-box").forEach((element) => {
    element.addEventListener("click", () => {
      let id = Number(element.dataset.id);
      savetasks[id].complete = true;
      saveToLocalStorage();
      renderAll();
    });
  });

  // focus
  document.querySelectorAll(".focus").forEach(btn => {
    btn.addEventListener("click", () => {
      let id = btn.dataset.id;

      focusStatus.innerHTML = `
      <div class="col">
        <div class="closefocuse">
          <p>Focusing on</p>
          <button id="close-focus" type="button">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <h3>${savetasks[id].name}</h3>

        <div class="timer">
          <h4 id="timer">00:00</h4>
          <p>Time Elapsed</p>
        </div>

        <div class="btns">
          <button id="pause-resume">
            <i class="fa-solid fa-pause"></i>
            pause
          </button>

          <button class="complete">
            Complete
          </button>
        </div>
      </div>
      `;

      focusStatus.classList.add("show");

      initTimer(id);
    });
  });
}

// ================= COMPLETED =================
function renderCompleted() {
  completedBox.innerHTML = "";

  let completed = savetasks.filter(task => task.complete);

  completedTasks.innerHTML = completed.length
    ? `<p class="completed">Completed <span>${completed.length}</span></p>`
    : "";

  completed.forEach((element) => {
    completedBox.innerHTML += `
      <div class="task-completed">
        <div class="task-name">
          <input type="checkbox" checked disabled>
          <p>${element.name}</p>
        </div>

        <div class="${element.priority} priority">
          <i class="fa-solid fa-flag"></i>
          <p>${element.priority}</p>
        </div>
      </div>
    `;
  });
}

// ================= TIMER =================
let time = 0;
let timerInterval = null;
let isRunning = false;

function initTimer(taskId) {
  let timerEl = document.getElementById("timer");
  let pauseBtn = document.getElementById("pause-resume");

  updateTimerDisplay();

  pauseBtn.addEventListener("click", () => {
    if (isRunning) {
      pauseTimer();
      pauseBtn.innerHTML = `<i class="fa-solid fa-play"></i> resume`;
    } else {
      startTimer();
      pauseBtn.innerHTML = `<i class="fa-solid fa-pause"></i> pause`;
    }
  });

  startTimer();

  document.querySelector(".complete").addEventListener("click", () => {
    savetasks[taskId].complete = true;
    saveToLocalStorage();
    closeFocus();
    renderAll();
  });

  document.getElementById("close-focus").addEventListener("click", closeFocus);
}

function updateTimerDisplay() {
  let minutes = Math.floor(time / 60);
  let seconds = time % 60;

  let timerEl = document.getElementById("timer");
  if (timerEl) {
    timerEl.innerText =
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

function startTimer() {
  if (!isRunning) {
    isRunning = true;
    timerInterval = setInterval(() => {
      time++;
      updateTimerDisplay();
    }, 1000);
  }
}

function pauseTimer() {
  clearInterval(timerInterval);
  isRunning = false;
}

function closeFocus() {
  focusStatus.classList.remove("show");
  resetTimer();
}

function resetTimer() {
  clearInterval(timerInterval);
  time = 0;
  isRunning = false;
}

// ================= INIT =================
renderAll();