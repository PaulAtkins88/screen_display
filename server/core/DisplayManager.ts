import { Server, Socket } from 'socket.io';
import config from '../config';
import Screen from './Screen';

class DisplayManager {
  private screens: { [id: string]: Screen } = {};
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  addScreen(socket: Socket, requestedId: string | null): string {
    // Use the requested ID if provided and available
    const screenId =
      requestedId !== null && this.screens[requestedId] === undefined
        ? requestedId
        : this.findAvailableScreenId();

    if (this.screens[screenId]) {
      // Handle the case where the requested ID is already taken.
      console.warn(`Screen ID ${screenId} already in use.  Reassigning.`);

      socket.disconnect(true);
      return '';
    }

    const screen = new Screen(screenId, socket);
    this.screens[screenId] = screen;
    console.log(
      `Screen ${screenId} connected. Total screens: ${
        Object.keys(this.screens).length
      }`
    );
    this.io.emit('screenListUpdate', Object.keys(this.screens));
    return screenId;
  }
  private findAvailableScreenId(): string {
    for (let i = 0; i < config.gridRows * config.gridCols; i++) {
      const id = i.toString();
      if (!this.screens[id]) {
        return id;
      }
    }
    throw new Error('No available screen IDs.');
  }

  removeScreen(socket: Socket): void {
    for (const id in this.screens) {
      if (this.screens[id].socket === socket) {
        delete this.screens[id];
        console.log(
          `Screen ${id} disconnected. Total screens: ${
            Object.keys(this.screens).length
          }`
        );
        this.io.emit('screenListUpdate', Object.keys(this.screens));
        break;
      }
    }
  }

  getScreen(screenId: string): Screen | undefined {
    return this.screens[screenId];
  }
  getAllScreens(): { [id: string]: Screen } {
    return this.screens;
  }

  displayMessage(screenId: string, message: string): void {
    const screen = this.getScreen(screenId);
    if (screen) {
      screen.send({ content: message, type: 'text' });
      screen.updateContent(message);
    } else {
      console.error(`Screen ${screenId} not found.`);
    }
  }
  displayMessageToAll(message: string): void {
    for (const screenId in this.screens) {
      this.displayMessage(screenId, message);
    }
  }

  displayImage(screenId: string, imageData: string): void {
    const screen = this.getScreen(screenId);
    if (screen) {
      console.log('displayImage', screenId);
      screen.send({ content: imageData, type: 'image' });
      screen.updateContent(imageData);
    } else {
      console.error(`Screen ${screenId} not found.`);
    }
  }
}

export default DisplayManager;
