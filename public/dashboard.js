const API_BASE = '/api';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || 'null');

const postForm = document.getElementById('post-form');
const postTitle = document.getElementById('post-title');
const postContent = document.getElementById('post-content');
const dashboardMessage = document.getElementById('dashboard-message');
const myPostsContainer = document.getElementById('my-posts');

let editingPostId = null;

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

const showDashboardMessage = (text, type = 'error') => {
  dashboardMessage.innerHTML = `<div class="message ${type}">${text}</div>`;
};

const formatDate = (value) => new Date(value).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
});

const renderMyPosts = (posts) => {
  myPostsContainer.innerHTML = '';

  if (!posts.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'card';
    emptyState.style.padding = '1rem';
    emptyState.textContent = 'You have not published any posts yet.';
    myPostsContainer.appendChild(emptyState);
    return;
  }

  posts.forEach((post) => {
    const item = document.createElement('article');
    item.className = 'post-list-item';

    const meta = document.createElement('div');
    meta.className = 'post-meta';

    const author = document.createElement('span');
    author.textContent = post.author;

    const date = document.createElement('span');
    date.textContent = formatDate(post.date);

    meta.append(author, date);

    const title = document.createElement('h4');
    title.textContent = post.title;

    const content = document.createElement('p');
    content.textContent = post.content;

    const actions = document.createElement('div');
    actions.className = 'post-actions';

    const editButton = document.createElement('button');
    editButton.className = 'small-btn edit-btn';
    editButton.dataset.id = post._id;
    editButton.textContent = 'Edit';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'small-btn danger delete-btn';
    deleteButton.dataset.id = post._id;
    deleteButton.textContent = 'Delete';

    editButton.addEventListener('click', () => startEdit(editButton.dataset.id));
    deleteButton.addEventListener('click', () => deletePost(deleteButton.dataset.id));

    actions.append(editButton, deleteButton);
    item.append(meta, title, content, actions);
    myPostsContainer.appendChild(item);
  });
};

const loadMyPosts = async () => {
  try {
    const response = await fetch(`${API_BASE}/posts/my`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load posts');
    }

    renderMyPosts(result.posts);
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  }
};

const startEdit = async (postId) => {
  try {
    const response = await fetch(`${API_BASE}/posts/${postId}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load post');
    }

    editingPostId = postId;
    postTitle.value = result.post.title;
    postContent.value = result.post.content;
    postForm.querySelector('button').textContent = 'Update Post';
  } catch (error) {
    showDashboardMessage(error.message, 'error');
  }
};

const savePost = async (event) => {
  event.preventDefault();

  const payload = {
    title: postTitle.value.trim(),
    content: postContent.value.trim()
  };

  try {
    const request = editingPostId
      ? fetch(`${API_BASE}/posts/${editingPostId}`, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify(payload)
        })
      : fetch(`${API_BASE}/posts`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload)
        });

    const response = await request;
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to save post');
    }

    showDashboardMessage(editingPostId ? 'Post updated successfully.' : 'Post created successfully.', 'success');
    postForm.reset();
    editingPostId = null;
    postForm.querySelector('button').textContent = 'Save Post';
    loadMyPosts();
  } catch (error) {
    showDashboardMessage(error.message, 'error');
  }
};

const deletePost = async (postId) => {
  try {
    const response = await fetch(`${API_BASE}/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to delete post');
    }

    showDashboardMessage('Post deleted successfully.', 'success');
    loadMyPosts();
  } catch (error) {
    showDashboardMessage(error.message, 'error');
  }
};

if (!token || !user) {
  window.location.href = '/';
}

postForm.addEventListener('submit', savePost);
loadMyPosts();
