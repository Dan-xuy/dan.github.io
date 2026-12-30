import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { 
  getFirestore, doc, setDoc, getDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDi2h13vkUnjVOWzn1mKr3QPG_ngA1tJ8M",
  authDomain: "portfolio-users-2faf8.firebaseapp.com",
  projectId: "portfolio-users-2faf8",
  storageBucket: "portfolio-users-2faf8.firebasestorage.app",
  messagingSenderId: "967037166384",
  appId: "1:967037166384:web:8780bfea1777d1ad35ef5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Элементы авторизации и профиля
const emailInp = document.getElementById('auth-email');
const passInp = document.getElementById('auth-password');
const btnReg = document.getElementById('btn-register');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout');
const authStatus = document.getElementById('auth-status');

const profileEditor = document.getElementById('profile-editor');
const myUidEl = document.getElementById('my-uid');
const profName = document.getElementById('prof-name');
const profAbout = document.getElementById('prof-about');
const profProjects = document.getElementById('prof-projects');
const profAchievements = document.getElementById('prof-achievements');
const btnSave = document.getElementById('btn-save-profile');
const saveStatus = document.getElementById('save-status');

const searchUid = document.getElementById('search-uid');
const btnSearch = document.getElementById('btn-search');
const searchResult = document.getElementById('search-result');

// Элементы проектов и достижений на главной
const projectsCards = document.getElementById('projects-cards');
const projectsGuestMsg = document.getElementById('projects-guest-msg');
const achievementsList = document.getElementById('achievements-list');
const achievementsGuestMsg = document.getElementById('achievements-guest-msg');

// Функция отображения проектов и достижений пользователя
function renderUserContent(data) {
  // Проекты
  projectsCards.innerHTML = '';
  const projects = (data && data.projects) ? data.projects : [];
  if (projects.length === 0) {
    projectsCards.innerHTML = '<p>У вас пока нет добавленных проектов. Заполните раздел «Мой профиль» выше.</p>';
  } else {
    projects.forEach(function(item) {
      const card = document.createElement('article');
      card.className = 'card';
      card.setAttribute('data-category', 'study');
      card.innerHTML = '<div class="card-link"><h3>' + item + '</h3></div>';
      projectsCards.appendChild(card);
    });
  }

  // Достижения
  achievementsList.innerHTML = '';
  const achievements = (data && data.achievements) ? data.achievements : [];
  if (achievements.length === 0) {
    achievementsList.innerHTML = '<li>У вас пока нет достижений. Заполните раздел «Мой профиль» выше.</li>';
  } else {
    achievements.forEach(function(item) {
      const li = document.createElement('li');
      li.textContent = item;
      achievementsList.appendChild(li);
    });
  }
}

// Регистрация
btnReg.addEventListener('click', async () => {
  try {
    const cred = await createUserWithEmailAndPassword(auth, emailInp.value.trim(), passInp.value);
    authStatus.textContent = 'Аккаунт создан! Ваш ID: ' + cred.user.uid;
  } catch (e) {
    authStatus.textContent = 'Ошибка: ' + e.message;
  }
});

// Вход
btnLogin.addEventListener('click', async () => {
  try {
    await signInWithEmailAndPassword(auth, emailInp.value.trim(), passInp.value);
    authStatus.textContent = 'Вы вошли!';
  } catch (e) {
    authStatus.textContent = 'Ошибка: ' + e.message;
  }
});

// Выход
btnLogout.addEventListener('click', () => signOut(auth));

// Следим за состоянием входа
onAuthStateChanged(auth, async (user) => {
  if (user) {
    authStatus.textContent = 'Вы вошли как: ' + user.email;
    btnLogout.style.display = 'inline-block';
    btnLogin.style.display = 'none';
    btnReg.style.display = 'none';
    profileEditor.style.display = 'block';
    myUidEl.textContent = user.uid;

    // Скрываем надписи для гостей
    projectsGuestMsg.style.display = 'none';
    achievementsGuestMsg.style.display = 'none';

    // Загружаем профиль из Firestore
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      const d = snap.data();
      profName.value = d.name || '';
      profAbout.value = d.about || '';
      profProjects.value = (d.projects || []).join('\n');
      profAchievements.value = (d.achievements || []).join('\n');
      renderUserContent(d);
    } else {
      renderUserContent({ projects: [], achievements: [] });
    }
  } else {
    authStatus.textContent = 'Вы не вошли.';
    btnLogout.style.display = 'none';
    btnLogin.style.display = 'inline-block';
    btnReg.style.display = 'inline-block';
    profileEditor.style.display = 'none';

    // Показываем надписи для гостей и очищаем списки
    projectsGuestMsg.style.display = 'block';
    achievementsGuestMsg.style.display = 'block';
    projectsCards.innerHTML = '';
    achievementsList.innerHTML = '';
  }
});

// Сохранение профиля
btnSave.addEventListener('click', async () => {
  const user = auth.currentUser;
  if (!user) {
    saveStatus.textContent = 'Сначала войдите в аккаунт!';
    return;
  }
  try {
    const dataToSave = {
      name: profName.value.trim(),
      about: profAbout.value.trim(),
      projects: profProjects.value.split('\n').map(s => s.trim()).filter(Boolean),
      achievements: profAchievements.value.split('\n').map(s => s.trim()).filter(Boolean),
      updatedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', user.uid), dataToSave);
    saveStatus.textContent = 'Профиль сохранён!';
    renderUserContent(dataToSave);
  } catch (e) {
    saveStatus.textContent = 'Ошибка сохранения: ' + e.message;
  }
});

// Поиск по ID
btnSearch.addEventListener('click', async () => {
  const id = searchUid.value.trim();
  if (!id) return;
  searchResult.innerHTML = 'Ищем...';
  try {
    const snap = await getDoc(doc(db, 'users', id));
    if (!snap.exists()) {
      searchResult.innerHTML = '<p>Пользователь с таким ID не найден.</p>';
      return;
    }
    const d = snap.data();
    const projHtml = (d.projects || []).map(p => '<li>' + p + '</li>').join('');
    const achHtml = (d.achievements || []).map(a => '<li>' + a + '</li>').join('');
    searchResult.innerHTML =
      '<div class="card">' +
        '<h3>' + (d.name || 'Без имени') + '</h3>' +
        '<p><strong>О себе:</strong> ' + (d.about || '—') + '</p>' +
        '<p><strong>Проекты:</strong></p><ul>' + (projHtml || '<li>Нет</li>') + '</ul>' +
        '<p><strong>Достижения:</strong></p><ul>' + (achHtml || '<li>Нет</li>') + '</ul>' +
        '<p style="font-size:12px; color:gray;">ID: ' + id + '</p>' +
      '</div>';
  } catch (e) {
    searchResult.innerHTML = '<p>Ошибка поиска: ' + e.message + '</p>';
  }
});
