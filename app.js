const storageKey = "forym-mobile";

const defaultData = {
  sections: [
    {
      id: "s-1",
      name: "Termux",
      description: "Настройка терминала и скрипты",
    },
    {
      id: "s-2",
      name: "Android",
      description: "Приложения, советы и оптимизация",
    },
  ],
  topics: [
    {
      id: "t-1",
      sectionId: "s-1",
      title: "Лучшие пакеты для Termux",
      author: "neo",
      createdAt: "Сегодня",
    },
    {
      id: "t-2",
      sectionId: "s-2",
      title: "Сборка темной темы для Android",
      author: "luna",
      createdAt: "Вчера",
    },
  ],
  posts: [
    {
      id: "p-1",
      topicId: "t-1",
      author: "neo",
      message: "Поделитесь полезными пакетами для старта!",
      createdAt: "10:10",
    },
    {
      id: "p-2",
      topicId: "t-2",
      author: "luna",
      message: "Собрала подборку тем и лаунчеров.",
      createdAt: "Вчера",
    },
  ],
};

const state = loadState();
let activeSectionId = state.sections[0]?.id || null;
let activeTopicId = state.topics[0]?.id || null;

const sectionsList = document.getElementById("sections-list");
const topicsList = document.getElementById("topics-list");
const postsList = document.getElementById("posts-list");
const activeSection = document.getElementById("active-section");
const activeTopic = document.getElementById("active-topic");

const sectionForm = document.getElementById("section-form");
const topicForm = document.getElementById("topic-form");
const postForm = document.getElementById("post-form");
const resetDemo = document.getElementById("reset-demo");

const quickTopicButton = document.getElementById("new-topic");
const topicModal = document.getElementById("topic-modal");
const quickTopicForm = document.getElementById("quick-topic-form");
const closeModalButton = document.getElementById("close-modal");

const tabButtons = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function loadState() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) {
    return structuredClone(defaultData);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.warn("Не удалось прочитать данные, использую демо.");
    return structuredClone(defaultData);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function renderSections() {
  sectionsList.innerHTML = "";
  state.sections.forEach((section) => {
    const card = document.createElement("button");
    card.className = "card";
    card.type = "button";
    card.innerHTML = `
      <h3>${section.name}</h3>
      <p>${section.description}</p>
      <div class="meta">
        <span>${countTopics(section.id)} тем</span>
        <span>Нажмите, чтобы открыть</span>
      </div>
    `;
    card.addEventListener("click", () => setActiveSection(section.id));
    sectionsList.appendChild(card);
  });
}

function renderTopics() {
  topicsList.innerHTML = "";
  const topics = state.topics.filter((topic) => topic.sectionId === activeSectionId);
  if (!topics.length) {
    topicsList.innerHTML = "<div class=\"list-item\">Пока нет тем. Создайте новую.</div>";
    return;
  }
  topics.forEach((topic) => {
    const item = document.createElement("button");
    item.className = "list-item";
    item.type = "button";
    item.innerHTML = `
      <strong>${topic.title}</strong>
      <span>Автор: ${topic.author}</span>
      <span>Создано: ${topic.createdAt}</span>
    `;
    item.addEventListener("click", () => setActiveTopic(topic.id));
    topicsList.appendChild(item);
  });
}

function renderPosts() {
  postsList.innerHTML = "";
  const posts = state.posts.filter((post) => post.topicId === activeTopicId);
  if (!posts.length) {
    postsList.innerHTML = "<div class=\"list-item\">Сообщений пока нет.</div>";
    return;
  }
  posts.forEach((post) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <strong>${post.author}</strong>
      <span>${post.message}</span>
      <span>${post.createdAt}</span>
    `;
    postsList.appendChild(item);
  });
}

function updateSelectors() {
  const sectionSelects = document.querySelectorAll("select[name='section']");
  sectionSelects.forEach((select) => {
    select.innerHTML = state.sections
      .map((section) => `<option value="${section.id}">${section.name}</option>`)
      .join("");
    if (activeSectionId) {
      select.value = activeSectionId;
    }
  });

  const topicSelects = document.querySelectorAll("select[name='topic']");
  topicSelects.forEach((select) => {
    select.innerHTML = state.topics
      .map((topic) => `<option value="${topic.id}">${topic.title}</option>`)
      .join("");
    if (activeTopicId) {
      select.value = activeTopicId;
    }
  });
}

function setActiveSection(sectionId) {
  activeSectionId = sectionId;
  activeSection.textContent =
    state.sections.find((section) => section.id === sectionId)?.name ||
    "Нет выбранного раздела";
  const firstTopic = state.topics.find((topic) => topic.sectionId === sectionId);
  setActiveTopic(firstTopic?.id || null);
  renderTopics();
  updateSelectors();
  switchTab("topics");
}

function setActiveTopic(topicId) {
  activeTopicId = topicId;
  activeTopic.textContent =
    state.topics.find((topic) => topic.id === topicId)?.title || "Нет выбранной темы";
  renderPosts();
  updateSelectors();
}

function countTopics(sectionId) {
  return state.topics.filter((topic) => topic.sectionId === sectionId).length;
}

sectionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(sectionForm);
  const newSection = {
    id: `s-${Date.now()}`,
    name: data.get("name").trim(),
    description: data.get("description").trim() || "Описание не указано",
  };
  state.sections.push(newSection);
  activeSectionId = newSection.id;
  saveState();
  renderSections();
  renderTopics();
  updateSelectors();
  sectionForm.reset();
});

topicForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(topicForm);
  const newTopic = {
    id: `t-${Date.now()}`,
    sectionId: data.get("section"),
    title: data.get("title").trim(),
    author: data.get("author").trim(),
    createdAt: "Только что",
  };
  state.topics.unshift(newTopic);
  activeSectionId = newTopic.sectionId;
  activeTopicId = newTopic.id;
  saveState();
  renderSections();
  renderTopics();
  renderPosts();
  updateSelectors();
  topicForm.reset();
});

postForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(postForm);
  const newPost = {
    id: `p-${Date.now()}`,
    topicId: data.get("topic"),
    author: data.get("author").trim(),
    message: data.get("message").trim(),
    createdAt: "Только что",
  };
  state.posts.unshift(newPost);
  activeTopicId = newPost.topicId;
  saveState();
  renderPosts();
  updateSelectors();
  postForm.reset();
});

resetDemo.addEventListener("click", () => {
  Object.assign(state, structuredClone(defaultData));
  activeSectionId = state.sections[0]?.id || null;
  activeTopicId = state.topics[0]?.id || null;
  saveState();
  renderAll();
});

function switchTab(tabId) {
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});

quickTopicButton.addEventListener("click", () => {
  topicModal.classList.add("active");
  topicModal.setAttribute("aria-hidden", "false");
});

closeModalButton.addEventListener("click", () => {
  topicModal.classList.remove("active");
  topicModal.setAttribute("aria-hidden", "true");
});

quickTopicForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(quickTopicForm);
  const newTopic = {
    id: `t-${Date.now()}`,
    sectionId: data.get("section"),
    title: data.get("title").trim(),
    author: data.get("author").trim(),
    createdAt: "Только что",
  };
  state.topics.unshift(newTopic);
  activeSectionId = newTopic.sectionId;
  activeTopicId = newTopic.id;
  saveState();
  renderSections();
  renderTopics();
  renderPosts();
  updateSelectors();
  quickTopicForm.reset();
  topicModal.classList.remove("active");
  topicModal.setAttribute("aria-hidden", "true");
  switchTab("topics");
});

window.addEventListener("click", (event) => {
  if (event.target === topicModal) {
    topicModal.classList.remove("active");
    topicModal.setAttribute("aria-hidden", "true");
  }
});

function renderAll() {
  renderSections();
  renderTopics();
  renderPosts();
  updateSelectors();
  setActiveSection(activeSectionId);
}

renderAll();
