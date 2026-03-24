const http = require('http');

const loginOptions = {
  hostname: 'localhost',
  port: 5001,
  path: '/api/crm/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'origin': 'http://localhost:8080'
  }
};

const req = http.request(loginOptions, res => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    const data = JSON.parse(body);
    if (!data.token) {
        console.error('Login failed:', data);
        process.exit(1);
    }
    const token = data.token;
    
    http.get('http://localhost:5001/api/crm/users/hierarchy', { headers: { Authorization: 'Bearer ' + token } }, res2 => {
      let treeBody = '';
      res2.on('data', d => treeBody += d);
      res2.on('end', () => {
        const treeData = JSON.parse(treeBody);
        console.log(JSON.stringify(treeData.data, null, 2));
      });
    });
  });
});

req.on('error', e => console.error(e));
req.write(JSON.stringify({ identifier: 'nilabh_sun', password: 'password123' }));
req.end();
