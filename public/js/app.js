const API_BASE = 'http://localhost:5000/api';
let token = localStorage.getItem('token');
let isLoggedIn = !!token;
let currentUserId = null;

function setAuthHeader() {
  return { 'Authorization': `Bearer ${token}` };
}

function showToast(message, type = 'danger') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) return;
  
  const bgClass = {
    success: 'bg-success',
    danger: 'bg-danger',
    warning: 'bg-warning',
    info: 'bg-info'
  }[type] || 'bg-danger';

  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white ${bgClass} border-0`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;
  
  toastContainer.appendChild(toast);
  const bsToast = new bootstrap.Toast(toast);
  bsToast.show();

  setTimeout(() => {
    bsToast.hide();
    setTimeout(() => toast.remove(), 500);
  }, 4000);
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.msg || `Error ${res.status}`);
  }
  return data;
}

async function getCurrentUser() {
  if (!token) {
    isLoggedIn = false;
    currentUserId = null;
    return null;
  }
  try {
    const user = await handleResponse(
      await fetch(`${API_BASE}/users/profile`, { headers: setAuthHeader() })
    );
    currentUserId = user._id;
    isLoggedIn = true;
    return user;
  } catch (err) {
    logout();
    return null;
  }
}

async function login(email, password) {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await handleResponse(res);
    localStorage.setItem('token', data.token);
    token = data.token;
    showToast('Login successful!', 'success');
    setTimeout(() => window.location.href = 'index.html', 500);
    
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function register(username, email, password) {
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    
    const data = await handleResponse(res);
    localStorage.setItem('token', data.token);
    token = data.token;
    showToast('Registration successful!', 'success');
    setTimeout(() => window.location.href = 'index.html', 500);
    
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function getProfile() {
  try {
    const user = await handleResponse(
      await fetch(`${API_BASE}/users/profile`, { headers: setAuthHeader() })
    );
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    if (usernameInput) usernameInput.value = user.username;
    if (emailInput) emailInput.value = user.email;
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function updateProfile(username, email) {
  try {
    await handleResponse(
      await fetch(`${API_BASE}/users/profile`, {
        method: 'PUT',
        headers: { ...setAuthHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email })
      })
    );
    showToast('Profile updated', 'success');
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function loadPosts() {
  try {
    await getCurrentUser();
    const posts = await handleResponse(await fetch(`${API_BASE}/posts`));
    
    const container = document.getElementById('posts-container');
    const noPostsDiv = document.getElementById('no-posts');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (posts.length === 0) {
      if (noPostsDiv) noPostsDiv.style.display = 'block';
      return;
    }
    
    if (noPostsDiv) noPostsDiv.style.display = 'none';
    
    posts.forEach(post => {
      const isAuthor = isLoggedIn && post.author?._id === currentUserId;
      container.innerHTML += `
        <div class="col-md-6 col-lg-4">
          <div class="card-post">
            ${post.imageUrl ? `<img src="${post.imageUrl}" class="post-img" alt="${post.title}">` : ''}
            <div class="card-body p-4">
              <span class="badge-category ${post.category}">${post.category.toUpperCase()}</span>
              <h5 class="card-title mt-3">${post.title}</h5>
              <p class="card-text text-muted">${post.content.substring(0, 120)}${post.content.length > 120 ? '...' : ''}</p>
              <div class="d-flex justify-content-between align-items-center mt-3">
                <small class="text-muted">By ${post.author?.username || 'Anonymous'}</small>
                <a href="view.html?id=${post._id}" class="btn btn-outline-primary btn-sm">Read more</a>
              </div>
              ${isAuthor ? `
                <div class="mt-3">
                  <a href="post.html?id=${post._id}" class="btn btn-sm btn-warning me-2">Edit</a>
                  <button onclick="deletePost('${post._id}')" class="btn btn-sm btn-danger">Delete</button>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function loadTechNews() {
  try {
    const articles = await handleResponse(await fetch(`${API_BASE}/news/tech`));
    const newsList = document.getElementById('tech-news');
    if (!newsList || !articles) return;
    
    newsList.innerHTML = articles.map(article => `
      <a href="${article.url}" target="_blank" class="list-group-item list-group-item-action">
        <div class="d-flex w-100 justify-content-between">
          <h6 class="mb-1">${article.title}</h6>
          <small class="text-muted">${article.source?.name || 'News'}</small>
        </div>
        <p class="mb-1 text-muted small">${article.description || ''}</p>
      </a>
    `).join('');
  } catch (err) {
    console.log('News load error:', err.message);
  }
}

async function createPost(title, content, category, imageUrl = '') {
  try {
    await handleResponse(
      await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, content, category, imageUrl })
      })
    );
    window.location.href = 'index.html';
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function updatePost(id, title, content, category, imageUrl = '') {
  try {
    await handleResponse(
      await fetch(`${API_BASE}/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, content, category, imageUrl })
      })
    );
    window.location.href = 'index.html';
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function getPost(id) {
  try {
    return await handleResponse(await fetch(`${API_BASE}/posts/${id}`));
  } catch (err) {
    showToast(err.message, 'danger');
    return null;
  }
}

async function deletePost(id) {
  if (!confirm('Delete this post?')) return;
  
  try {
    await handleResponse(
      await fetch(`${API_BASE}/posts/${id}`, {
        method: 'DELETE',
        headers: setAuthHeader()
      })
    );
    showToast('Post deleted', 'success');
    loadPosts();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function logout() {
  localStorage.removeItem('token');
  token = null;
  isLoggedIn = false;
  currentUserId = null;
  window.location.href = 'login.html';
}

function updateAuthUI() {
  const ids = ['new-post-item', 'profile-item', 'logout-item', 'login-item', 'register-item'];
  const elements = ids.map(id => document.getElementById(id));
  
  if (elements[0]) elements[0].classList.toggle('d-none', !isLoggedIn);
  if (elements[1]) elements[1].classList.toggle('d-none', !isLoggedIn);
  if (elements[2]) elements[2].classList.toggle('d-none', !isLoggedIn);
  if (elements[3]) elements[3].classList.toggle('d-none', isLoggedIn);
  if (elements[4]) elements[4].classList.toggle('d-none', isLoggedIn);
}

document.addEventListener('DOMContentLoaded', () => {
  token = localStorage.getItem('token');
  isLoggedIn = !!token;
  updateAuthUI();
  
  if (document.getElementById('posts-container')) {
    loadPosts();
    loadTechNews();
  }
});