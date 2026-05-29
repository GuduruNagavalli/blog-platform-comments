const API_BASE = '/api';
const params = new URLSearchParams(window.location.search);
const postId = params.get('id');

const token = localStorage.getItem('token');
const postTitle = document.getElementById('post-title');
const postAuthor = document.getElementById('post-author');
const postDate = document.getElementById('post-date');
const postContent = document.getElementById('post-content');
const commentsList = document.getElementById('comments-list');
const commentForm = document.getElementById('comment-form');
const commentMessage = document.getElementById('comment-message');

const formatDate = (value) => new Date(value).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});

const showCommentMessage = (text, type = 'error') => {
  commentMessage.innerHTML = `<div class="message ${type}">${text}</div>`;
};

const loadPost = async () => {
  try {
    const response = await fetch(`${API_BASE}/posts/${postId}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load post');
    }

    const { post, comments } = result;
    postTitle.textContent = post.title;
    postAuthor.textContent = `By ${post.author}`;
    postDate.textContent = formatDate(post.date);
    postContent.textContent = post.content;

    renderComments(comments);
  } catch (error) {
    document.body.innerHTML += `<div class="message error">${error.message}</div>`;
  }
};

const renderComments = (comments) => {
  commentsList.innerHTML = '';

  if (!comments.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'comment-item';
    const emptyText = document.createElement('p');
    emptyText.textContent = 'No comments yet. Be the first to reply.';
    emptyState.appendChild(emptyText);
    commentsList.appendChild(emptyState);
    return;
  }

  comments.forEach((comment) => {
    const item = document.createElement('article');
    item.className = 'comment-item';

    const header = document.createElement('div');
    header.className = 'comment-author';

    const author = document.createElement('strong');
    author.textContent = comment.author;

    const date = document.createElement('span');
    date.textContent = formatDate(comment.createdAt);

    header.append(author, date);

    const content = document.createElement('p');
    content.textContent = comment.content;

    item.append(header, content);
    commentsList.appendChild(item);
  });
};

commentForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!token) {
    showCommentMessage('Please log in to leave a comment.');
    return;
  }

  const content = document.getElementById('comment-content').value.trim();

  try {
    const response = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Comment failed');
    }

    commentForm.reset();
    showCommentMessage('Comment posted successfully.', 'success');
    loadPost();
  } catch (error) {
    showCommentMessage(error.message, 'error');
  }
});

loadPost();
