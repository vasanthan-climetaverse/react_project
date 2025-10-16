// src/utils/authFetch.js

export const authFetch = async (url, options = {}) => {
  const access = localStorage.getItem('access');
  const refresh = localStorage.getItem('refresh');

  // Set Authorization header
  options.headers = {
    ...(options.headers || {}),
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${access}`,
  };

  // Make the request
  let response = await fetch(url, options);

  // If access token is expired
  if (response.status === 401 && refresh) {
    try {
      const refreshResponse = await fetch('http://localhost:8000/api/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });

      const data = await refreshResponse.json();

      if (refreshResponse.ok) {
        // Save new access token
        localStorage.setItem('access', data.access);

        // Retry original request with new token
        options.headers['Authorization'] = `Bearer ${data.access}`;
        response = await fetch(url, options);
      } else {
        // Refresh failed — log out
        localStorage.clear();
        window.location.href = '/';
      }
    } catch {
      localStorage.clear();
      window.location.href = '/';
    }
  }

  return response;
};
