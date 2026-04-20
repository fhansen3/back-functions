const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.web = functions.https.onRequest((req, res) => {
  const name = req.query.name || "mundo";
  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <title>Mi aplicación</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f0f0f0;
      }
      .container {
        margin: 0 auto;
        padding: 20px;
        max-width: 800px;
        background-color: #fff;
        border-radius: 5px;
        box-shadow: 0px 2px 4px rgba(0,0,0,0.1);
      }
      h1 {
        font-size: 32px;
        margin-bottom: 20px;
        text-align: center;
      }
      p {
        font-size: 18px;
        line-height: 1.5;
        margin-bottom: 20px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>Bienvenido a mi aplicación</h1>
      <p>Hola, <strong>${name}</strong>. 
      ¡Gracias por visitar mi sitio web!</p>
    </div>
  </body>
  </html>`;
  res.send(html);
});
