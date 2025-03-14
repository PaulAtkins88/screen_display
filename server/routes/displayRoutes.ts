import { Server, Socket } from 'socket.io';
import DisplayController from '../controllers/DisplayController';

function setupDisplayRoutes(
  io: Server,
  displayController: DisplayController
): void {
  io.on('connection', (socket: Socket) => {
    let screenId: string | undefined;

    // Send the current list of screens to newly connected clients (controllers)
    const currentScreens = Object.keys(
      displayController.displayManager.getAllScreens()
    );
    console.log('Sending initial screenListUpdate:', currentScreens);
    socket.emit('screenListUpdate', currentScreens);

    socket.on('registerScreen', (requestedId: string | null) => {
      screenId = displayController.displayManager.addScreen(
        socket,
        requestedId
      );
      if (screenId) {
        socket.emit('screenRegistered', screenId); // Still emit to the individual screen
      }
    });

    socket.on('disconnect', () => {
      if (screenId !== undefined) {
        displayController.displayManager.removeScreen(socket);
      }
    });

    socket.on('sendMessage', (data: { screenId: string; message: string }) => {
      displayController.handleMessage(data.screenId, data.message);
    });
    socket.on('sendMessageToAll', (data: { message: string }) => {
      displayController.handleMessageAll(data.message);
    });

    socket.on(
      'sendImage',
      async (data: { screenId: string; image: string }) => {
        console.log(
          `Received image for screen ${data.screenId}. Data length: ${data.image.length}`
        );
        try {
          const imageBuffer = Buffer.from(data.image, 'base64');
          await displayController.handleImage(data.screenId, imageBuffer);
        } catch (error) {
          console.error('Error in sendImage:', error);
        }
      }
    );
    socket.on('sendImageToAll', async (data: { image: string }) => {
      console.log(
        `Received image for all screens. Data length: ${data.image.length}`
      );
      try {
        const imageBuffer = Buffer.from(data.image, 'base64');
        await displayController.handleImageAll(imageBuffer);
      } catch (error) {
        console.error('Error in sendImageToAll:', error);
      }
    });
    //NEW
    socket.on('sendStringToScreens', (data: { str: string }) => {
      console.log('Received string:', data.str);
      displayController.handleString(data.str);
    });
  });
}

export default setupDisplayRoutes;
