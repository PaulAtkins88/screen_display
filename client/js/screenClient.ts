const socket: SocketIOClient.Socket = io();
const contentDiv = document.getElementById('content') as HTMLDivElement;

let myScreenId: string | null = null;

// Get screen ID from URL
const urlParams = new URLSearchParams(window.location.search);
let screenId = urlParams.get('screenId');

socket.on('connect', () => {
  console.log('Connected to server');
  socket.emit('registerScreen', screenId);
});

socket.on('screenRegistered', (assignedScreenId: string) => {
  myScreenId = assignedScreenId;
  screenId = myScreenId; // Ensure screenId is updated.
  console.log(`Registered as screen ${myScreenId}`);
  if (!urlParams.get('screenId')) {
    // Update URL if no screenId was provided
    const newUrl = `${window.location.href}?screenId=${myScreenId}`;
    window.history.replaceState({ path: newUrl }, '', newUrl);
  }
  contentDiv.innerHTML = `Screen ID: ${myScreenId}`; // Initial display
  // Send a "ready" signal (for synchronization)
  socket.emit('ready');
});

interface DisplayData {
  content: string;
  type?: 'image' | 'text';
}

socket.on('display', (data: DisplayData) => {
  console.log('Received display data:', data);
  if (data.type === 'image') {
    const img = new Image();
    img.onload = () => {
      // If the image loads successfully, set it as the content
      contentDiv.innerHTML = `<img src="data:image/png;base64,${data.content}" alt="Display Image" style="width: 100%; height: 100%; object-fit: contain;">`;
    };
    img.onerror = () => {
      // If there's an error loading the image, log it
      console.error('Error loading image:', data.content);
      contentDiv.innerHTML = 'Error loading image.';
    };
    img.src = `data:image/png;base64,${data.content}`;
  } else {
    contentDiv.innerHTML = data.content;
  }
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  contentDiv.innerHTML = 'Disconnected. Attempting to reconnect...';
});
