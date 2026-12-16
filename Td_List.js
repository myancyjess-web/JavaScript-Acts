class ToDoList {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  // Add a new task
  addTask(title) {
    const task = {
      id: this.nextId++,
      title: title,
      completed: false,
      createdAt: new Date().toLocaleString(),
    };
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
        const status  = task.completed ? "✔ Done  " : "○ Pending";
        const idStr   = `[${task.id}]`.padEnd(4);
        const title   = task.title.length > 20
          ? task.title.slice(0, 18) + ".."
          : task.title.padEnd(20);
        const date    = task.createdAt;
        console.log(`║  ${idStr} ${status} │ ${title} │ ${date}`.padEnd(43) + "║");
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
