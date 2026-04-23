(function () {
  'use strict';
  
  const STORAGE_KEY = "agent-enhanced-tasks";
  const MAX_TASKS = 100;
  const MAX_TASK_LENGTH = 200;

  function sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  function validateTask(task) {
    if (!task || typeof task !== 'string') {
      return false;
    }
    const trimmed = task.trim();
    return trimmed.length > 0 && trimmed.length <= MAX_TASK_LENGTH;
  }

  function loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        console.log('📝 No stored tasks found, using defaults');
        return { tasks: [], theme: 'light' };
      }
      
      const parsed = JSON.parse(stored);
      console.log('✅ Tasks loaded successfully');
      return {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        theme: parsed.theme || 'light'
      };
    } catch (error) {
      console.error('❌ Error loading tasks:', error);
      return { tasks: [], theme: 'light' };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      console.log('💾 Tasks saved successfully');
    } catch (error) {
      console.error('❌ Error saving tasks:', error);
      // Fallback: try to save with reduced data
      try {
        const minimalState = {
          tasks: state.tasks.slice(0, 50), // Limit tasks to prevent overflow
          theme: state.theme
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(minimalState));
        console.log('⚠️ Tasks saved with reduced data');
      } catch (fallbackError) {
        console.error('❌ Critical error saving tasks:', fallbackError);
        alert('Unable to save tasks. Local storage may be full.');
      }
    }
  }

  function ensureWidget() {
    if (document.querySelector(".agent-enhance")) return;

    const section = document.createElement("section");
    section.className = "agent-enhance";
    section.innerHTML = `
      <h2>Project Completion Panel</h2>
      <div class="agent-controls">
        <button id="agentThemeBtn" type="button">Toggle Theme</button>
        <input id="agentTaskInput" type="text" placeholder="Add completion task..." maxlength="200" required />
        <button id="agentAddTaskBtn" type="button">Add Task</button>
      </div>
      <ul class="agent-list" id="agentTaskList"></ul>
    `;
    document.body.appendChild(section);

    const taskInput = section.querySelector("#agentTaskInput");
    const taskList = section.querySelector("#agentTaskList");
    const state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"tasks":[]}');

    function render() {
      taskList.innerHTML = "";
      state.tasks.forEach((task, idx) => {
        const li = document.createElement("li");
        li.innerHTML = `${task} <button type="button" data-rm="${idx}">Remove</button>`;
        taskList.appendChild(li);
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    section.querySelector("#agentThemeBtn").addEventListener("click", () => document.body.classList.toggle("dark"));
    section.querySelector("#agentAddTaskBtn").addEventListener("click", () => {
      const task = taskInput.value.trim();
      if (!task) return;
      state.tasks.push(task);
      taskInput.value = "";
      render();
    });

    taskList.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-rm]");
      if (!button) return;
      state.tasks.splice(Number(button.getAttribute("data-rm")), 1);
      render();
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureWidget);
  } else {
    ensureWidget();
  }
})();
