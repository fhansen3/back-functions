const functions = require("firebase-functions");
const admin = require("firebase-admin");
const bodyParser = require("body-parser");

admin.initializeApp();

exports.saveWebhook = functions.https.onRequest((req, res) => {
  const webhookData = req.body;
  const webhookRef = admin.database().ref("webhooks_digital").push();
  webhookRef.set(webhookData)
      .then(() => {
        res.status(200).send("Webhook guardado correctamente");
      })
      .catch((error) => {
        console.error(error);
        res.status(500).send("Error al guardar el webhook");
      });
});

// Configurar body-parser para analizar los cuerpos de las solicitudes HTTP
exports.app = functions.https.onRequest((req, res) => {
  bodyParser.json()(req, res, () => {
    // Pasa la solicitud HTTP a la función `saveWebhook`
    exports.saveWebhook(req, res);
  });
});
