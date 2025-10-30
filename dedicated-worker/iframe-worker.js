// iframe-worker.js
// This worker runs inside an iframe

import { LogType, SendLog } from './shared.js';

// Listen for messages from the iframe
self.addEventListener('message', function(e) {
    console.log('IFrame Worker: Received message:', e.data);
    const { type, id } = e.data;

    switch(type) {
        case MessageType.SendMessageFromMainWorker:
            SendLog(`IFrame Worker Sending message to host app: ${e.data.data}`, LogType.Received);
            e.data.data && self.chrome.webview.postWebMessage(e.data.data);
            break;
        default:
            self.postMessage({
                type: 'error',
                id: id,
                data: `Unknown message type: ${type}`,
                timestamp: new Date().toISOString()
            });
    }
});

// Handle errors
self.addEventListener('error', function(e) {
    console.error('IFrame Worker Error:', e);
    self.postMessage({
        type: 'error',
        data: {
            message: e.message,
            filename: e.filename,
            lineno: e.lineno,
            colno: e.colno
        },
        timestamp: new Date().toISOString()
    });
});

SendLog('IFrame Worker Initialization complete', LogType.Success);
