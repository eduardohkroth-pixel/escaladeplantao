const regimeSelect = document.getElementById("regime");
const customFields = document.getElementById("customFields");
const diasTrabalhoInput = document.getElementById("diasTrabalho");
const diasFolgaInput = document.getElementById("diasFolga");
const primeiroDiaInput = document.getElementById("primeiroDia");
const gerarBtn = document.getElementById("gerarBtn");
const monthLabel = document.getElementById("monthLabel");
const calendarGrid = document.getElementById("calendarGrid");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const REGIMES = {
  "12x36": { trabalho: 1, folga: 1 },
  "6x1": { trabalho: 6, folga: 1 },
  "4x2": { trabalho: 4, folga: 2 },
  "5x2": { trabalho: 5, folga: 2 },
};

let escala = null;
let viewYear, viewMonth;

function parseDateLocal(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function isWorkDay(date, primeiroDia, trabalho, folga) {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((startOfDay(date) - startOfDay(primeiroDia)) / msPerDay);
  if (diff < 0) {
    const cicloLen = trabalho + folga;
    const posicao = ((diff % cicloLen) + cicloLen) % cicloLen;
    return posicao < trabalho;
  }
  const cicloLen = trabalho + folga;
  const posicao = diff % cicloLen;
  return posicao < trabalho;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

regimeSelect.addEventListener("change", () => {
  customFields.hidden = regimeSelect.value !== "custom";
});

gerarBtn.addEventListener("click", () => {
  if (!primeiroDiaInput.value) {
    alert("Selecione o primeiro dia de trabalho.");
    return;
  }

  let trabalho, folga;
  if (regimeSelect.value === "custom") {
    trabalho = parseInt(diasTrabalhoInput.value, 10);
    folga = parseInt(diasFolgaInput.value, 10);
    if (!trabalho || !folga || trabalho < 1 || folga < 1) {
      alert("Informe valores válidos para dias de trabalho e folga.");
      return;
    }
  } else {
    ({ trabalho, folga } = REGIMES[regimeSelect.value]);
  }

  const primeiroDia = parseDateLocal(primeiroDiaInput.value);

  escala = { primeiroDia, trabalho, folga };
  viewYear = primeiroDia.getFullYear();
  viewMonth = primeiroDia.getMonth();

  renderCalendar();
});

prevMonthBtn.addEventListener("click", () => {
  viewMonth--;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear--;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  viewMonth++;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear++;
  }
  renderCalendar();
});

function renderCalendar() {
  if (!escala) return;

  const { primeiroDia, trabalho, folga } = escala;

  const formatter = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
  monthLabel.textContent = formatter.format(new Date(viewYear, viewMonth, 1));

  calendarGrid.innerHTML = "";

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  for (let i = 0; i < startWeekday; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty";
    calendarGrid.appendChild(empty);
  }

  const today = startOfDay(new Date());

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(viewYear, viewMonth, day);
    const working = isWorkDay(date, primeiroDia, trabalho, folga);

    const cell = document.createElement("div");
    cell.className = `day-cell ${working ? "work" : "off"}`;
    if (dateKey(date) === dateKey(today)) {
      cell.classList.add("today");
    }
    cell.textContent = day;
    calendarGrid.appendChild(cell);
  }
}

primeiroDiaInput.valueAsDate = new Date();
