import sharp from 'sharp';
import config from '../config';

interface Tile {
  data: string;
  row: number;
  col: number;
}

class ImageSplitter {
  async splitImage(imageBuffer: Buffer): Promise<Tile[]> {
    console.log('splitImage called.  imageBuffer length:', imageBuffer.length); // Log buffer length
    try {
      const image = sharp(imageBuffer);
      const metadata = await image.metadata();
      console.log('Image metadata:', metadata); // Log metadata

      const { width, height } = metadata;

      if (!width || !height) {
        throw new Error('Invalid image dimensions');
      }

      const tileWidth = Math.floor(width / config.gridCols);
      const tileHeight = Math.floor(height / config.gridRows);
      console.log(`Tile dimensions: ${tileWidth} x ${tileHeight}`); // Log tile dimensions
      const tiles: Tile[] = [];

      for (let row = 0; row < config.gridRows; row++) {
        for (let col = 0; col < config.gridCols; col++) {
          const left = col * tileWidth;
          const top = row * tileHeight;

          // Handle edge cases (last row/column)
          const currentTileWidth =
            col === config.gridCols - 1 ? width - left : tileWidth;
          const currentTileHeight =
            row === config.gridRows - 1 ? height - top : tileHeight;

          console.log(
            `Creating tile: row=${row}, col=${col}, left=${left}, top=${top}, width=${currentTileWidth}, height=${currentTileHeight}`
          ); // Log tile creation details

          const tileBuffer = await image
            .extract({
              left,
              top,
              width: currentTileWidth,
              height: currentTileHeight
            })
            .toBuffer();

          tiles.push({
            data: tileBuffer.toString('base64'),
            row,
            col
          });
        }
      }
      console.log(`Created ${tiles.length} tiles`);
      return tiles;
    } catch (error) {
      console.error('Error splitting image:', error);
      throw error;
    }
  }
}

export default ImageSplitter;
