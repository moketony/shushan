module.exports = {
  apps: [{
    name: 'classics-distill',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    cwd: '/root/dushu',
    env: {
      NODE_ENV: 'production',
      PORT: '3000',
    },
    instances: 1,
    exec_mode: 'fork',
    max_memory_restart: '500M',
  }]
};
