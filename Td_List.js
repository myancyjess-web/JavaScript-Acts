// =============================================================================
//  Td_List.js — Simple To-Do List in JavaScript
//  Author : Yancy Jess Martinez | BSIT 3A
//  Features: create · add · edit · delete · complete · search · sort · filter
// =============================================================================

// ─── Constants ────────────────────────────────────────────────────────────────
const PRIORITIES  = ["low", "normal", "high"];
const STATUSES    = ["completed", "pending"];
const PRIORITY_BADGE = { high: "🔴", normal: "🟡", low: "🟢" };
const PRIORITY_RANK  = { high: 1, normal: 2, low: 3 };

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns the priority badge emoji for a task. */
function badge(task) {
  return PRIORITY_BADGE[task.priority] ?? "🟡";
}

/** Returns "✔ Done  " or "○ Pending" for display. */
function statusLabel(task) {
  return task.completed ? "✔ Done  " : "○ Pending";
}

/** Finds a task by id; logs an error and returns null if missing. */
function findTask(tasks, id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) console.log(`❌ No task found with ID: ${id}`);
  return task ?? null;
}

// ─── ToDoList class ───────────────────────────────────────────────────────────
class ToDoList {
  constructor() {
    this.tasks  = [];
    this.nextId = 1;
  }

  // ── 1. Input Validation ────────────────────────────────────────────────────
  /**
   * Validates a plain-object of task fields.
   * Only checks keys that are present in `data`.
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validateInput(data) {
    const errors = [];

    if ("title" in data) {
      if (typeof data.title !== "string" || data.title.trim() === "")
        errors.push("title: must be a non-empty string.");
      else if (data.title.trim().length > 100)
        errors.push("title: must be 100 characters or fewer.");
    }

    if ("description" in data) {
      if (typeof data.description !== "string")
        errors.push("description: must be a string.");
      else if (data.description.trim().length > 300)
        errors.push("description: must be 300 characters or fewer.");
    }

    if ("priority" in data && !PRIORITIES.includes(data.priority))
      errors.push(`priority: "${data.priority}" is invalid. Use: ${PRIORITIES.join(", ")}.`);

    if ("category" in data) {
      if (typeof data.category !== "string" || data.category.trim() === "")
        errors.push("category: must be a non-empty string.");
      else if (data.category.trim().length > 50)
        errors.push("category: must be 50 characters or fewer.");
    }

    if ("status" in data && !STATUSES.includes(data.status))
      errors.push(`status: "${data.status}" is invalid. Use: ${STATUSES.join(", ")}.`);

    if ("id" in data && (!Number.isInteger(data.id) || data.id < 1))
      errors.push("id: must be a positive integer.");

    if (errors.length > 0) {
      console.log(`\n⛔ Validation failed (${errors.length} error${errors.length > 1 ? "s" : ""}):`);
      errors.forEach((e) => console.log(`   ❌ ${e}`));
    }

    return { valid: errors.length === 0, errors };
  }

  // ── 2. Task Creation ───────────────────────────────────────────────────────
  /**
   * Builds and returns a task object without adding it to the list.
   * Use addTask() to push it in.
   */
  createTask(title, description = "No description", priority = "normal") {
    const { valid } = this.validateInput({ title, description, priority });
    if (!valid) return null;

    const task = {
      id:          this.nextId++,
      title:       title.trim(),
      description: description.trim(),
      priority,
      category:    null,
      completed:   false,
      completedAt: null,
      createdAt:   new Date().toLocaleString(),
    };

    console.log(`🛠️  Task created  : [${task.id}] "${task.title}" | ${priority.toUpperCase()}`);
    return task;
  }

  /**
   * Adds a task to the list.
   * Accepts either a title string (shortcut) or a task object from createTask().
   */
  addTask(input) {
    let task;

    if (typeof input === "string") {
      const { valid } = this.validateInput({ title: input });
      if (!valid) return;
      task = {
        id:          this.nextId++,
        title:       input.trim(),
        description: "No description",
        priority:    "normal",
        category:    null,
        completed:   false,
        completedAt: null,
        createdAt:   new Date().toLocaleString(),
      };
    } else if (input && typeof input === "object" && "id" in input) {
      task = input;
    } else {
      console.log("❌ addTask() requires a title string or a task object from createTask().");
      return;
    }

    this.tasks.push(task);
    console.log(`✅ Task added     : [${task.id}] "${task.title}"`);
  }

  // ── 3. Edit Task ───────────────────────────────────────────────────────────
  /**
   * Updates one or more fields on an existing task.
   * Accepts: title, description, priority, category.
   */
  editTask(id, updates) {
    const task = findTask(this.tasks, id);
    if (!task) return false;

    if (!updates || typeof updates !== "object" || Object.keys(updates).length === 0) {
      console.log("❌ Provide an object with at least one field to update.");
      return false;
    }

    const editable = ["title", "description", "priority", "category"];
    const applied  = [];
    const skipped  = [];

    editable.forEach((field) => {
      if (!(field in updates)) return;
      const val = updates[field];
      if (typeof val !== "string" || val.trim() === "") {
        skipped.push(`${field} (empty value)`);
        return;
      }
      if (field === "priority" && !PRIORITIES.includes(val.trim())) {
        skipped.push(`priority ("${val}" is invalid — use ${PRIORITIES.join("/")}).`);
        return;
      }
      const old  = task[field] ?? "—";
      task[field] = val.trim();
      applied.push({ field, old, now: task[field] });
    });

    Object.keys(updates).forEach((k) => {
      if (!editable.includes(k)) skipped.push(`${k} (unknown field)`);
    });

    if (applied.length === 0) {
      console.log(`⚠️  No changes applied to task [${id}].`);
      skipped.forEach((s) => console.log(`   ⛔ Skipped: ${s}`));
      return false;
    }

    console.log(`\n✏️  Task [${task.id}] edited:`);
    applied.forEach(({ field, old, now }) =>
      console.log(`   ${field.padEnd(12)}: "${old}"  →  "${now}"`)
    );
    skipped.forEach((s) => console.log(`   ⛔ Skipped : ${s}`));

    return true;
  }

  // ── 4. Delete Tasks ────────────────────────────────────────────────────────
  /** Removes a single task by ID. */
  deleteTask(id) {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) { console.log(`❌ Cannot delete: no task with ID ${id}.`); return false; }

    const [del] = this.tasks.splice(idx, 1);
    console.log(`🗑️  Deleted [${del.id}] "${del.title}" | ${statusLabel(del).trim()} | ${(del.priority).toUpperCase()}`);
    return true;
  }

  /** Removes multiple tasks by an array of IDs. */
  deleteMultiple(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      console.log("❌ Provide a non-empty array of IDs.");
      return;
    }
    console.log(`\n🗑️  Deleting ${ids.length} task(s)...`);
    const count = ids.filter((id) => this.deleteTask(id)).length;
    console.log(`✅ ${count}/${ids.length} deleted.\n`);
  }

  /** Removes all completed tasks at once. */
  clearCompleted() {
    const done = this.tasks.filter((t) => t.completed);
    if (done.length === 0) { console.log("⚠️  No completed tasks to clear."); return; }
    this.tasks = this.tasks.filter((t) => !t.completed);
    console.log(`\n🧹 Cleared ${done.length} completed task(s). ${this.tasks.length} remaining.\n`);
  }

  /** Alias kept for compatibility. */
  removeTask(id) { return this.deleteTask(id); }

  // ── 5. Complete / Uncomplete ───────────────────────────────────────────────
  /** Marks a single task as completed. */
  completeTask(id) {
    const task = findTask(this.tasks, id);
    if (!task) return false;
    if (task.completed) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already completed (${task.completedAt}).`);
      return false;
    }
    task.completed   = true;
    task.completedAt = new Date().toLocaleString();
    console.log(`🎉 Completed [${task.id}] "${task.title}" at ${task.completedAt}`);
    return true;
  }

  /** Reverts a completed task back to pending. */
  uncompleteTask(id) {
    const task = findTask(this.tasks, id);
    if (!task) return false;
    if (!task.completed) {
      console.log(`⚠️  Task [${task.id}] "${task.title}" is already pending.`);
      return false;
    }
    const was = task.completedAt;
    task.completed   = false;
    task.completedAt = null;
    console.log(`🔄 Reverted [${task.id}] "${task.title}" (was completed ${was}).`);
    return true;
  }

  /** Marks multiple tasks as completed in one call. */
  completeMultiple(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      console.log("❌ Provide a non-empty array of IDs.");
      return;
    }
    console.log(`\n🎯 Completing ${ids.length} task(s)...`);
    const count = ids.filter((id) => this.completeTask(id)).length;
    console.log(`✅ ${count}/${ids.length} marked completed.\n`);
  }

  // ── 6. Status ──────────────────────────────────────────────────────────────
  /** Sets a task's status to "completed" or "pending". */
  setStatus(id, status) {
    if (!STATUSES.includes(status)) {
      console.log(`❌ Invalid status "${status}". Use: ${STATUSES.join(", ")}.`);
      return false;
    }
    const task = findTask(this.tasks, id);
    if (!task) return false;

    const nowCompleted = status === "completed";
    if (task.completed === nowCompleted) {
      console.log(`⚠️  Task [${task.id}] is already ${status}.`);
      return false;
    }
    task.completed   = nowCompleted;
    task.completedAt = nowCompleted ? new Date().toLocaleString() : null;
    console.log(`${nowCompleted ? "✅" : "🔄"} [${task.id}] "${task.title}" → ${status}`);
    return true;
  }

  /** Prints the status of a single task. */
  getStatus(id) {
    const task = findTask(this.tasks, id);
    if (!task) return null;
    console.log(`\n${task.completed ? "✅" : "🕐"} [${task.id}] "${task.title}" — ${statusLabel(task).trim()}`);
    if (task.completedAt) console.log(`   Completed at : ${task.completedAt}`);
    console.log(`   Created at  : ${task.createdAt}`);
    return task.completed;
  }

  // ── 7. Description ─────────────────────────────────────────────────────────
  /** Updates the description of a task. */
  updateDescription(id, newDescription) {
    if (!newDescription || newDescription.trim() === "") {
      console.log("❌ Description cannot be empty.");
      return false;
    }
    const task = findTask(this.tasks, id);
    if (!task) return false;
    const old = task.description;
    task.description = newDescription.trim();
    console.log(`📝 [${task.id}] "${task.title}" description updated.`);
    console.log(`   Before : ${old}`);
    console.log(`   After  : ${task.description}`);
    return true;
  }

  // ── 8. Priority ────────────────────────────────────────────────────────────
  /** Changes a task's priority. */
  updatePriority(id, newPriority) {
    if (!PRIORITIES.includes(newPriority)) {
      console.log(`❌ Invalid priority "${newPriority}". Use: ${PRIORITIES.join(", ")}.`);
      return false;
    }
    const task = findTask(this.tasks, id);
    if (!task) return false;
    if (task.priority === newPriority) {
      console.log(`⚠️  Task [${task.id}] is already "${newPriority}".`);
      return false;
    }
    const old = task.priority;
    task.priority = newPriority;
    console.log(`${badge(task)} Priority [${task.id}] "${task.title}": ${old.toUpperCase()} → ${newPriority.toUpperCase()}`);
    return true;
  }

  // ── 9. Category ────────────────────────────────────────────────────────────
  /** Sets or updates a task's category. */
  setCategory(id, category) {
    const { valid } = this.validateInput({ category });
    if (!valid) return false;
    const task = findTask(this.tasks, id);
    if (!task) return false;
    const old = task.category ?? "Uncategorized";
    task.category = category.trim();
    console.log(`🏷️  [${task.id}] "${task.title}": "${old}" → "${task.category}"`);
    return true;
  }

  /** Returns the category of a task. */
  getCategory(id) {
    const task = findTask(this.tasks, id);
    if (!task) return null;
    const cat = task.category ?? "Uncategorized";
    console.log(`🏷️  [${task.id}] "${task.title}" → ${cat}`);
    return cat;
  }

  // ── 10. Creation Date ──────────────────────────────────────────────────────
  /** Prints the creation date of a single task. */
  getCreationDate(id) {
    const task = findTask(this.tasks, id);
    if (!task) return null;
    console.log(`📅 [${task.id}] "${task.title}" — Created: ${task.createdAt}`);
    return task.createdAt;
  }

  // ── 11. Task Identification ────────────────────────────────────────────────
  /** Prints a full profile card for a task. */
  identifyTask(id) {
    const task = findTask(this.tasks, id);
    if (!task) return null;

    const W = 41;
    const row = (label, value) =>
      console.log(`│  ${(label + " :").padEnd(13)} ${String(value).slice(0, W - 13).padEnd(W - 13)} │`);

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│           🔍 TASK IDENTIFICATION          │");
    console.log("├─────────────────────────────────────────┤");
    row("ID",          task.id);
    row("Title",       task.title);
    row("Status",      statusLabel(task).trim());
    row("Priority",    `${badge(task)} ${task.priority.toUpperCase()}`);
    row("Category",    task.category ?? "Uncategorized");
    row("Description", task.description ?? "—");
    row("Created",     task.createdAt);
    if (task.completedAt) row("Completed", task.completedAt);
    console.log("└─────────────────────────────────────────┘\n");

    return task;
  }

  // ── 12. Search ─────────────────────────────────────────────────────────────
  /** Case-insensitive search across title, description, and category. */
  searchTask(keyword) {
    if (!keyword || keyword.trim() === "") {
      console.log("❌ Please provide a search keyword.");
      return [];
    }
    const q = keyword.trim().toLowerCase();
    const results = this.tasks.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      (t.category    && t.category.toLowerCase().includes(q))
    );

    console.log(`\n🔎 "${keyword}" — ${results.length} result(s):`);
    console.log("─".repeat(43));
    results.forEach((t) => {
      console.log(`  ${badge(t)} [${t.id}] ${statusLabel(t)} — ${t.title}`);
      console.log(`       📄 ${t.description}  |  🏷️  ${t.category ?? "Uncategorized"}`);
    });
    if (results.length === 0) console.log("  No tasks matched.");
    console.log("─".repeat(43) + "\n");

    return results;
  }

  // ── 13. Sort ───────────────────────────────────────────────────────────────
  /**
   * Returns a sorted (non-mutating) copy of the task list and prints it.
   * sortBy: "title" | "priority" | "status" | "category" | "date"
   * order : "asc" | "desc"
   */
  sortTasks(sortBy = "date", order = "asc") {
    const valid = ["title", "priority", "status", "category", "date"];
    if (!valid.includes(sortBy)) {
      console.log(`❌ Invalid sort field "${sortBy}". Use: ${valid.join(", ")}.`);
      return [];
    }

    const sorted = [...this.tasks].sort((a, b) => {
      let va, vb;
      switch (sortBy) {
        case "title":    va = a.title.toLowerCase();              vb = b.title.toLowerCase();              break;
        case "priority": va = PRIORITY_RANK[a.priority] ?? 2;    vb = PRIORITY_RANK[b.priority] ?? 2;    break;
        case "status":   va = a.completed ? 1 : 0;               vb = b.completed ? 1 : 0;               break;
        case "category": va = (a.category ?? "z").toLowerCase(); vb = (b.category ?? "z").toLowerCase(); break;
        default:         va = new Date(a.createdAt);             vb = new Date(b.createdAt);             break;
      }
      if (va < vb) return order === "asc" ? -1 :  1;
      if (va > vb) return order === "asc" ?  1 : -1;
      return 0;
    });

    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║  🔀 SORTED BY: ${(sortBy.toUpperCase() + " (" + order + ")").padEnd(26)}║`);
    console.log(`╠══════════════════════════════════════════╣`);
    sorted.forEach((t, i) => {
      const cat = (t.category ?? "—").slice(0, 10).padEnd(10);
      const ttl = t.title.slice(0, 20).padEnd(20);
      console.log(`║  ${String(i + 1).padStart(2)}. ${badge(t)} ${t.completed ? "✔" : "○"} ${ttl} [${cat}] ║`);
    });
    console.log(`╠══════════════════════════════════════════╣`);
    console.log(`║  Total: ${sorted.length}`.padEnd(43) + `║`);
    console.log(`╚══════════════════════════════════════════╝\n`);

    return sorted;
  }

  // ── 14. Counters ───────────────────────────────────────────────────────────
  /** Returns and prints counts split by status and priority. */
  countTasks() {
    const total     = this.tasks.length;
    const completed = this.tasks.filter((t) =>  t.completed).length;
    const pending   = total - completed;
    const high      = this.tasks.filter((t) => t.priority === "high").length;
    const normal    = this.tasks.filter((t) => t.priority === "normal").length;
    const low       = this.tasks.filter((t) => t.priority === "low").length;
    const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;
    const bar       = "█".repeat(Math.round(pct / 5)) + "░".repeat(20 - Math.round(pct / 5));

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│            🔢 TASK COUNTER                │");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  Total     : ${String(total).padEnd(27)}│`);
    console.log(`│  ✔ Done    : ${String(completed).padEnd(27)}│`);
    console.log(`│  ○ Pending : ${String(pending).padEnd(27)}│`);
    console.log(`│  Progress  : [${bar}] ${pct}%`.padEnd(42) + "│");
    console.log("├─────────────────────────────────────────┤");
    console.log(`│  🔴 High   : ${String(high).padEnd(27)}│`);
    console.log(`│  🟡 Normal : ${String(normal).padEnd(27)}│`);
    console.log(`│  🟢 Low    : ${String(low).padEnd(27)}│`);
    console.log("└─────────────────────────────────────────┘\n");

    return { total, completed, pending, high, normal, low };
  }

  /** Returns and prints only the pending count with a task list. */
  pendingCount() {
    const tasks = this.tasks.filter((t) => !t.completed);
    const pct   = this.tasks.length > 0 ? Math.round((tasks.length / this.tasks.length) * 100) : 0;

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│          🕐 PENDING TASKS                 │");
    console.log(`│  ${tasks.length} pending  (${pct}% of total)`.padEnd(42) + "│");
    console.log("├─────────────────────────────────────────┤");
    if (tasks.length === 0) {
      console.log("│  🎊 All tasks are completed!              │");
    } else {
      tasks.forEach((t) => {
        const line = `${badge(t)} [${t.id}] ${t.title}`.slice(0, 40).padEnd(40);
        console.log(`│  ${line} │`);
      });
    }
    console.log("└─────────────────────────────────────────┘\n");
    return tasks.length;
  }

  /** Returns and prints only the completed count with timestamps. */
  completedCount() {
    const tasks = this.tasks.filter((t) => t.completed);
    const pct   = this.tasks.length > 0 ? Math.round((tasks.length / this.tasks.length) * 100) : 0;

    console.log("\n┌─────────────────────────────────────────┐");
    console.log("│         ✅ COMPLETED TASKS                │");
    console.log(`│  ${tasks.length} completed  (${pct}% of total)`.padEnd(42) + "│");
    console.log("├─────────────────────────────────────────┤");
    if (tasks.length === 0) {
      console.log("│  🕐 No completed tasks yet.               │");
    } else {
      tasks.forEach((t) => {
        const line = `${badge(t)} [${t.id}] ${t.title}`.slice(0, 40).padEnd(40);
        console.log(`│  ${line} │`);
        if (t.completedAt)
          console.log(`│    ✔ ${t.completedAt.padEnd(36)}│`);
      });
    }
    console.log("└─────────────────────────────────────────┘\n");
    return tasks.length;
  }

  // ── 15. Status Summary ─────────────────────────────────────────────────────
  /** Prints a full progress summary board. */
  statusSummary() {
    const done    = this.tasks.filter((t) =>  t.completed);
    const pending = this.tasks.filter((t) => !t.completed);
    const pct     = this.tasks.length > 0 ? Math.round((done.length / this.tasks.length) * 100) : 0;
    const bar     = "█".repeat(Math.round(pct / 5)) + "░".repeat(20 - Math.round(pct / 5));

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║         📊 COMPLETION STATUS SUMMARY      ║");
    console.log("╠══════════════════════════════════════════╣");
    console.log(`║  Total     : ${String(this.tasks.length).padEnd(28)}║`);
    console.log(`║  ✔ Done    : ${String(done.length).padEnd(28)}║`);
    console.log(`║  ○ Pending : ${String(pending.length).padEnd(28)}║`);
    console.log(`║  [${bar}] ${pct}%`.padEnd(43) + "║");
    console.log("╠══════════════════════════════════════════╣");
    if (done.length)    { console.log("║  ✅ COMPLETED:                            ║"); done.forEach((t)    => console.log(`║    [${t.id}] ${t.title}`.slice(0, 42).padEnd(42) + "║")); }
    if (pending.length) { console.log("║  🕐 PENDING:                              ║"); pending.forEach((t) => console.log(`║    [${t.id}] ${t.title}`.slice(0, 42).padEnd(42) + "║")); }
    console.log("╚══════════════════════════════════════════╝\n");
  }

  // ── 16. Display / Show ─────────────────────────────────────────────────────
  /** Shows a simple list of all tasks. */
  showAll() {
    console.log("\n========== TO-DO LIST ==========");
    if (this.tasks.length === 0) {
      console.log("  (empty)");
    } else {
      this.tasks.forEach((t) =>
        console.log(`  ${badge(t)} [${t.id}] ${statusLabel(t)} — ${t.title}`)
      );
    }
    console.log("================================\n");
  }

  /** Shows only pending tasks. */
  showPending() {
    const tasks = this.tasks.filter((t) => !t.completed);
    console.log("\n========= PENDING TASKS =========");
    tasks.length === 0
      ? console.log("  🎊 All done!")
      : tasks.forEach((t) => console.log(`  ${badge(t)} [${t.id}] ○ ${t.title}`));
    console.log("=================================\n");
  }

  /** Shows only completed tasks. */
  showCompleted() {
    const tasks = this.tasks.filter((t) => t.completed);
    console.log("\n======= COMPLETED TASKS =========");
    tasks.length === 0
      ? console.log("  🕐 None yet.")
      : tasks.forEach((t) => console.log(`  ${badge(t)} [${t.id}] ✔ ${t.title}`));
    console.log("=================================\n");
  }

  /** Shows a detailed display table of all tasks. */
  display() {
    const done    = this.tasks.filter((t) =>  t.completed).length;
    const pending = this.tasks.filter((t) => !t.completed).length;

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║           📝 TO-DO LIST DISPLAY           ║");
    console.log(`║  Total: ${this.tasks.length}  |  ✔ ${done}  |  ○ ${pending}`.padEnd(43) + "║");
    console.log("╠══════════════════════════════════════════╣");

    if (this.tasks.length === 0) {
      console.log("║  (no tasks)                              ║");
    } else {
      this.tasks.forEach((t) => {
        const id  = `[${t.id}]`.padEnd(5);
        const ttl = t.title.length > 18 ? t.title.slice(0, 16) + ".." : t.title.padEnd(18);
        const pri = `[${t.priority.toUpperCase()}]`.padEnd(8);
        const cat = (t.category ?? "—").slice(0, 10).padEnd(10);
        console.log(`║  ${id} ${badge(t)} ${statusLabel(t)} ${pri} ${ttl} ║`);
        console.log(`║       📄 ${(t.description ?? "").slice(0, 33).padEnd(33)} ║`);
        console.log(`║       🏷️  ${cat}  📅 ${t.createdAt.slice(0, 20)}  ║`);
        console.log("║  ─────────────────────────────────────── ║");
      });
    }
    console.log("╚══════════════════════════════════════════╝\n");
  }

  /** Shows tasks grouped by priority. */
  showByPriority() {
    const groups = { high: [], normal: [], low: [] };
    this.tasks.forEach((t) => { if (groups[t.priority]) groups[t.priority].push(t); });

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║          🎯 TASKS BY PRIORITY             ║");
    console.log("╠══════════════════════════════════════════╣");

    [["high","🔴","HIGH"],["normal","🟡","NORMAL"],["low","🟢","LOW"]].forEach(([key, ico, label]) => {
      console.log(`║ ${ico} ${label} (${groups[key].length})`.padEnd(43) + "║");
      groups[key].length === 0
        ? console.log("║    — none —                              ║")
        : groups[key].forEach((t) =>
            console.log(`║   ${t.completed ? "✔" : "○"} [${t.id}] ${t.title}`.slice(0, 42).padEnd(42) + "║")
          );
      console.log("╠══════════════════════════════════════════╣");
    });

    console.log(`║  Total: ${this.tasks.length}`.padEnd(43) + "║");
    console.log("╚══════════════════════════════════════════╝\n");
  }

  /** Shows tasks grouped by category. */
  showByCategory() {
    const map = {};
    this.tasks.forEach((t) => {
      const cat = t.category ?? "Uncategorized";
      (map[cat] = map[cat] ?? []).push(t);
    });
    const cats = Object.keys(map).sort();

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║          🏷️  TASKS BY CATEGORY            ║");
    console.log("╠══════════════════════════════════════════╣");
    cats.forEach((cat) => {
      console.log(`║ 📂 ${cat} (${map[cat].length})`.padEnd(43) + "║");
      map[cat].forEach((t) =>
        console.log(`║   ${t.completed ? "✔" : "○"} ${badge(t)} [${t.id}] ${t.title}`.slice(0, 42).padEnd(42) + "║")
      );
      console.log("╠══════════════════════════════════════════╣");
    });
    console.log(`║  Total: ${this.tasks.length}  |  Categories: ${cats.length}`.padEnd(43) + "║");
    console.log("╚══════════════════════════════════════════╝\n");
  }

  /** Shows all tasks sorted by creation date. */
  showCreationDates(order = "asc") {
    if (this.tasks.length === 0) { console.log("⚠️  No tasks to display."); return; }
    const sorted = [...this.tasks].sort((a, b) =>
      order === "desc"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt)
    );

    console.log(`\n┌─────────────────────────────────────────┐`);
    console.log(`│       📅 TASKS BY CREATION DATE (${order.toUpperCase()})     │`);
    console.log(`├─────────────────────────────────────────┤`);
    sorted.forEach((t, i) => {
      console.log(`│  ${String(i + 1).padStart(2)}. ${badge(t)} ${t.completed ? "✔" : "○"} [${t.id}] ${t.title.slice(0, 20).padEnd(20)} │`);
      console.log(`│       📅 ${t.createdAt.padEnd(31)} │`);
    });
    console.log(`└─────────────────────────────────────────┘\n`);
  }
}

// =============================================================================
//  TASK ARRAY — initial seed data
// =============================================================================
const taskArray = [
  { title: "Buy groceries",    description: "Pick up fruits, vegetables, and milk",           priority: "normal", category: "Groceries"     },
  { title: "Study JavaScript", description: "Finish the chapter on promises",                 priority: "high",   category: "Education"     },
  { title: "Go for a walk",    description: "30 min walk in the park",                        priority: "low",    category: "Health"        },
  { title: "Read a book",      description: "Read 20 pages of Clean Code",                    priority: "normal", category: "Education"     },
  { title: "Clean the house",  description: "Vacuum and mop all rooms",                       priority: "normal", category: "Home"          },
  { title: "Watch a tutorial", description: "Node.js REST API tutorial on YouTube",           priority: "low",    category: "Education"     },
  { title: "Call a friend",    description: "Catch up with John about weekend plans",         priority: "normal", category: "Personal"      },
  { title: "Deploy app",       description: "Push latest build to production server",         priority: "high",   category: "Work"          },
  { title: "Write unit tests", description: "Cover auth and payment flows",                   priority: "high",   category: "Work"          },
  { title: "Update README",    description: "Add setup and usage instructions to the README", priority: "low",    category: "Work"          },
];

// =============================================================================
//  DEMO — exercising every feature
// =============================================================================
const list = new ToDoList();

// ── Load seed tasks ──────────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  📋 LOADING TASKS");
console.log("═".repeat(50));
taskArray.forEach(({ title, description, priority, category }) => {
  const t = list.createTask(title, description, priority);
  if (t) { t.category = category; list.addTask(t); }
});

// ── Initial view ─────────────────────────────────────────────────────────────
list.showAll();
list.countTasks();

// ── Complete / uncomplete ────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  🎯 COMPLETING TASKS");
console.log("═".repeat(50));
list.completeTask(1);
list.completeTask(3);
list.completeTask(6);
list.completeMultiple([8, 9]);
list.uncompleteTask(3);        // revert one back

// ── Status checks ────────────────────────────────────────────────────────────
list.getStatus(1);
list.setStatus(2, "completed");
list.statusSummary();

// ── Pending / completed counters ─────────────────────────────────────────────
list.pendingCount();
list.completedCount();

// ── Edit tasks ───────────────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  ✏️  EDITING TASKS");
console.log("═".repeat(50));
list.editTask(4, { title: "Read Clean Code", priority: "high" });
list.updateDescription(5, "Deep clean — focus on kitchen and bathroom");
list.updatePriority(7, "high");

// ── Delete tasks ─────────────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  🗑️  DELETING TASKS");
console.log("═".repeat(50));
list.deleteTask(10);
list.clearCompleted();
list.showAll();

// ── Category & priority views ────────────────────────────────────────────────
list.showByCategory();
list.showByPriority();

// ── Search ───────────────────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  🔎 SEARCH");
console.log("═".repeat(50));
list.searchTask("work");
list.searchTask("health");
list.searchTask("vacation");   // no match

// ── Sort ─────────────────────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  🔀 SORTING");
console.log("═".repeat(50));
list.sortTasks("priority", "asc");
list.sortTasks("title",    "asc");
list.sortTasks("status",   "asc");

// ── Creation dates ───────────────────────────────────────────────────────────
list.showCreationDates("asc");

// ── Identify ─────────────────────────────────────────────────────────────────
list.identifyTask(1);
list.identifyTask(4);

// ── Full display ─────────────────────────────────────────────────────────────
list.display();

// ── Input validation demo ────────────────────────────────────────────────────
console.log("═".repeat(50));
console.log("  ⛔ INPUT VALIDATION");
console.log("═".repeat(50));
list.validateInput({ title: "Valid task", priority: "high", category: "Work" });
list.validateInput({ title: "" });
list.validateInput({ title: "A".repeat(101) });
list.validateInput({ priority: "critical" });
list.validateInput({ title: "", priority: "urgent", id: -1 });

// ── Final summary ────────────────────────────────────────────────────────────
list.countTasks();
