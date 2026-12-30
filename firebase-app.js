import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, 
  signOut, onAuthStateChanged, sendPasswordResetEmail 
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

// Элементы авторизации
const emailInp = document.getElementById('auth-email');
const passInp = document.getElementById('auth-password');
const btnReg = document.getElementById('btn-register');
const btnLogin = document.getElementById('btn-login');
const btnResetPassword = document.getElementById('btn-reset-password');
const btnLogout = document.getElementById('btn-logout');
const authStatus = document.getElementById('auth-status');

// Элементы профиля
const profileEditor = document.getElementById('profile-editor');
const myUidEl = document.getElementById('my-uid');
const profName = document.getElementById('prof-name');
const profStudy = document.getElementById('prof-study');
const profHobby = document.getElementById('prof-hobby');
const profProjects = document.getElementById('prof-projects');
const profAchievements = document.getElementById('prof-achievements');
const profContacts = document.getElementById('prof-contacts');
const btnSave = document.getElementById('btn-save-profile');
const saveStatus = document.getElementById('save-status');

// Поиск по ID
const searchUid = document.getElementById('search-uid');
const btnSearch = document.getElementById('btn-search');
const searchResult = document.getElementById('search-result');

// Разделы на странице
const studyCards = document.getElementById('study-cards');
const studyGuestMsg = document.getElementById('study-guest-msg');

const hobbyCards = document.getElementById('hobby-cards');
const hobbyGuestMsg = document.getElementById('hobby-guest-msg');

const projectsCards = document.getElementById('projects-cards');
const projectsGuestMsg = document.getElementById('projects-guest-msg');

const achievementsList = document.getElementById('achievements-list');
const achievementsGuestMsg = document.getElementById('achievements-guest-msg');

// Контакты внизу
const contactsTitle = document.getElementById('contacts-title');
const contactsDisplay = document.getElementById('contacts-display');
const btnCopyUid = document.getElementById('btn-copy-uid');
const btnEditContacts = document.getElementById('btn-edit-contacts');
const copyStatus = document.getElementById('copy-status');

// Скрываем профиль при загрузке
if (profileEditor) {
  profileEditor.style.display = 'none';
}

// Проверка полей Email и пароля
function validateAuthInputs() {
  const email = emailInp.value.trim();
  const pass = passInp.value;
  if (!email || !email.includes('@') || !email.includes('.')) {
    authStatus.textContent = 'Ошибка: введите корректный Email (например, name@mail.ru)';
    return false;
  }
  if (!pass || pass.length < 6) {
    authStatus.textContent = 'Ошибка: пароль должен быть не короче 6 символов';
    return false;
  }
  return true;
}

// Отрисовка карточек в раздел
function renderCards(container, items, emptyText) {
  if (!container) return;
  container.innerHTML = '';
  if (!items || items.length === 0) {
    container.innerHTML = '<p>' + emptyText + '</p>';
    return;
  }
  items.forEach(function(item) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = '<div class="card-link"><h3>' + item + '</h3></div>';
    container.appendChild(card);
  });
}

// Отрисовка достижений
function renderAchievements(items) {
  if (!achievementsList) return;
  achievementsList.innerHTML = '';
  if (!items || items.length === 0) {
    achievementsList.innerHTML = '<li>Достижений пока нет. Заполните «Мой профиль».</li>';
    return;
  }
  items.forEach(function(item) {
    const li = document.createElement('li');
    li.textContent = item;
    achievementsList.appendChild(li);
  });
}

// Отрисовка контактов внизу
function renderContactsBlock(title, contactsArray) {
  if (contactsTitle) contactsTitle.textContent = title;
  if (!contactsDisplay) return;
  if (!contactsArray || contactsArray.length === 0) {
    contactsDisplay.textContent = 'Контакты не указаны. Заполните поле «Контакты» в профиле.';
  } else {
    contactsDisplay.textContent = contactsArray.join('\n');
  }
}

// Отрисовка данных пользователя по своим разделам
function renderUserContent(data) {
  const d = data || {};
  renderCards(studyCards, d.study, 'Информация об учёбе пока не добавлена. Заполните «Мой профиль».');
  renderCards(hobbyCards, d.hobby, 'Хобби пока не добавлены. Заполните «Мой профиль».');
  renderCards(projectsCards, d.projects, 'Проекты пока не добавлены. Заполните «Мой профиль».');
  renderAchievements(d.achievements);
}

// Регистрация
btnReg.addEventListener('click', async () => {
  if (!validateAuthInputs()) return;
  try {
    const cred = await createUserWithEmailAndPassword(auth, emailInp.value.trim(), passInp.value);
    authStatus.textContent = 'Аккаунт создан! Ваш ID: ' + cred.user.uid;
  } catch (e) {
    authStatus.textContent = 'Ошибка: ' + e.message;
  }
});

// Вход
btnLogin.addEventListener('click', async () => {
  if (!validateAuthInputs()) return;
  try {
    await signInWithEmailAndPassword(auth, emailInp.value.trim(), passInp.value);
    authStatus.textContent = 'Вы вошли!';
  } catch (e) {
    authStatus.textContent = 'Ошибка: ' + e.message;
  }
});

// Сброс пароля
if (btnResetPassword) {
  btnResetPassword.addEventListener('click', async () => {
    const email = emailInp.value.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      authStatus.textContent = 'Ошибка: введите корректный Email (например, name@mail.ru)';
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      authStatus.textContent = 'Письмо для сброса пароля отправлено на ' + email + '. Проверьте почту (и папку Спам)!';
    } catch (e) {
      authStatus.textContent = 'Ошибка: ' + e.message;
    }
  });
}

// Выход
btnLogout.addEventListener('click', () => signOut(auth));

// Копирование своего ID
if (btnCopyUid) {
  btnCopyUid.addEventListener('click', async () => {
    const user = auth.currentUser;
    if (!user) {
      copyStatus.textContent = 'Сначала войдите в аккаунт, чтобы скопировать свой ID.';
      return;
    }
    try {
      await navigator.clipboard.writeText(user.uid);
      copyStatus.textContent = 'Ваш ID скопирован в буфер обмена: ' + user.uid;
    } catch (e) {
      copyStatus.textContent = 'Не удалось скопировать автоматически. Ваш ID: ' + user.uid;
    }
  });
}

// Кнопка «Редактировать контакты»
if (btnEditContacts) {
  btnEditContacts.addEventListener('click', () => {
    const user = auth.currentUser;
    if (!user) {
      copyStatus.textContent = 'Сначала войдите в аккаунт, затем отредактируйте контакты в «Моём профиле».';
      const usersSection = document.getElementById('users');
      if (usersSection) usersSection.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const usersSection = document.getElementById('users');
    if (usersSection) usersSection.scrollIntoView({ behavior: 'smooth' });
    if (profContacts) profContacts.focus();
  });
}

// Следим за состоянием входа
onAuthStateChanged(auth, async (user) => {
  if (user) {
    authStatus.textContent = 'Вы вошли как: ' + user.email;
    btnLogout.style.display = 'inline-block';
    btnLogin.style.display = 'none';
    btnReg.style.display = 'none';
    if (btnResetPassword) btnResetPassword.style.display = 'none';
    profileEditor.style.display = 'block';
    myUidEl.textContent = user.uid;

    studyGuestMsg.style.display = 'none';
    hobbyGuestMsg.style.display = 'none';
    projectsGuestMsg.style.display = 'none';
    achievementsGuestMsg.style.display = 'none';

    const snap = await getDoc(doc(db, 'users', user.uid));
    if (snap.exists()) {
      const d = snap.data();
      profName.value = d.name || '';
      profStudy.value = (d.study || []).join('\n');
      profHobby.value = (d.hobby || []).join('\n');
      profProjects.value = (d.projects || []).join('\n');
      profAchievements.value = (d.achievements || []).join('\n');
      profContacts.value = (d.contacts || []).join('\n');

      renderUserContent(d);
      renderContactsBlock('Ваши контакты из профиля', d.contacts || []);
    } else {
      const empty = { study: [], hobby: [], projects: [], achievements: [], contacts: [] };
      renderUserContent(empty);
      renderContactsBlock('Ваши контакты из профиля', []);
    }
  } else {
    authStatus.textContent = 'Вы не вошли.';
    btnLogout.style.display = 'none';
    btnLogin.style.display = 'inline-block';
    btnReg.style.display = 'inline-block';
    if (btnResetPassword) btnResetPassword.style.display = 'inline-block';
    profileEditor.style.display = 'none';

    studyGuestMsg.style.display = 'block';
    hobbyGuestMsg.style.display = 'block';
    projectsGuestMsg.style.display = 'block';
    achievementsGuestMsg.style.display = 'block';

    studyCards.innerHTML = '';
    hobbyCards.innerHTML = '';
    projectsCards.innerHTML = '';
    achievementsList.innerHTML = '';

    // Для гостей показываем контакты создателя сайта
    renderContactsBlock('Контакты создателя сайта', [
      'Email: danmuss2211@gmail.com',
      'Telegram: @Danxxx3 (https://t.me/Danxxx3)',
      'GitHub: https://github.com/Dan-xuy/portfolio'
    ]);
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
    const contactsArray = profContacts.value.split('\n').map(s => s.trim()).filter(Boolean);

    const dataToSave = {
      name: profName.value.trim(),
      study: profStudy.value.split('\n').map(s => s.trim()).filter(Boolean),
      hobby: profHobby.value.split('\n').map(s => s.trim()).filter(Boolean),
      projects: profProjects.value.split('\n').map(s => s.trim()).filter(Boolean),
      achievements: profAchievements.value.split('\n').map(s => s.trim()).filter(Boolean),
      contacts: contactsArray,
      updatedAt: new Date().toISOString()
    };

    await setDoc(doc(db, 'users', user.uid), dataToSave);
    saveStatus.textContent = 'Профиль сохранён!';
    renderUserContent(dataToSave);
    renderContactsBlock('Ваши контакты из профиля', contactsArray);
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
    const studyHtml = (d.study || []).map(p => '<li>' + p + '</li>').join('');
    const hobbyHtml = (d.hobby || []).map(p => '<li>' + p + '</li>').join('');
    const projHtml = (d.projects || []).map(p => '<li>' + p + '</li>').join('');
    const achHtml = (d.achievements || []).map(a => '<li>' + a + '</li>').join('');
    const contactsHtml = (d.contacts || []).map(c => '<li>' + c + '</li>').join('');

    searchResult.innerHTML =
      '<div class="card">' +
      '<h3>' + (d.name || 'Без имени') + '</h3>' +
        '<p><strong>Учёба:</strong></p><ul>' + (studyHtml || '<li>Нет</li>') + '</ul>' +
        '<p><strong>Хобби:</strong></p><ul>' + (hobbyHtml || '<li>Нет</li>') + '</ul>' +
        '<p><strong>Проекты:</strong></p><ul>' + (projHtml || '<li>Нет</li>') + '</ul>' +
        '<p><strong>Достижения:</strong></p><ul>' + (achHtml || '<li>Нет</li>') + '</ul>' +
        '<p><strong>Контакты:</strong></p><ul>' + (contactsHtml || '<li>Нет</li>') + '</ul>' +
        '<p style="font-size:12px; color:gray;">ID: ' + id + '</p>' +
      '</div>';
  } catch (e) {
    searchResult.innerHTML = '<p>Ошибка поиска: ' + e.message + '</p>';
  }
});
