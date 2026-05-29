const API_BASE = '/api';

const authMessage = document.getElementById('auth-message');
const postsContainer = document.getElementById('posts-container');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const tabs = document.querySelectorAll('[data-tab]');

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

const showMessage = (element, text, type = 'error') => {
  element.innerHTML = `<div class="message ${type}">${text}</div>`;
};

const formatDate = (value) => {
  if (!value) return 'Unknown date';
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const renderPosts = (posts) => {
  postsContainer.innerHTML = '';

  if (!posts.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'card';
    emptyState.style.padding = '1rem';
    emptyState.textContent = 'No posts yet. Be the first to publish something.';
    postsContainer.appendChild(emptyState);
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'card post-card';

    const meta = document.createElement('div');
    meta.className = 'post-meta';

    const author = document.createElement('span');
    author.textContent = post.author;

    const date = document.createElement('span');
    date.textContent = formatDate(post.date);

    meta.append(author, date);

    const title = document.createElement('h4');
    title.textContent = post.title;

    const preview = document.createElement('p');
    const previewText = `${post.content.substring(0, 220)}${post.content.length > 220 ? '...' : ''}`;
    preview.textContent = previewText;

    const footer = document.createElement('div');
    footer.className = 'post-footer';

    const comments = document.createElement('small');
    comments.textContent = `${post.commentsCount ?? 0} comments`;

    const link = document.createElement('a');
    link.className = 'post-link';
    link.href = `/post.html?id=${post._id}`;
    link.textContent = 'Read post';

    footer.append(comments, link);
    card.append(meta, title, preview, footer);
    postsContainer.appendChild(card);
  });
};

const loadPosts = async () => {
  try {
    const response = await fetch(`${API_BASE}/posts`);
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || 'Failed to load posts');
    }

    renderPosts(result.posts);
  } catch (error) {
    showMessage(postsContainer, error.message, 'error');
  }
};

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Login failed');
    }

    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));
    showMessage(authMessage, 'Signed in successfully. Redirecting to dashboard...', 'success');
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage(authMessage, error.message, 'error');
  }
});

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.getElementById('register-username').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Registration failed');
    }

    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));
    showMessage(authMessage, 'Account created! Redirecting to dashboard...', 'success');
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage(authMessage, error.message, 'error');
  }
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');

    const activeView = tab.dataset.tab;
    loginForm.hidden = activeView !== 'login';
    registerForm.hidden = activeView !== 'register';
  });
});

if (getToken()) {
  document.querySelectorAll('.nav-links a')[1].textContent = 'Dashboard';
}

loadPosts();
