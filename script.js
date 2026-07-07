const STORAGE_KEY = 'webapp-users';

function getStoredUsers() {
  const savedUsers = localStorage.getItem(STORAGE_KEY);
  return savedUsers ? JSON.parse(savedUsers) : [];
}

function saveStoredUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function validateField(input) {
  const name = input.name;
  const value = input.value.trim();
  let isValid = true;
  let message = '';

  switch (name) {
    case 'name':
      isValid = value.length >= 3;
      message = isValid ? '' : 'El nombre debe tener al menos 3 caracteres.';
      break;
    case 'email':
      isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      message = isValid ? '' : 'Ingresa un correo válido.';
      break;
    case 'phone':
      isValid = /^\d{7,11}$/.test(value);
      message = isValid ? '' : 'El teléfono debe tener entre 7 y 11 dígitos.';
      break;
    case 'website':
      isValid = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(value);
      message = isValid ? '' : 'Ingresa un sitio web válido.';
      break;
    case 'company':
      isValid = value.length >= 2;
      message = isValid ? '' : 'La empresa es obligatoria.';
      break;
    case 'city':
      isValid = value.length >= 2;
      message = isValid ? '' : 'La ciudad es obligatoria.';
      break;
    default:
      break;
  }

  const errorElement = document.querySelector(`[data-error-for="${name}"]`);
  if (errorElement) {
    errorElement.textContent = message;
  }

  input.classList.toggle('is-invalid', !isValid);
  return isValid;
}

function validateForm(form) {
  const inputs = Array.from(form.querySelectorAll('input, textarea'));
  const results = inputs.map((input) => validateField(input));
  return results.every(Boolean);
}

function buildUserFromForm(form) {
  const formData = new FormData(form);
  return {
    id: Date.now(),
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    website: formData.get('website'),
    company: { name: formData.get('company') },
    address: { city: formData.get('city') },
    bio: formData.get('bio')
  };
}

function renderUsers(users) {
  const statusText = document.getElementById('statusText');
  if (statusText) {
    statusText.textContent = `${users.length} registros disponibles`;
  }

  const tableBody = document.querySelector('#userTable tbody');
  if (!tableBody) {
    return;
  }

  tableBody.innerHTML = '';
  users.forEach((user) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.company?.name || 'Sin empresa'}</td>
      <td>${user.phone || '—'}</td>
      <td>${user.website || '—'}</td>
    `;
    tableBody.appendChild(row);
  });

  if ($.fn.DataTable.isDataTable('#userTable')) {
    $('#userTable').DataTable().destroy();
  }

  $('#userTable').DataTable({
    language: {
      url: 'https://cdn.datatables.net/plug-ins/2.1.8/i18n/es-ES.json'
    },
    pageLength: 5,
    lengthMenu: [5, 10, 20]
  });
}

async function loadUsers() {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    const apiUsers = await response.json();
    const localUsers = getStoredUsers();
    const combinedUsers = [...apiUsers, ...localUsers];
    renderUsers(combinedUsers);
  } catch (error) {
    const localUsers = getStoredUsers();
    renderUsers(localUsers);
  }
}

function initializeForm() {
  const form = document.getElementById('userForm');
  const messageBox = document.getElementById('formMessage');

  if (!form) {
    return;
  }

  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!validateForm(form)) {
      messageBox.textContent = 'Corrige los campos marcados antes de continuar.';
      return;
    }

    const newUser = buildUserFromForm(form);
    const currentUsers = getStoredUsers();
    currentUsers.unshift(newUser);
    saveStoredUsers(currentUsers);

    messageBox.textContent = `Usuario agregado correctamente: ${newUser.name}`;
    messageBox.style.color = '#16a34a';
    form.reset();
  });
}

function initializeApp() {
  if (document.getElementById('userTable')) {
    loadUsers();
  }

  if (document.getElementById('userForm')) {
    initializeForm();
  }
}

document.addEventListener('DOMContentLoaded', initializeApp);
