// nested-worker.js
// This worker is created by other workers (both dedicated and shared workers)

import { LogTarget, LogType, MessageType } from './shared.js';

console.log('Nested Worker: Started');

let messageCount = 0;

// Listen for messages from the parent worker
self.addEventListener('message', function(e) {
    messageCount++;
    console.log('Nested Worker: Received message:', e.data);

    const { type, data, id } = e.data;

    switch(type) {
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

function SendLog(message, logType = 'info') {
    console.log(`Dedicated Worker Log [${logType}]:`, message);
    self.postMessage({
        type: MessageType.Log,
        data: message,
        logType: logType,
        timestamp: new Date().toISOString()
    });
}

SendLog('Nested Worker: Initialization complete', LogType.Success);