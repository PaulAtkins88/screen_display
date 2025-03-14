import DisplayManager from '../core/DisplayManager';
import ImageSplitter from '../core/ImageSplitter';

class DisplayController {
  private imageSplitter: ImageSplitter;

  constructor(public displayManager: DisplayManager) {
    this.imageSplitter = new ImageSplitter();
  }

  handleMessage(screenId: string, message: string): void {
    this.displayManager.displayMessage(screenId, message);
  }
  handleMessageAll(message: string): void {
    this.displayManager.displayMessageToAll(message);
  }

  async handleImage(screenId: string, imageBuffer: Buffer): Promise<void> {
    try {
      const tiles = await this.imageSplitter.splitImage(imageBuffer);
      console.log(
        `Split image into ${tiles.length} tiles for screen ${screenId}`
      );
      const screen = this.displayManager.getScreen(screenId);

      if (screen) {
        const tileIndex = parseInt(screenId, 10);
        if (tiles[tileIndex]) {
          console.log(
            `Sending tile ${tileIndex} (row ${tiles[tileIndex].row}, col ${tiles[tileIndex].col}) to screen ${screenId}. Data length: ${tiles[tileIndex].data.length}`
          ); // Log tile details and data length
          this.displayManager.displayImage(screenId, tiles[tileIndex].data);
        } else {
          console.error(`Tile index out of bounds for screen ${screenId}`);
        }
      } else {
        console.error(`Screen ${screenId} not found.`);
      }
    } catch (error) {
      console.error('Error handling image:', error);
    }
  }
  async handleImageAll(imageBuffer: Buffer): Promise<void> {
    try {
      const tiles = await this.imageSplitter.splitImage(imageBuffer);
      console.log(`Split image into ${tiles.length} tiles`);
      const allScreens = this.displayManager.getAllScreens();

      for (let i = 0; i < tiles.length; i++) {
        const screenId = i.toString();
        if (allScreens[screenId]) {
          console.log(
            `Sending tile ${i} (row ${tiles[i].row}, col ${tiles[i].col}) to screen ${screenId}. Data length: ${tiles[i].data.length}`
          ); // Log sending and data length
          this.displayManager.displayImage(screenId, tiles[i].data);
        }
      }
    } catch (error) {
      console.error('Error handling image:', error);
    }
  }

  handleString(str: string): void {
    if (str.length !== 10) {
      console.error('Invalid string length. Must be 10 characters.');
      return; // Or throw an error, send an error message back, etc.
    }

    const allScreens = this.displayManager.getAllScreens();
    const screenIds = Object.keys(allScreens).sort(
      (a, b) => parseInt(a) - parseInt(b)
    ); // Ensure correct order

    for (let i = 0; i < screenIds.length; i++) {
      const screenId = screenIds[i];
      const char = str[i]; // Get the character at the corresponding index

      if (allScreens[screenId] && char !== undefined) {
        // Make sure screen exists and char is valid
        this.displayManager.displayMessage(screenId, char);
      } else {
        console.warn(
          `Skipping screen ${screenId} (not found or no character at index ${i})`
        );
      }
    }
  }
}

export default DisplayController;
