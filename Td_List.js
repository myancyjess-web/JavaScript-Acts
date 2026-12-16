class ToDoList {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  // Create and return a fully detailed task object (does NOT add it to the list yet)
  createTask(title, description = "No description", priority = "normal") {
    const validPriorities = ["low", "normal", "high"];
    if (!title || title.trim() === "") {
      console.log("❌ Cannot create task: title is required.");
      return null;
    }
    if (!validPriorities.includes(priority)) {
      console.log(`⚠️  Invalid priority "${priority}". Using "normal" instead.`);
      priority = "normal";
    }
    const task = {
      id: this.nextId++,
      title: title.trim(),
      description: description.trim(),
      priority: priority,
      completed: false,
      createdAt: new Date().toLocaleString(),
    };
    console.log(`🛠️  Task created: [${task.id}] "${task.title}" | Priority: ${task.priority} | ${task.description}`);
    return task;
  }

  // Add a task object (from createTask) or a plain title string to the list
  addTask(input) {
    let task;
    if (typeof input === "string") {
      // Plain title shortcut
      task = {
        id: this.nextId++,
        title: input.trim(),
        description: "No description",
        priority: "normal",
        completed: false,
        createdAt: new Date().toLocaleString(),
      };
    } else if (input && typeof input === "object") {
      // Already a task object from createTask()
      task = input;
    } else {
      console.log("❌ addTask() requires a title string or a task object.");
      return;
    }
    this.tasks.push(task);
    console.log(`✅ Task added: [${task.id}] "${task.title}"`);
  }

  // Mark a task as completed
  completeTask(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ Task with ID ${id} not found.`);
      return;
    }
    task.completed = true;
    console.log(`🎉 Task completed: [${task.id}] "${task.title}"`);
  }

  // Remove a task by ID
  removeTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      console.log(`❌ Task with ID ${id} not found.`);
      return;
    }
    const removed = this.tasks.splice(index, 1)[0];
    console.log(`🗑️  Task removed: [${removed.id}] "${removed.title}"`);
  }

  // Show all tasks
  showAll() {
    console.log("\n========== TO-DO LIST ==========");
    if (this.tasks.length === 0) {
      console.log("  No tasks yet. Add some tasks!");
    } else {
      this.tasks.forEach((task) => {
        const status = task.completed ? "✔ Done  " : "○ Pending";
        console.log(`  [${task.id}] ${status} — ${task.title}`);
      });
    }
    console.log("================================\n");
  }

  // Show only pending tasks
  showPending() {
    const pending = this.tasks.filter((t) => !t.completed);
    console.log("\n========= PENDING TASKS =========");
    if (pending.length === 0) {
      console.log("  All tasks are completed! 🎊");
    } else {
      pending.forEach((task) => {
        console.log(`  [${task.id}] ○ Pending — ${task.title}`);
      });
    }
    console.log("=================================\n");
  }

  // Show only completed tasks
  showCompleted() {
    const done = this.tasks.filter((t) => t.completed);
    console.log("\n======= COMPLETED TASKS =========");
    if (done.length === 0) {
      console.log("  No completed tasks yet.");
    } else {
      done.forEach((task) => {
        console.log(`  [${task.id}] ✔ Done   — ${task.title}`);
      });
    }
    console.log("=================================\n");
  }

  // Add or update the description of an existing task by ID
  updateDescription(id, newDescription) {
    if (!newDescription || newDescription.trim() === "") {
      console.log("❌ Description cannot be empty.");
      return;
    }

    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return;
    }

    const oldDesc = task.description;
    task.description = newDescription.trim();

    console.log(`📝 Description updated for [${task.id}] "${task.title}"`);
    console.log(`   Before : ${oldDesc}`);
    console.log(`   After  : ${task.description}`);
  }

  // Identify a task by ID — prints a full profile card for that task
  identifyTask(id) {
    const task = this.tasks.find((t) => t.id === id);

    if (!task) {
      console.log(`\n❌ No task found with ID: ${id}`);
      return null;
    }

    const status   = task.completed ? "✔ Completed" : "○ Pending";
    const priority = (task.priority || "normal").toUpperCase();
    const badge    = priority === "HIGH"   ? "🔴"
                   : priority === "NORMAL" ? "🟡"
                   : "🟢"; // LOW

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│           🔍 TASK IDENTIFICATION          │");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  ID       : ${String(task.id).padEnd(29)}│`);
    console.log(`│  Title    : ${task.title.slice(0, 29).padEnd(29)}│`);
    console.log(`│  Status   : ${status.padEnd(29)}│`);
    console.log(`│  Priority : ${badge} ${priority.padEnd(27)}│`);
    console.log(`│  Desc     : ${(task.description || "No description").slice(0, 29).padEnd(29)}│`);
    console.log(`│  Created  : ${task.createdAt.slice(0, 29).padEnd(29)}│`);
    console.log("└─────────────────────────────────────────┘\n");

    return task;
  }

  // Display a detailed summary of all tasks
  display() {
    const total     = this.tasks.length;
    const done      = this.tasks.filter((t) =>  t.completed).length;
    const pending   = this.tasks.filter((t) => !t.completed).length;

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║           📝 TO-DO LIST DISPLAY           ║");
    console.log("╠══════════════════════════════════════════╣");
    console.log(`║  Total: ${total}  |  ✔ Done: ${done}  |  ○ Pending: ${pending}`.padEnd(43) + "║");
    console.log("╠══════════════════════════════════════════╣");

    if (total === 0) {
      console.log("║  No tasks available.                     ║");
    } else {
      this.tasks.forEach((task) => {
        const status   = task.completed ? "✔ Done  " : "○ Pending";
        const idStr    = `[${task.id}]`.padEnd(4);
        const title    = task.title.length > 20
          ? task.title.slice(0, 18) + ".."
          : task.title.padEnd(20);
        const priority = `[${(task.priority || "normal").toUpperCase()}]`.padEnd(8);
        const desc     = (task.description || "No description").slice(0, 25).padEnd(25);
        const date     = task.createdAt;
        console.log(`║  ${idStr} ${status} │ ${priority} │ ${title} │ ${date}`.padEnd(43) + "║");
        console.log(`║      📄 Desc: ${desc}`.padEnd(43) + "║");
      });
    }

    console.log("╚══════════════════════════════════════════╝\n");
  }
}

//               TASK ARRAY

const taskArray = [
  "Buy groceries",
  "Study JavaScript",
  "Go for a walk",
  "Read a book",
  "Clean the house",
  "Watch a tutorial",
  "Call a friend",
];

//               DEMO / EXAMPLE

const myList = new ToDoList();

// Load all tasks from the array
console.log("📋 Loading tasks from task array...\n");
taskArray.forEach((title) => myList.addTask(title));

// Show all tasks
myList.showAll();

// Complete some tasks
myList.completeTask(1);
myList.completeTask(3);
myList.completeTask(6);

// Show pending and completed separately
myList.showPending();
myList.showCompleted();

// Remove a task
myList.removeTask(2);

// Final list
myList.showAll();

// Detailed display
myList.display();

// =============================================
//        TASK CREATION FUNCTION DEMO
// =============================================

console.log("🛠️  Creating tasks with createTask()...\n");

// Create detailed task objects first, then add them
const task1 = myList.createTask("Buy new laptop", "Research and buy a dev laptop", "high");
const task2 = myList.createTask("Write report",   "Monthly progress report",       "normal");
const task3 = myList.createTask("Morning jog",    "30 min run in the park",        "low");
const task4 = myList.createTask("",               "This should fail — no title");   // invalid
const task5 = myList.createTask("Fix bug #42",    "Critical login issue",          "urgent"); // invalid priority

// Add the valid ones to the list
myList.addTask(task1);
myList.addTask(task2);
myList.addTask(task3);
if (task5) myList.addTask(task5); // priority was corrected to "normal"

// Display updated list
myList.display();

// =============================================
//      TASK IDENTIFICATION DEMO
// =============================================

console.log("🔍 Identifying tasks by ID...");

myList.identifyTask(1);   // completed task
myList.identifyTask(8);   // high priority task
myList.identifyTask(10);  // low priority task
myList.identifyTask(99);  // non-existent task

// =============================================
//      TASK DESCRIPTION DEMO
// =============================================

console.log("📝 Updating task descriptions...\n");

// Add descriptions to tasks that only have "No description"
myList.updateDescription(1,  "Pick up fruits, vegetables, and milk");
myList.updateDescription(4,  "Finish the JavaScript chapter on promises");
myList.updateDescription(5,  "Vacuum and mop all rooms");
myList.updateDescription(7,  "Catch up with John about the weekend plans");

// Try updating with an empty description (should fail)
myList.updateDescription(4, "");

// Try updating a non-existent task
myList.updateDescription(99, "This task does not exist");

// Confirm updates via identifyTask
console.log("\n✅ Confirming updated descriptions:\n");
myList.identifyTask(1);
myList.identifyTask(4);
