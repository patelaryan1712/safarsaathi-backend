const fs = require('fs');

async function test() {
  try {
    const tokenRes = await fetch('http://localhost:4000/drivers/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'd@gmail.com',
        password: 'password'
      })
    });
    const tokenData = await tokenRes.json();
    const token = tokenData.token;
    console.log(tokenData);
    
    // Create a dummy image
    fs.writeFileSync('dummy.jpg', 'fake image data');
    
    const formData = new FormData();
    formData.append('document', new Blob([fs.readFileSync('dummy.jpg')], { type: 'image/jpeg' }), 'dummy.jpg');
    formData.append('document_type', 'aadhaar');
    
    const res = await fetch('http://localhost:4000/drivers/documents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });
    
    const json = await res.json();
    console.log("SUCCESS:", json);
  } catch (err) {
    console.log("ERROR:", err.message);
  }
}
test();
