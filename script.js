// ============================================

// CalorieTrack — Application logic

// ============================================

// === DOM REFERENCES ===========================

const form = document.getElementById("calorietrack-form");

const budgetInput = document.getElementById("budget");

const addCategoryButton = document.getElementById("add-category");

const resetButton = document.getElementById("clear");

const output = document.getElementById("output");

const errorBox = document.getElementById("form-error");

const categoriesContainer = document.getElementById("categories-container");

// === CONSTANTS ================================

const STORAGE_KEY = "calorietrack-state";

const THEME_KEY = "calorietrack-theme";

const STATUS_LABELS = {
  surplus: "Excedente",

  deficit: "Déficit",

  balanced: "Equilibrado",
};

// === UTILITY: IDS =============================

// Genera un id único para categorías y entradas.

// Combina timestamp + random para evitar colisiones incluso en el mismo milisegundo.

function generateId(prefix) {
  const random = Math.random().toString(36).slice(2, 7);

  return `${prefix}-${Date.now()}-${random}`;
}

// === UTILITY: VALIDATION & PARSING ============

// Convierte un valor de input en un número de calorías válido.

// Devuelve NaN si el valor no es utilizable.

function parseCalories(rawValue) {
  if (rawValue === "" || rawValue == null) return 0;

  const num = Number(rawValue);

  if (!Number.isFinite(num) || num < 0) return NaN;

  return Math.floor(num);
}

// Determina el estado según el valor restante.

function getStatus(remaining) {
  if (remaining === 0) return "balanced";

  return remaining < 0 ? "surplus" : "deficit";
}

// === UI: ERROR HANDLING =======================

function showError(message) {
  if (!errorBox) return;

  errorBox.textContent = message;

  errorBox.classList.remove("hide");
}

function clearError() {
  if (!errorBox) return;

  errorBox.textContent = "";

  errorBox.classList.add("hide");
}

// === UI: CATEGORIES ===========================

// Una categoría es un fieldset con: nombre + botón eliminar + botón añadir entrada + entradas.

function createCategoryElement(categoryId, categoryName) {
  const fieldset = document.createElement("fieldset");

  fieldset.classList.add("category");

  fieldset.setAttribute("data-category-id", categoryId);

  fieldset.innerHTML = `

<div class="category-header">

<input

type="text"

class="category-name"

value="${categoryName}"

placeholder="Category name"

aria-label="Category name"

/>

<button type="button" class="delete-category" aria-label="Delete category" title="Delete category">✕</button>

</div>

<div class="input-container"></div>

<button type="button" class="add-entry">+ Add Entry</button>

`;

  // Eventos del fieldset recién creado

  const nameInput = fieldset.querySelector(".category-name");

  nameInput.addEventListener("input", () => saveState());

  const deleteBtn = fieldset.querySelector(".delete-category");

  deleteBtn.addEventListener("click", () => removeCategory(categoryId));

  const addEntryBtn = fieldset.querySelector(".add-entry");

  addEntryBtn.addEventListener("click", () => addEntry(categoryId));

  return fieldset;
}

function addCategory() {
  const categoryId = generateId("cat");

  const element = createCategoryElement(categoryId, "");

  categoriesContainer.appendChild(element);

  // Foco automático en el input del nombre para que el usuario escriba de una vez

  const nameInput = element.querySelector(".category-name");

  if (nameInput) nameInput.focus();

  saveState();
}

function removeCategory(categoryId) {
  const fieldset = document.querySelector(`[data-category-id="${categoryId}"]`);

  if (!fieldset) return;

  fieldset.remove();

  saveState();
}

// === UI: ENTRIES ==============================

// Una entrada es una fila con: nombre + calorías + botón eliminar.

function createEntryElement(categoryId, entryId, entryName, entryCalories) {
  const row = document.createElement("div");

  row.classList.add("entry-row");

  row.setAttribute("data-entry-id", entryId);

  row.innerHTML = `

<div class="entry-fields">

<label for="${entryId}-name">Name</label>

<input type="text" id="${entryId}-name" placeholder="Name" value="${entryName}" />

<label for="${entryId}-calories">Calories</label>

<input

type="number"

min="0"

id="${entryId}-calories"

placeholder="Calories"

value="${entryCalories}"

/>

</div>

<button type="button" class="delete-entry" aria-label="Delete entry" title="Delete entry">✕</button>

`;

  // Guardar al editar

  const nameInput = row.querySelector('input[type="text"]');

  const calInput = row.querySelector('input[type="number"]');

  nameInput.addEventListener("input", () => saveState());

  calInput.addEventListener("input", () => saveState());

  // Eliminar entrada

  const deleteBtn = row.querySelector(".delete-entry");

  deleteBtn.addEventListener("click", () => removeEntry(entryId));

  return row;
}

function addEntry(categoryId) {
  const container = document.querySelector(
    `[data-category-id="${categoryId}"] .input-container`,
  );

  if (!container) return;

  const entryId = generateId("entry");

  const entryEl = createEntryElement(categoryId, entryId, "", "");

  container.appendChild(entryEl);

  // Foco automático en el nombre

  const nameInput = entryEl.querySelector('input[type="text"]');

  if (nameInput) nameInput.focus();

  saveState();
}

function removeEntry(entryId) {
  const row = document.querySelector(`[data-entry-id="${entryId}"]`);

  if (!row) return;

  row.remove();

  saveState();
}

// === UI: COMPUTATION & OUTPUT =================

function sumCategoryCalories(fieldset) {
  if (!fieldset) return 0;

  const numberInputs = fieldset.querySelectorAll('input[type="number"]');

  let total = 0;

  for (const input of numberInputs) {
    const value = parseCalories(input.value);

    if (Number.isNaN(value)) {
      const labelEl = input.closest(".entry-fields")?.querySelector("label");

      const labelText = labelEl ? labelEl.textContent : "Una entrada";

      showError(`"${labelText}" contiene un valor no válido`);

      return null;
    }

    total += value;
  }

  return total;
}

function renderOutput({ status, value, budget, consumed, burned }) {
  const label = STATUS_LABELS[status];

  output.innerHTML = `

<span class="${status}">${value} Calorie ${label}</span>

<hr>

<p>${budget} Calories Budgeted</p>

<p>${consumed} Calories Consumed</p>

<p>${burned} Calories Burned</p>

`;
}

// Las categorías marcadas como ejercicio restan calorías en vez de sumar.

function isExerciseCategory(fieldset) {
  const nameInput = fieldset.querySelector(".category-name");

  if (!nameInput) return false;

  return nameInput.value.trim().toLowerCase() === "exercise";
}

function computeResults(e) {
  e.preventDefault();

  clearError();

  const budget = parseCalories(budgetInput.value);

  if (Number.isNaN(budget)) {
    showError("Ingresa un presupuesto diario válido");

    return;
  }

  const allFieldsets = document.querySelectorAll(".category");

  let consumed = 0;

  let burned = 0;

  for (const fieldset of allFieldsets) {
    const sum = sumCategoryCalories(fieldset);

    if (sum === null) return;

    if (isExerciseCategory(fieldset)) {
      burned += sum;
    } else {
      consumed += sum;
    }
  }

  const remaining = budget - consumed + burned;

  const status = getStatus(remaining);

  renderOutput({
    status,

    value: Math.abs(remaining),

    budget,

    consumed,

    burned,
  });

  output.classList.remove("hide");

  saveState();
}

// === UI: RESET ================================

function resetForm() {
  const inputContainers = Array.from(
    document.querySelectorAll(".input-container"),
  );

  for (const container of inputContainers) {
    container.innerHTML = "";
  }

  categoriesContainer.innerHTML = "";

  budgetInput.value = "";

  output.innerText = "";

  output.classList.add("hide");

  clearError();

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn("No se pudo limpiar localStorage:", e);
  }
}

// === PERSISTENCE: LOCALSTORAGE ================

// Lee el estado actual del DOM y lo devuelve como objeto plano.

function buildStateFromDOM() {
  const state = {
    budget: budgetInput.value,

    categories: [],
  };

  const fieldsets = document.querySelectorAll(".category");

  fieldsets.forEach((fieldset) => {
    const categoryId = fieldset.getAttribute("data-category-id");

    const nameInput = fieldset.querySelector(".category-name");

    const name = nameInput ? nameInput.value : "";

    const entries = [];

    const rows = fieldset.querySelectorAll(".entry-row");

    rows.forEach((row) => {
      const nameInput = row.querySelector('input[type="text"]');

      const calorieInput = row.querySelector('input[type="number"]');

      entries.push({
        name: nameInput ? nameInput.value : "",

        calories: calorieInput ? calorieInput.value : "",
      });
    });

    state.categories.push({
      id: categoryId,

      name,

      entries,
    });
  });

  return state;
}

function saveState() {
  try {
    const state = buildStateFromDOM();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("No se pudo guardar en localStorage:", e);
  }
}

function loadState() {
  let raw;

  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    console.warn("No se pudo leer localStorage:", e);

    return;
  }

  if (!raw) return;

  let state;

  try {
    state = JSON.parse(raw);
  } catch (e) {
    console.warn("Estado guardado corrupto, se ignora:", e);

    return;
  }

  // Compatibilidad: si el estado guardado usa el formato viejo con "entries"

  // por categoría fija, lo migramos al nuevo formato.

  if (state.entries && !state.categories) {
    state = migrateLegacyState(state);
  }

  if (state.budget) {
    budgetInput.value = state.budget;
  }

  if (!state.categories) return;

  state.categories.forEach((category) => {
    const element = createCategoryElement(category.id, category.name || "");

    categoriesContainer.appendChild(element);

    (category.entries || []).forEach((entry) => {
      const entryId = generateId("entry");

      const entryEl = createEntryElement(
        category.id,

        entryId,

        entry.name || "",

        entry.calories || "",
      );

      const container = element.querySelector(".input-container");

      if (container) container.appendChild(entryEl);
    });
  });
}

// Convierte el formato antiguo (5 categorías fijas) al nuevo formato dinámico.

function migrateLegacyState(oldState) {
  const legacyIds = [
    "cat-breakfast",

    "cat-lunch",

    "cat-dinner",

    "cat-snacks",

    "cat-exercise",
  ];

  const legacyNames = {
    "cat-breakfast": "Breakfast",

    "cat-lunch": "Lunch",

    "cat-dinner": "Dinner",

    "cat-snacks": "Snacks",

    "cat-exercise": "Exercise",
  };

  const categories = [];

  legacyIds.forEach((id) => {
    const entries = oldState.entries?.[id];

    if (entries && entries.length > 0) {
      categories.push({
        id: generateId("cat"),

        name: legacyNames[id],

        entries,
      });
    }
  });

  return {
    budget: oldState.budget || "",

    categories,
  };
}

// === THEME: DARK MODE =========================

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  if (themeToggle) {
    themeToggle.checked = theme === "dark";
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);

    if (saved) return saved;

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
  } catch (e) {
    /* ignore */
  }

  return "light";
}

if (themeToggle) {
  themeToggle.addEventListener("change", (e) => {
    const newTheme = e.target.checked ? "dark" : "light";

    applyTheme(newTheme);

    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (err) {
      console.warn("No se pudo guardar preferencia de tema:", err);
    }
  });
}

// === EVENT BINDINGS ===========================

addCategoryButton.addEventListener("click", addCategory);

form.addEventListener("submit", computeResults);

resetButton.addEventListener("click", resetForm);

// === INITIALIZATION ===========================

applyTheme(getInitialTheme());

loadState();
