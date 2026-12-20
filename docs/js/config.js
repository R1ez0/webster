const LOCAL_API = 'http://localhost:3000/api';
const PUBLIC_API = 'https://webster-api.onrender.com/api';

const API_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? LOCAL_API
    : PUBLIC_API;
