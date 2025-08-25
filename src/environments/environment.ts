export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000/api',

  socketIo: {
    serverUrl: 'http://localhost:6001',
    options: {
      transports: ['websocket'],
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 3000,
      withCredentials: true,
    },
  },

  pusher: {
    key: '59fc9c8171b83a3e0246',
    cluster: 'mt1',
  },
};
