class ToDoList {
  constructor() {
    this.tasks  = [];
    this.nextId = 1;
  }

  // ── Central input validator ───────────────────────────────────────────────
  // Validates a task data object and returns { valid: bool, errors: string[] }
  validateInput(data) {
    const errors          = [];
    const validPriorities = ["low", "normal", "high"];
    const validStatuses   = ["completed", "pending"];

    // title
    if ("title" in data) {
      if (typeof data.title !== "string" || data.title.trim() === "") {
        errors.push("title: must be a non-empty string.");
      } else if (data.title.trim().length > 100) {
        errors.push("title: must be 100 characters or fewer.");
      }
    }

    // description
    if ("description" in data) {
      if (typeof data.description !== "string") {
        errors.push("description: must be a string.");
      } else if (data.description.trim().length > 300) {
        errors.push("description: must be 300 characters or fewer.");
      }
    }

    // priority
    if ("priority" in data) {
      if (!validPriorities.includes(data.priority)) {
        errors.push(`priority: "${data.priority}" is invalid. Use low, normal, or high.`);
      }
    }

    // category
    if ("category" in data) {
      if (typeof data.category !== "string" || data.category.trim() === "") {
        errors.push("category: must be a non-empty string.");
      } else if (data.category.trim().length > 50) {
        errors.push("category: must be 50 characters or fewer.");
      }
    }

    // status (for setStatus calls)
    if ("status" in data) {
      if (!validStatuses.includes(data.status)) {
        errors.push(`status: "${data.status}" is invalid. Use completed or pending.`);
      }
    }

    // id (for lookup calls)
    if ("id" in data) {
      if (!Number.isInteger(data.id) || data.id < 1) {
        errors.push("id: must be a positive integer.");
      }
    }

    const valid = errors.length === 0;

    if (!valid) {
      console.log(`\n⛔ Validation failed (${errors.length} error${errors.length > 1 ? "s" : ""}):`);
      errors.forEach((e) => console.log(`   ❌ ${e}`));
    }

    return { valid, errors };
  }

  // Create and return a fully detailed task object (does NOT add it to the list yet)
  createTask(title, description = "No description", priority = "normal") {
    const { valid } = this.validateInput({ title, description, priority });
    if (!valid) return null;

    // Sanitise priority fallback (validateInput already caught truly invalid ones)
    const validPriorities = ["low", "normal", "high"];
    if (!validPriorities.includes(priority)) priority = "normal";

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
      // Run validation before building the object
      const { valid } = this.validateInput({ title: input });
      if (!valid) return;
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

  // Mark a task as completed — with timestamp, guard, and receipt
  completeTask(id) {
    const task = this.tasks.find((t) => t.id === id);

    if (!task) {
      console.log(`❌ Task with ID ${id} not found.`);
      return false;
    }

    if (task.completed) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already completed.`);
      console.log(`   Completed at: ${task.completedAt}`);
      return false;
    }

    task.completed   = true;
    task.completedAt = new Date().toLocaleString();

    console.log(`🎉 Task completed!`);
    console.log(`   ID          : ${task.id}`);
    console.log(`   Title       : ${task.title}`);
    console.log(`   Priority    : ${(task.priority || "normal").toUpperCase()}`);
    console.log(`   Completed at: ${task.completedAt}`);

    return true;
  }

  // Reverse a completed task back to pending
  uncompleteTask(id) {
    const task = this.tasks.find((t) => t.id === id);

    if (!task) {
      console.log(`❌ Task with ID ${id} not found.`);
      return false;
    }

    if (!task.completed) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already pending — nothing to undo.`);
      return false;
    }

    const wasCompletedAt = task.completedAt;
    task.completed   = false;
    task.completedAt = null;

    console.log(`🔄 Task reverted to pending.`);
    console.log(`   ID            : ${task.id}`);
    console.log(`   Title         : ${task.title}`);
    console.log(`   Was completed : ${wasCompletedAt}`);

    return true;
  }

  // Complete multiple tasks at once from an array of IDs
  completeMultiple(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      console.log("❌ Provide an array of task IDs.");
      return;
    }

    console.log(`\n🎯 Completing ${ids.length} task(s)...`);
    let successCount = 0;
    ids.forEach((id) => {
      const ok = this.completeTask(id);
      if (ok) successCount++;
    });
    console.log(`\n✅ ${successCount} of ${ids.length} task(s) marked as completed.\n`);
  }

  // Set completion status of a task — "completed" or "pending"
  setStatus(id, status) {
    const validStatuses = ["completed", "pending"];
    if (!validStatuses.includes(status)) {
      console.log(`❌ Invalid status "${status}". Use "completed" or "pending".`);
      return;
    }

    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return;
    }

    const wasCompleted = task.completed;
    const isNowCompleted = status === "completed";

    if (wasCompleted === isNowCompleted) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already ${status}.`);
      return;
    }

    task.completed = isNowCompleted;
    task.completedAt = isNowCompleted ? new Date().toLocaleString() : null;

    const icon = isNowCompleted ? "✅" : "🔄";
    console.log(`${icon} Status changed for [${task.id}] "${task.title}"`);
    console.log(`   Before : ${wasCompleted ? "✔ Completed" : "○ Pending"}`);
    console.log(`   After  : ${isNowCompleted ? "✔ Completed" : "○ Pending"}`);
    if (isNowCompleted) console.log(`   Completed at: ${task.completedAt}`);
  }

  // Get and print the completion status of a specific task
  getStatus(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return null;
    }

    const status     = task.completed ? "✔ Completed" : "○ Pending";
    const icon       = task.completed ? "✅" : "🕐";
    const completedAt = task.completed && task.completedAt
      ? `Completed at : ${task.completedAt}`
      : "Not yet completed";

    console.log(`\n${icon} Status Report for Task [${task.id}]`);
    console.log(`   Title       : ${task.title}`);
    console.log(`   Status      : ${status}`);
    console.log(`   ${completedAt}`);
    console.log(`   Created at  : ${task.createdAt}`);

    return task.completed;
  }

  // Print a full completion summary for all tasks
  statusSummary() {
    const total     = this.tasks.length;
    const done      = this.tasks.filter((t) =>  t.completed);
    const pending   = this.tasks.filter((t) => !t.completed);
    const pct       = total > 0 ? Math.round((done.length / total) * 100) : 0;
    const bar       = "█".repeat(Math.round(pct / 5)) + "░".repeat(20 - Math.round(pct / 5));

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║         📊 COMPLETION STATUS SUMMARY      ║");
    console.log("╠══════════════════════════════════════════╣");
    console.log(`║  Total Tasks  : ${String(total).padEnd(25)}║`);
    console.log(`║  ✔ Completed  : ${String(done.length).padEnd(25)}║`);
    console.log(`║  ○ Pending    : ${String(pending.length).padEnd(25)}║`);
    console.log(`║  Progress     : ${String(pct + "%").padEnd(25)}║`);
    console.log(`║  [${bar}] ${pct}%`.padEnd(43) + "║");
    console.log("╠══════════════════════════════════════════╣");

    if (done.length > 0) {
      console.log("║  ✅ COMPLETED:                            ║");
      done.forEach((t) => {
        const line = `     [${t.id}] ${t.title}`.slice(0, 41).padEnd(41);
        console.log(`║  ${line}║`);
      });
    }
    if (pending.length > 0) {
      console.log("║  🕐 PENDING:                              ║");
      pending.forEach((t) => {
        const line = `     [${t.id}] ${t.title}`.slice(0, 41).padEnd(41);
        console.log(`║  ${line}║`);
      });
    }

    console.log("╚══════════════════════════════════════════╝\n");
  }

  // Delete a single task by ID — with full receipt
  deleteTask(id) {
    const index = this.tasks.findIndex((t) => t.id === id);

    if (index === -1) {
      console.log(`❌ Cannot delete: no task found with ID ${id}.`);
      return false;
    }

    const deleted = this.tasks.splice(index, 1)[0];

    console.log(`🗑️  Task deleted!`);
    console.log(`   ID          : ${deleted.id}`);
    console.log(`   Title       : ${deleted.title}`);
    console.log(`   Status      : ${deleted.completed ? "✔ Completed" : "○ Pending"}`);
    console.log(`   Priority    : ${(deleted.priority || "normal").toUpperCase()}`);
    console.log(`   Created at  : ${deleted.createdAt}`);

    return true;
  }

  // Delete multiple tasks by an array of IDs
  deleteMultiple(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      console.log("❌ Provide an array of task IDs to delete.");
      return;
    }

    console.log(`\n🗑️  Deleting ${ids.length} task(s)...`);
    let successCount = 0;
    ids.forEach((id) => {
      const ok = this.deleteTask(id);
      if (ok) successCount++;
    });
    console.log(`\n✅ ${successCount} of ${ids.length} task(s) deleted.\n`);
  }

  // Delete all completed tasks at once
  clearCompleted() {
    const completed = this.tasks.filter((t) => t.completed);

    if (completed.length === 0) {
      console.log("⚠️  No completed tasks to clear.");
      return;
    }

    this.tasks = this.tasks.filter((t) => !t.completed);

    console.log(`\n🧹 Cleared ${completed.length} completed task(s):`);
    completed.forEach((t) => {
      console.log(`   🗑️  [${t.id}] "${t.title}"`);
    });
    console.log(`   ${this.tasks.length} task(s) remaining.\n`);
  }

  // Keep removeTask as an alias for backward compatibility
  removeTask(id) {
    return this.deleteTask(id);
  }

  // Count tasks — total, by status, and by priority
  countTasks() {
    const total     = this.tasks.length;
    const completed = this.tasks.filter((t) =>  t.completed).length;
    const pending   = this.tasks.filter((t) => !t.completed).length;
    const high      = this.tasks.filter((t) => t.priority === "high").length;
    const normal    = this.tasks.filter((t) => t.priority === "normal").length;
    const low       = this.tasks.filter((t) => t.priority === "low").length;

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│            🔢 TASK COUNTER                │");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  Total Tasks     : ${String(total).padEnd(21)}│`);
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  ✔ Completed     : ${String(completed).padEnd(21)}│`);
    console.log(`│  ○ Pending       : ${String(pending).padEnd(21)}│`);
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  🔴 High Priority : ${String(high).padEnd(21)}│`);
    console.log(`│  🟡 Normal        : ${String(normal).padEnd(21)}│`);
    console.log(`│  🟢 Low Priority  : ${String(low).padEnd(21)}│`);
    console.log("└─────────────────────────────────────────┘\n");

    return { total, completed, pending, high, normal, low };
  }

  // Count and display only pending tasks
  pendingCount() {
    const pending = this.tasks.filter((t) => !t.completed);
    const total   = this.tasks.length;
    const pct     = total > 0 ? Math.round((pending.length / total) * 100) : 0;

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│          🕐 PENDING TASK COUNTER          │");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  Pending Tasks  : ${String(pending.length).padEnd(22)}│`);
    console.log(`│  Total Tasks    : ${String(total).padEnd(22)}│`);
    console.log(`│  % of Total     : ${String(pct + "%").padEnd(22)}│`);
    console.log("├─────────────────────────────────────────┤");

    if (pending.length === 0) {
      console.log("│  🎊 All tasks are completed!              │");
    } else {
      pending.forEach((t) => {
        const badge = t.priority === "high"   ? "🔴"
                    : t.priority === "low"    ? "🟢"
                    : "🟡";
        const line  = `${badge} [${t.id}] ${t.title}`.slice(0, 40).padEnd(40);
        console.log(`│  ${line} │`);
      });
    }

    console.log("└─────────────────────────────────────────┘\n");

    return pending.length;
  }

  // Count and display only completed tasks
  completedCount() {
    const completed = this.tasks.filter((t) => t.completed);
    const total     = this.tasks.length;
    const pct       = total > 0 ? Math.round((completed.length / total) * 100) : 0;

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│         ✅ COMPLETED TASK COUNTER         │");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  Completed Tasks : ${String(completed.length).padEnd(21)}│`);
    console.log(`│  Total Tasks     : ${String(total).padEnd(21)}│`);
    console.log(`│  % of Total      : ${String(pct + "%").padEnd(21)}│`);
    console.log("├─────────────────────────────────────────┤");

    if (completed.length === 0) {
      console.log("│  🕐 No tasks completed yet.               │");
    } else {
      completed.forEach((t) => {
        const badge = t.priority === "high" ? "🔴"
                    : t.priority === "low"  ? "🟢"
                    : "🟡";
        const completedAt = t.completedAt ? `  ✔ ${t.completedAt}` : "";
        const titleLine   = `${badge} [${t.id}] ${t.title}`.slice(0, 40).padEnd(40);
        const timeLine    = completedAt.slice(0, 40).padEnd(40);
        console.log(`│  ${titleLine} │`);
        if (completedAt) console.log(`│    ${timeLine}│`);
      });
    }

    console.log("└─────────────────────────────────────────┘\n");

    return completed.length;
  }

  // Update the priority of an existing task by ID
  updatePriority(id, newPriority) {
    const validPriorities = ["low", "normal", "high"];

    if (!validPriorities.includes(newPriority)) {
      console.log(`❌ Invalid priority "${newPriority}". Use "low", "normal", or "high".`);
      return false;
    }

    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return false;
    }

    if (task.priority === newPriority) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already set to "${newPriority}" priority.`);
      return false;
    }

    const oldPriority = task.priority;
    task.priority = newPriority;

    const badge = newPriority === "high" ? "🔴" : newPriority === "low" ? "🟢" : "🟡";
    console.log(`${badge} Priority updated for [${task.id}] "${task.title}"`);
    console.log(`   Before : ${oldPriority.toUpperCase()}`);
    console.log(`   After  : ${newPriority.toUpperCase()}`);

    return true;
  }

  // Show all tasks grouped by priority level
  showByPriority() {
    const high   = this.tasks.filter((t) => t.priority === "high");
    const normal = this.tasks.filter((t) => t.priority === "normal");
    const low    = this.tasks.filter((t) => t.priority === "low");

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║          🎯 TASKS BY PRIORITY             ║");
    console.log("╠══════════════════════════════════════════╣");

    const printGroup = (label, badge, tasks) => {
      console.log(`║ ${badge} ${label} (${tasks.length})`.padEnd(43) + "║");
      if (tasks.length === 0) {
        console.log("║    — none —                              ║");
      } else {
        tasks.forEach((t) => {
          const status = t.completed ? "✔" : "○";
          const line   = `  ${status} [${t.id}] ${t.title}`.slice(0, 41).padEnd(41);
          console.log(`║ ${line}║`);
        });
      }
      console.log("╠══════════════════════════════════════════╣");
    };

    printGroup("HIGH PRIORITY",   "🔴", high);
    printGroup("NORMAL PRIORITY", "🟡", normal);
    printGroup("LOW PRIORITY",    "🟢", low);

    console.log(`║  Total: ${this.tasks.length}`.padEnd(43) + "║");
    console.log("╚══════════════════════════════════════════╝\n");
  }

  // Set or update a task's category
  setCategory(id, category) {
    if (!category || category.trim() === "") {
      console.log("❌ Category cannot be empty.");
      return false;
    }

    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return false;
    }

    const oldCategory = task.category || "Uncategorized";
    task.category = category.trim();

    console.log(`🏷️  Category set for [${task.id}] "${task.title}"`);
    console.log(`   Before : ${oldCategory}`);
    console.log(`   After  : ${task.category}`);

    return true;
  }

  // Get the category of a specific task
  getCategory(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return null;
    }

    const category = task.category || "Uncategorized";
    console.log(`🏷️  [${task.id}] "${task.title}" → Category: ${category}`);
    return category;
  }

  // Show all tasks grouped by category
  showByCategory() {
    const categoryMap = {};

    this.tasks.forEach((t) => {
      const cat = t.category || "Uncategorized";
      if (!categoryMap[cat]) categoryMap[cat] = [];
      categoryMap[cat].push(t);
    });

    const categories = Object.keys(categoryMap).sort();

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║          🏷️  TASKS BY CATEGORY            ║");
    console.log("╠══════════════════════════════════════════╣");

    if (categories.length === 0) {
      console.log("║  No tasks available.                     ║");
    } else {
      categories.forEach((cat) => {
        const tasks = categoryMap[cat];
        console.log(`║ 📂 ${cat} (${tasks.length})`.padEnd(43) + "║");
        tasks.forEach((t) => {
          const status = t.completed ? "✔" : "○";
          const badge  = t.priority === "high" ? "🔴"
                       : t.priority === "low"  ? "🟢" : "🟡";
          const line   = `  ${status} ${badge} [${t.id}] ${t.title}`.slice(0, 40).padEnd(40);
          console.log(`║ ${line}║`);
        });
        console.log("╠══════════════════════════════════════════╣");
      });
    }

    console.log(`║  Total: ${this.tasks.length}  |  Categories: ${categories.length}`.padEnd(43) + "║");
    console.log("╚══════════════════════════════════════════╝\n");
  }

  // Search tasks by keyword — matches title, description, or category
  searchTask(keyword) {
    if (!keyword || keyword.trim() === "") {
      console.log("❌ Please provide a search keyword.");
      return [];
    }

    const query   = keyword.trim().toLowerCase();
    const results = this.tasks.filter((t) =>
      t.title.toLowerCase().includes(query)       ||
      (t.description  && t.description.toLowerCase().includes(query))  ||
      (t.category     && t.category.toLowerCase().includes(query))
    );

    console.log(`\n🔎 Search results for: "${keyword}"`);
    console.log("─".repeat(43));

    if (results.length === 0) {
      console.log("  No tasks matched your search.");
    } else {
      results.forEach((t) => {
        const status   = t.completed ? "✔ Done  " : "○ Pending";
        const badge    = t.priority === "high" ? "🔴" : t.priority === "low" ? "🟢" : "🟡";
        const category = t.category || "Uncategorized";
        console.log(`  [${t.id}] ${badge} ${status} — ${t.title}`);
        console.log(`       📄 ${t.description}`);
        console.log(`       🏷️  ${category}  |  Created: ${t.createdAt}`);
      });
    }

    console.log("─".repeat(43));
    console.log(`  ${results.length} result(s) found.\n`);

    return results;
  }

  // Edit any field(s) of an existing task by ID
  editTask(id, updates) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return false;
    }

    if (!updates || typeof updates !== "object" || Object.keys(updates).length === 0) {
      console.log("❌ Provide an object with at least one field to update.");
      return false;
    }

    const validFields    = ["title", "description", "priority", "category"];
    const validPriorities = ["low", "normal", "high"];
    const applied        = [];
    const skipped        = [];

    validFields.forEach((field) => {
      if (!(field in updates)) return;

      const newVal = updates[field];

      // Validate
      if (typeof newVal !== "string" || newVal.trim() === "") {
        skipped.push(`${field} (empty value)`);
        return;
      }
      if (field === "priority" && !validPriorities.includes(newVal.trim())) {
        skipped.push(`priority ("${newVal}" is invalid — use low/normal/high)`);
        return;
      }

      const oldVal   = task[field] || "—";
      task[field]    = newVal.trim();
      applied.push({ field, oldVal, newVal: task[field] });
    });

    // Reject unknown fields
    Object.keys(updates).forEach((key) => {
      if (!validFields.includes(key)) skipped.push(`${key} (unknown field)`);
    });

    if (applied.length === 0) {
      console.log(`⚠️  No changes applied to task [${id}].`);
      skipped.forEach((s) => console.log(`   ⛔ Skipped: ${s}`));
      return false;
    }

    console.log(`\n✏️  Task [${task.id}] "${task.title}" updated:`);
    applied.forEach(({ field, oldVal, newVal }) => {
      console.log(`   ${field.padEnd(12)}: "${oldVal}"  →  "${newVal}"`);
    });
    if (skipped.length > 0) {
      skipped.forEach((s) => console.log(`   ⛔ Skipped : ${s}`));
    }

    return true;
  }

  // Get the creation date of a specific task by ID
  getCreationDate(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      console.log(`❌ No task found with ID: ${id}`);
      return null;
    }

    console.log(`\n📅 Creation Date for Task [${task.id}]`);
    console.log(`   Title      : ${task.title}`);
    console.log(`   Created at : ${task.createdAt}`);

    return task.createdAt;
  }

  // Show all tasks sorted by creation date (oldest first by default)
  showCreationDates(order = "asc") {
    if (this.tasks.length === 0) {
      console.log("⚠️  No tasks to display.");
      return;
    }

    const sorted = [...this.tasks].sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return order === "desc" ? dateB - dateA : dateA - dateB;
    });

    const label = order === "desc" ? "Newest First" : "Oldest First";
    console.log(`\n┌─────────────────────────────────────────┐`);
    console.log(`│       📅 TASKS BY CREATION DATE           │`);
    console.log(`│       (${label.padEnd(32)}│`);
    console.log(`├─────────────────────────────────────────┤`);

    sorted.forEach((t, i) => {
      const status = t.completed ? "✔" : "○";
      const badge  = t.priority === "high" ? "🔴" : t.priority === "low" ? "🟢" : "🟡";
      const num    = `${i + 1}.`.padEnd(3);
      console.log(`│  ${num} ${badge} ${status} [${t.id}] ${t.title.slice(0, 22).padEnd(22)} │`);
      console.log(`│       📅 ${t.createdAt.padEnd(31)} │`);
    });

    console.log(`└─────────────────────────────────────────┘\n`);
  }

  // Sort tasks by a given field and display the result
  // sortBy: "title" | "priority" | "status" | "category" | "date"
  // order:  "asc" | "desc"
  sortTasks(sortBy = "date", order = "asc") {
    const validFields = ["title", "priority", "status", "category", "date"];
    if (!validFields.includes(sortBy)) {
      console.log(`❌ Invalid sort field "${sortBy}". Use: ${validFields.join(", ")}.`);
      return;
    }

    const priorityRank = { high: 1, normal: 2, low: 3 };

    const sorted = [...this.tasks].sort((a, b) => {
      let valA, valB;

      switch (sortBy) {
        case "title":
          valA = a.title.toLowerCase();
          valB = b.title.toLowerCase();
          break;
        case "priority":
          valA = priorityRank[a.priority] ?? 2;
          valB = priorityRank[b.priority] ?? 2;
          break;
        case "status":
          // completed (true=1) vs pending (false=0)
          valA = a.completed ? 1 : 0;
          valB = b.completed ? 1 : 0;
          break;
        case "category":
          valA = (a.category || "Uncategorized").toLowerCase();
          valB = (b.category || "Uncategorized").toLowerCase();
          break;
        case "date":
        default:
          valA = new Date(a.createdAt);
          valB = new Date(b.createdAt);
          break;
      }

      if (valA < valB) return order === "asc" ? -1 :  1;
      if (valA > valB) return order === "asc" ?  1 : -1;
      return 0;
    });

    const sortLabel = `${sortBy.toUpperCase()} (${order === "asc" ? "A→Z / Low→High" : "Z→A / High→Low"})`;

    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║          🔀 SORTED TASKS                  ║`);
    console.log(`║  By: ${sortLabel.slice(0, 37).padEnd(37)}║`);
    console.log(`╠══════════════════════════════════════════╣`);

    sorted.forEach((t, i) => {
      const num      = `${i + 1}.`.padEnd(3);
      const status   = t.completed ? "✔" : "○";
      const badge    = t.priority === "high" ? "🔴" : t.priority === "low" ? "🟢" : "🟡";
      const category = (t.category || "Uncategorized").slice(0, 12).padEnd(12);
      const title    = t.title.slice(0, 20).padEnd(20);
      console.log(`║  ${num} ${badge} ${status} ${title} [${category}] ║`);
    });

    console.log(`╠══════════════════════════════════════════╣`);
    console.log(`║  Total: ${sorted.length}`.padEnd(43) + `║`);
    console.log(`╚══════════════════════════════════════════╝\n`);

    return sorted;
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

// =============================================
//      COMPLETION STATUS DEMO
// =============================================

console.log("📊 Testing completion status...\n");

// Check status of individual tasks
myList.getStatus(1);   // already completed
myList.getStatus(4);   // pending
myList.getStatus(99);  // non-existent

// Change statuses
myList.setStatus(4,  "completed");   // mark pending → completed
myList.setStatus(1,  "pending");     // revert completed → pending
myList.setStatus(5,  "completed");   // mark another as completed
myList.setStatus(5,  "completed");   // already completed — should warn
myList.setStatus(3,  "invalid");     // bad status — should error

// Full summary
myList.statusSummary();

// =============================================
//      COMPLETE TASK FUNCTION DEMO
// =============================================

console.log("🎯 Testing completeTask, uncompleteTask, completeMultiple...\n");

// Complete a single task
myList.completeTask(7);

// Try completing an already-completed task
myList.completeTask(3);

// Try completing a non-existent task
myList.completeTask(99);

// Revert a completed task back to pending
myList.uncompleteTask(6);

// Try reverting a task that is already pending
myList.uncompleteTask(9);

// Complete multiple tasks at once
myList.completeMultiple([8, 9, 11]);

// Final status summary
myList.statusSummary();

// =============================================
//        DELETE TASK DEMO
// =============================================

console.log("🗑️  Testing delete functions...\n");

// Delete a single task
myList.deleteTask(10);

// Try deleting a non-existent task
myList.deleteTask(99);

// Delete multiple tasks at once
myList.deleteMultiple([8, 9]);

// Show list before clearing completed
myList.showAll();

// Clear all completed tasks
myList.clearCompleted();

// Final list after cleanup
myList.showAll();

// =============================================
//        TASK COUNTER DEMO
// =============================================

console.log("🔢 Task Counter...\n");

// Count at the start (after all previous operations)
myList.countTasks();

// Add a few more tasks and count again
myList.addTask(myList.createTask("Deploy app",      "Push to production server", "high"));
myList.addTask(myList.createTask("Write tests",     "Unit tests for login flow",  "normal"));
myList.addTask(myList.createTask("Update README",   "Add setup instructions",     "low"));

console.log("\nAfter adding 3 more tasks:");
myList.countTasks();

// Complete one and count again
myList.completeTask(myList.tasks[myList.tasks.length - 3].id);
console.log("After completing one task:");
myList.countTasks();

// =============================================
//      PENDING TASK COUNTER DEMO
// =============================================

console.log("🕐 Pending Task Counter...\n");

// Show all pending tasks with priority badges
myList.pendingCount();

// Complete a task and recheck
myList.completeTask(myList.tasks.find((t) => !t.completed).id);
console.log("After completing one more task:");
myList.pendingCount();

// =============================================
//      COMPLETED TASK COUNTER DEMO
// =============================================

console.log("✅ Completed Task Counter...\n");

// Show all completed tasks with timestamps
myList.completedCount();

// Complete another task and recheck
myList.completeTask(myList.tasks.find((t) => !t.completed).id);
console.log("After completing one more task:");
myList.completedCount();

// =============================================
//        TASK PRIORITY DEMO
// =============================================

console.log("🎯 Testing task priority functions...\n");

// View tasks grouped by priority
myList.showByPriority();

// Update priorities
myList.updatePriority(6,  "high");     // normal → high
myList.updatePriority(13, "low");      // normal → low
myList.updatePriority(14, "high");     // low → high
myList.updatePriority(13, "low");      // already low — should warn
myList.updatePriority(99, "high");     // non-existent — should error
myList.updatePriority(6,  "extreme"); // invalid value — should error

// View updated priority grouping
console.log("\nAfter priority updates:");
myList.showByPriority();

// =============================================
//        TASK CATEGORIES DEMO
// =============================================

console.log("🏷️  Testing task categories...\n");

// Assign categories to existing tasks
myList.setCategory(1,  "Groceries");
myList.setCategory(6,  "Entertainment");
myList.setCategory(12, "Work");
myList.setCategory(13, "Work");
myList.setCategory(14, "Work");

// Get category of a specific task
myList.getCategory(12);
myList.getCategory(99);  // non-existent

// Try setting an empty category
myList.setCategory(1, "");

// View all tasks grouped by category
myList.showByCategory();

// Update a category
myList.setCategory(6, "Personal");
console.log("After updating category for task 6:");
myList.showByCategory();

// =============================================
//        TASK SEARCH DEMO
// =============================================

console.log("🔎 Testing task search...\n");

// Search by title keyword
myList.searchTask("app");

// Search by description keyword
myList.searchTask("test");

// Search by category
myList.searchTask("work");

// Search with no match
myList.searchTask("vacation");

// Search with empty string (should error)
myList.searchTask("");

// =============================================
//        EDIT TASK DEMO
// =============================================

console.log("✏️  Testing editTask...\n");

// Edit a single field
myList.editTask(14, { title: "Update Docs" });

// Edit multiple fields at once
myList.editTask(13, {
  title:       "Write Unit Tests",
  description: "Cover auth and payment flows",
  priority:    "high",
  category:    "QA",
});

// Try an invalid priority
myList.editTask(13, { priority: "urgent" });

// Try an unknown field
myList.editTask(13, { deadline: "2026-12-31" });

// Try editing a non-existent task
myList.editTask(99, { title: "Ghost task" });

// Confirm changes
myList.identifyTask(13);
myList.identifyTask(14);

// =============================================
//        CREATION DATE DEMO
// =============================================

console.log("📅 Testing creation date functions...\n");

// Get creation date of specific tasks
myList.getCreationDate(1);
myList.getCreationDate(13);
myList.getCreationDate(99);  // non-existent

// Show all tasks sorted by creation date oldest first
myList.showCreationDates();

// Show newest first
myList.showCreationDates("desc");

// =============================================
//        TASK SORTING DEMO
// =============================================

console.log("🔀 Testing task sorting...\n");

// Sort by title A→Z
myList.sortTasks("title", "asc");

// Sort by priority (high → normal → low)
myList.sortTasks("priority", "asc");

// Sort by status (pending first)
myList.sortTasks("status", "asc");

// Sort by category A→Z
myList.sortTasks("category", "asc");

// Sort by date newest first
myList.sortTasks("date", "desc");

// Invalid sort field
myList.sortTasks("deadline");

// =============================================
//        INPUT VALIDATION DEMO
// =============================================

console.log("⛔ Testing input validation...\n");

// Valid input — should pass
console.log("✅ Valid inputs:");
myList.validateInput({ title: "Buy milk", description: "Whole milk", priority: "low", category: "Groceries" });

// Missing / empty title
console.log("\n❌ Empty title:");
myList.validateInput({ title: "" });

// Title too long (101 chars)
console.log("\n❌ Title too long:");
myList.validateInput({ title: "A".repeat(101) });

// Invalid priority
console.log("\n❌ Invalid priority:");
myList.validateInput({ title: "Test task", priority: "critical" });

// Invalid status
console.log("\n❌ Invalid status:");
myList.validateInput({ status: "done" });

// Invalid id
console.log("\n❌ Invalid id:");
myList.validateInput({ id: -5 });

// Multiple errors at once
console.log("\n❌ Multiple errors:");
myList.validateInput({ title: "", priority: "urgent", category: "", id: 0 });

// createTask blocked by validation
console.log("\n❌ createTask with bad input:");
myList.createTask("", "Some desc", "mega");

// addTask blocked by validation
console.log("\n❌ addTask with empty string:");
myList.addTask("");
