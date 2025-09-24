let userName = localStorage.getItem("userName") || "";
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function setUser() {
  const input = document.getElementById("userName").value;
  if (!input) return alert("Enter your name!");
  userName = input;
  localStorage.setItem("userName", userName);
  alert(`Welcome, ${userName}!`);
}

function toggleTheme() {
  document.body.classList.toggle("dark");
}

function addTask() {
  const title = document.getElementById("taskTitle").value;
  const date = document.getElementById("taskDate").value;
  const subject = document.getElementById("taskSubject").value;
  const priority = document.getElementById("taskPriority").value;
  const tags = document.getElementById("taskTags").value.split(",").map(t => t.trim()).filter(t => t);

  if (!title || !date) return alert("Task title and date are required!");

  const id = Date.now();
  tasks.push({ id, user: userName, title, date, subject, priority, tags, completed: false });
  saveAndRender();
  clearForm();
}

function clearForm() {
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDate").value = "";
  document.getElementById("taskTags").value = "";
}

function saveAndRender() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  task.completed = !task.completed;
  saveAndRender();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveAndRender();
}

function renderTasks() {
  const taskList = document.getElementById("taskList");
  const timeline = document.getElementById("timeline");
  const search = document.getElementById("searchTask").value.toLowerCase();
  const filterSubject = document.getElementById("filterSubject").value;
  const filterPriority = document.getElementById("filterPriority").value;

  taskList.innerHTML = "";
  timeline.innerHTML = "";

  let filtered = tasks.filter(task => {
    return task.title.toLowerCase().includes(search) &&
           (filterSubject === "All" || task.subject === filterSubject) &&
           (filterPriority === "All" || task.priority === filterPriority);
  }).sort((a,b) => new Date(a.date) - new Date(b.date));

  let completedCount = 0;

  filtered.forEach(task => {
    // Task Card
    const card = document.createElement("div");
    card.classList.add("task-card", `subject-${task.subject}`, `priority-${task.priority}`);
    if(task.completed) completedCount++;

    card.innerHTML = `
      <div class="task-info">
        <strong>${task.title}</strong>
        <small>${task.date} | ${task.subject} | ${task.priority}</small>
        <small>${task.tags.join(", ")}</small>
      </div>
      <div class="task-actions">
        <button onclick="toggleTask(${task.id})">${task.completed ? "✅" : "⬜"}</button>
        <button onclick="deleteTask(${task.id})">❌</button>
      </div>
    `;
    taskList.appendChild(card);

    // Timeline Item
    const timelineItem = document.createElement("div");
    timelineItem.classList.add("timeline-item");
    timelineItem.classList.add(task.completed ? "completed" : "upcoming");
    timelineItem.innerHTML = `
      <div class="timeline-date">${task.date}</div>
      <div class="timeline-task">${task.title} [${task.subject}]</div>
    `;
    timeline.appendChild(timelineItem);

    // Notify if due today
    const today = new Date().toISOString().split("T")[0];
    if(task.date === today && !task.completed){
      console.log(`Reminder: Task "${task.title}" is due today!`);
    }
  });

  updateProgress(completedCount, filtered.length);
}

function updateProgress(completed, total) {
  const progress = total ? (completed / total) * 100 : 0;
  document.getElementById("progressBar").style.width = progress + "%";
}

// Initial Render
renderTasks();
