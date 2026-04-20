const functions = require("firebase-functions");
const nodemailer = require("nodemailer");
const schedule = require("node-schedule");
const admin = require("firebase-admin");

admin.initializeApp();

// Configura los detalles de la cuenta de correo electrónico
const remitente = "federico_hansen@hotmail.com";
const destinatario = "windowsgestionclave@efectivosi.com.ar";
const asunto = "DESBLOQUEO";
const mensaje = "";

// Configura el cronograma para enviar el correo electnpm rónico
schedule.scheduleJob("*/5 * * * *", () => {
  enviarCorreoDesbloqueo();
});

// Función para enviar el correo electrónico
function enviarCorreoDesbloqueo() {
  const transporter = nodemailer.createTransport({
    service: "hotmail",
    auth: {
      user: "federico_hansen@hotmail.com",
      pass: "#super25X",
    },
  });

  // Configura los detalles del correo electrónico
  const mailOptions = {
    from: remitente,
    to: destinatario,
    subject: asunto,
    text: mensaje,
  };

  // Envía el correo electrónico
  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("Error al enviar el correo electrónico:", error);
    } else {
      console.log("Correo electrónico enviado correctamente:", info.response);
    }
  });
}

// Exporta la Cloud Function
exports.desbloquear = functions.https.onRequest((req, res) => {
  enviarCorreoDesbloqueo(); // Ejecuta la función de envío de correo
  res.status(200).send("Cloud Function ejecutada correctamente");
});
