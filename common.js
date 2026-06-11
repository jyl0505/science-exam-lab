/* common.js — shared state, navigation, score, toast, localStorage, wrong book */

const state = {
  score: Number(localStorage.getItem("scienceScore") || 0),
  answered: new Set(JSON.parse(localStorage.getItem("scienceAnswered") || "[]")),
  wrong: JSON.parse(localStorage.getItem("scienceWrong") || "[]"),
  photoIndex: 0,
  geranium: {
    dark: false,
    light: false,
    iodine: false,
    frame: "intro"
  }
};

let starchAnimation = null;

function saveState() {
  localStorage.setItem("scienceScore", String(state.score));
  localStorage.setItem("scienceAnswered", JSON.stringify([...state.answered]));
  localStorage.setItem("scienceWrong", JSON.stringify(state.wrong));
}

function updateScore(points = 0, id = "") {
  if (id && state.answered.has(id)) return;
  if (id) state.answered.add(id);
  state.score = Math.min(100, state.score + points);
  const scoreText = document.getElementById("scoreText");
  const scoreBar = document.getElementById("scoreBar");
  if (scoreText) scoreText.textContent = `${state.score} / 100`;
  if (scoreBar) scoreBar.style.width = `${state.score}%`;
  saveState();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1600);
}

function addWrong(item, tip) {
  if (!state.wrong.some((x) => x.item === item)) {
    state.wrong.push({ item, tip });
  }
  saveState();
  renderWrongBook();
}

function renderOptions(container, item, points = 4) {
  item.options.forEach((option, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = option;
    btn.addEventListener("click", () => {
      const correct = index === item.answer;
      btn.classList.add(correct ? "correct" : "wrong");
      if (correct) {
        updateScore(points, item.id);
        showToast(`答对了：${item.tip}`);
      } else {
        addWrong(item.q || item.title, item.tip);
        showToast(`再想想：${item.tip}`);
      }
    });
    container.appendChild(btn);
  });
}

function renderQuiz(targetId, questions, points = 4) {
  const list = document.getElementById(targetId);
  if (!list) return;
  list.innerHTML = "";
  questions.forEach((item) => {
    const card = document.createElement("article");
    card.className = "quiz-card";
    card.innerHTML = `<strong>${item.q}</strong><div class="option-list"></div>`;
    renderOptions(card.querySelector(".option-list"), item, points);
    list.appendChild(card);
  });
}

function renderWrongBook() {
  const box = document.getElementById("wrongBook");
  if (!box) return;
  if (!state.wrong.length) {
    box.textContent = "还没有错题，保持住。";
    return;
  }
  box.innerHTML = "";
  state.wrong.forEach((wrong) => {
    const div = document.createElement("div");
    div.className = "wrong-item";
    div.innerHTML = `<strong>${wrong.item}</strong><br>${wrong.tip}`;
    box.appendChild(div);
  });
}

function setupReset() {
  const resetBtn = document.getElementById("resetBtn");
  const clearWrong = document.getElementById("clearWrong");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.score = 0;
      state.answered = new Set();
      state.wrong = [];
      state.photoIndex = 0;
      localStorage.removeItem("scienceScore");
      localStorage.removeItem("scienceAnswered");
      localStorage.removeItem("scienceWrong");
      updateScore();
      renderWrongBook();
      if (typeof renderPhotoSteps === "function") renderPhotoSteps();
      showToast("已重置，可以重新闯关。");
    });
  }
  if (clearWrong) {
    clearWrong.addEventListener("click", () => {
      state.wrong = [];
      saveState();
      renderWrongBook();
    });
  }
}

function setupNavigation() {
  const currentPage = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-item").forEach((nav) => {
    const href = nav.getAttribute("href") || "";
    const hrefPage = href.split("/").pop();
    if (hrefPage === currentPage) {
      nav.classList.add("active");
    } else {
      nav.classList.remove("active");
    }
  });
}
