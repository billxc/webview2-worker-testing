// nested-worker.js
// This worker is created by other workers (both dedicated and shared workers)

import { LogTarget, LogType, MessageType,SendLog } from './shared.js';

// Listen for messages from the parent worker
self.addEventListener('message', function(e) {
    console.log('Nested Worker: Received message:', e.data);
    const { type, data, id } = e.data;

    switch(type) {
        case MessageType.SendMessageFromNestedWorker:
            SendLog(`Nested Worker Sending message to host app: ${e.data.data}`, LogType.Received);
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
    console.error('Nested Worker Error:', e);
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

// Send a ready message when the nested worker is initialized
self.postMessage({
    type: MessageType.NestedWorkerReady,
    timestamp: new Date().toISOString()
});

SendLog('Nested Worker Initialization complete', LogType.Success);