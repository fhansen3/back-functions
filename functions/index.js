const functions = require("firebase-functions");
const admin = require("firebase-admin");
const bodyParser = require("body-parser");

admin.initializeApp();

exports.saveWebhook = functions.https.onRequest((req, res) => {
  console.log('Body completo recibido:', JSON.stringify(req.body, null, 2));

  const webhookData = req.body;

  // Obteniendo la fecha actual en el formato YYYYMMDD
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dateString = `${year}${month}${day}`;

  // Creando la referencia a la base de datos usando la fecha como clave principal
  const webhookRef = admin.database().ref(`webhooks/${dateString}`).push();

  // Guardar el webhook original
  const saveWebhookPromise = webhookRef.set(webhookData);

  // Función para formatear la fecha
  const formatDate = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  // Función para encontrar todos los senders en el objeto
  const findAllSenders = (obj) => {
    console.log('Buscando senders en:', JSON.stringify(obj, null, 2));
    const senders = [];

    // Si el objeto es un array, procesar cada elemento
    if (Array.isArray(obj)) {
      console.log('Es un array, procesando elementos...');
      obj.forEach((item, index) => {
        console.log(`Procesando elemento ${index}:`, JSON.stringify(item, null, 2));
        if (item?.message?.source?.sender) {
          console.log(`Sender encontrado en elemento ${index}:`, item.message.source.sender);
          senders.push(item.message.source.sender);
        }
      });
    } else if (obj?.message?.source?.sender) {
      console.log('Sender encontrado en objeto individual:', obj.message.source.sender);
      senders.push(obj.message.source.sender);
    }

    console.log('Total de senders encontrados:', senders);
    return senders;
  };

  // Encontrar todos los senders en el webhook
  const senders = findAllSenders(webhookData);
  console.log('Senders finales:', senders);

  // Crear fecha con 3 horas menos
  const senderDate = new Date();
  senderDate.setHours(senderDate.getHours() - 3);
  const formattedTime = formatDate(senderDate);

  // Guardar cada sender encontrado
  const saveSendersPromises = senders.map(sender => {
    console.log('Guardando sender:', sender);
    const senderRef = admin.database().ref(`senders/${sender}`);
    return senderRef.set({
      time: formattedTime
    }).then(() => {
      console.log(`Sender ${sender} guardado exitosamente`);
    });
  });

  // Ejecutar todas las operaciones en paralelo
  Promise.all([saveWebhookPromise, ...saveSendersPromises])
    .then(() => {
      res.status(200).send(`Webhook y ${senders.length} sender(s) guardados correctamente`);
    })
    .catch((error) => {
      console.error('Error al guardar:', error);
      res.status(500).send("Error al guardar los datos");
    });
});

// Configurar body-parser para analizar los cuerpos de las solicitudes HTTP
exports.app = functions.https.onRequest((req, res) => {
  bodyParser.json()(req, res, () => {
    // Pasa la solicitud HTTP a la función `saveWebhook`
    exports.saveWebhook(req, res);
  });
});
