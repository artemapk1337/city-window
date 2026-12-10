// Посмотри в окно — переключение вида, сохранение выбора, случайный вид

const windowEl = document.getElementById("window");
const caption = document.getElementById("viewer-caption");
const notesList = document.getElementById("notes-list");
const badgeCity = document.getElementById("badge-city");
const badgeTime = document.getElementById("badge-time");
const randomButton = document.getElementById("random-view");

const STORAGE_KEY = "window-view";

const CITIES = {
  ekb: {
    name: "Екатеринбург",
    short: "ЕКБ",
    notes: [
      "Трамвайная остановка в двух минутах ходьбы.",
      "Булочная открывается в семь утра.",
      "Во дворе есть площадка и велопарковка.",
    ],
    text: {
      morning: "во дворе пусто, дворник посыпает дорожку песком",
      day: "во дворе играют дети, работает кофейня на углу",
      evening: "в окнах соседних домов зажигается свет, у подъезда разговаривают соседи",
      night: "фонарь у подъезда горит, мимо проехала машина",
    },
  },
  spb: {
    name: "Санкт-Петербург",
    short: "СПБ",
    notes: [
      "Набережная канала в трёх минутах ходьбы.",
      "Во дворе-колодце слышно эхо шагов.",
      "Дождь идёт примерно двести дней в году.",
    ],
    text: {
      morning: "моросит дождь, прохожие идут под зонтами",
      day: "дождь не прекращается, по брусчатке бегут ручьи",
      evening: "фонари отражаются в мокром асфальте",
      night: "у подъезда дежурит машина с включёнными фарами",
    },
  },
  nsk: {
    name: "Новосибирск",
    short: "НСК",
    notes: [
      "Во дворе каток, залитый управляющей компанией.",
      "Остановка автобуса сразу за углом.",
      "Зимой двор чистят с шести утра.",
    ],
    text: {
      morning: "идёт снег, двор уже расчищен",
      day: "дети лепят снеговика у качелей",
      evening: "в окнах горит свет, снег продолжается",
      night: "фонарь освещает нетронутый снег во дворе",
    },
  },
};

const TIME_LABELS = {
  morning: "утро",
  day: "день",
  evening: "вечер",
  night: "ночь",
};

const TIME_SHORT = {
  morning: "УТРО",
  day: "ДЕНЬ",
  evening: "ВЕЧЕР",
  night: "НОЧЬ",
};

function loadView() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && CITIES[saved.city] && TIME_LABELS[saved.time]) {
      return { city: saved.city, time: saved.time };
    }
  } catch {
    /* ignore */
  }
  return { city: "ekb", time: "day" };
}

let { city, time } = loadView();

function setPressed(group, key, value) {
  document.querySelectorAll(`.chip[data-${key}]`).forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset[key] === value));
  });
}

function render() {
  windowEl.dataset.city = city;
  windowEl.dataset.time = time;

  caption.textContent = `${CITIES[city].name}, ${TIME_LABELS[time]}: ${CITIES[city].text[time]}`;
  badgeCity.textContent = CITIES[city].short;
  badgeTime.textContent = TIME_SHORT[time];

  notesList.replaceChildren(
    ...CITIES[city].notes.map((note) => {
      const item = document.createElement("li");
      item.className = "notes__item";
      item.textContent = note;
      return item;
    })
  );

  setPressed("city", "city", city);
  setPressed("time", "time", time);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ city, time }));
  } catch {
    /* приватный режим */
  }
}

document.querySelectorAll(".chip[data-city]").forEach((chip) => {
  chip.addEventListener("click", () => {
    city = chip.dataset.city;
    render();
  });
});

document.querySelectorAll(".chip[data-time]").forEach((chip) => {
  chip.addEventListener("click", () => {
    time = chip.dataset.time;
    render();
  });
});

randomButton.addEventListener("click", () => {
  const cities = Object.keys(CITIES);
  const times = Object.keys(TIME_LABELS);
  const nextCity = cities[Math.floor(Math.random() * cities.length)];
  const nextTime = times[Math.floor(Math.random() * times.length)];
  city = nextCity;
  time = nextTime;
  render();
});

// Лёгкий параллакс сцены, если пользователь не против анимации

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion) {
  const scene = windowEl.querySelector(".scene");
  const skyline = windowEl.querySelector(".scene__skyline");
  const trees = windowEl.querySelectorAll(".scene__tree");

  windowEl.addEventListener("pointermove", (event) => {
    const rect = windowEl.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    scene.style.setProperty("--parallax-x", `${x * 14}px`);
    scene.style.setProperty("--parallax-y", `${y * 8}px`);
    skyline.style.transform = `translate3d(${x * -10}px, ${y * -4}px, 0)`;
    trees.forEach((tree, index) => {
      tree.style.transform = `translate3d(${x * (12 + index * 6)}px, 0, 0)`;
    });
  });

  windowEl.addEventListener("pointerleave", () => {
    skyline.style.transform = "";
    trees.forEach((tree) => {
      tree.style.transform = "";
    });
  });
}

render();
