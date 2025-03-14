import { Socket } from 'socket.io';

interface DisplayData {
  content: string;
  type?: 'image' | 'text';
}

class Screen {
  public currentContent: string | null = null;

  constructor(public id: string, public socket: Socket) {}

  send(data: DisplayData): void {
    if (this.socket) {
      console.log(`Sending to screen ${this.id}:`, data); // Add this log
      this.socket.emit('display', data);
    }
  }

  updateContent(content: string): void {
    this.currentContent = content;
  }
}

export default Screen;
