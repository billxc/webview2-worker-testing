// dedicated-worker.js
// This is a dedicated worker that can receive messages and perform calculations

import { LogTarget, LogType, MessageType,SendLog } from './shared.js';

class DedicatedWorkerController {
    init() {
        SendLog('Dedicated Worker: Initialized', LogType.Success);
        console.log('Dedicated Worker: Started');

        // Listen for messages from the main thread
        self.addEventListener('message', (event) => {
            SendLog(`Received message: ${JSON.stringify(event.data)}`, LogType.Received);
            const { type } = event.data;

            switch (type) {
                case MessageType.CreateNestedWorker:
                    // Create another dedicated worker from within this worker
                    this.createNestedWorker();
                    break;
                case MessageType.TerminateNestedWorker:
                    // Terminate the nested worker if it exists
                    SendLog('Terminating nested worker...', LogType.Info);
                    console.log('Terminating nested worker...');
                    console.log('Nested Worker before terminate:', this.nestedWorker);
                    this.nestedWorker?.terminate();
                    this.nestedWorker = null;
                    self.postMessage({
                        type: MessageType.NestedWorkerTerminated,
                        timestamp: new Date().toISOString()
                    });
                    console.log('Nested Worker after terminate:', this.nestedWorker);
                    break;
                case MessageType.SendMessageFromMainWorker:
                    SendLog(`Dedicated Worker Sending message to host app: ${event.data.data}`, LogType.Received);
                    event.data.data && chrome.webview.postWebMessage(event.data.data);
                    break;
                case MessageType.SendMessageFromNestedWorker:
                    SendLog(`Request Nested Worker Sending message to host app: ${event.data.data}`, LogType.Received);
                    this.nestedWorker.postMessage(event.data);
                    break;
                default:
                    SendLog(`Unknown message type: ${type}`, LogType.Error);
            }
        });

        // Handle errors
        self.addEventListener('error', (e) => {
            console.error('Dedicated Worker Error:', e);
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

        // Handle unhandled promise rejections
        self.addEventListener('unhandledrejection', function (e) {
            console.error('Dedicated Worker Unhandled Promise Rejection:', e.reason);
            self.postMessage({
                type: 'error',
                data: {
                    message: 'Unhandled Promise Rejection: ' + e.reason,
                    type: 'unhandledrejection'
                },
                timestamp: new Date().toISOString()
            });
        });


        SendLog('Dedicated Worker initialized successfully', LogType.Success);
    }

    onNestedWorkerMessage(event) {
        const data = event.data;
        // SendLog(`Received message from nested worker: ${JSON.stringify(event.data)}`, LogType.Received);
        if (this.maybeHandleLogForward(data)) {
            // Log message was handled
            return;
        }
        switch (data.type) {
            case MessageType.NestedWorkerReady:
                SendLog(`Nested Worker is Ready`, LogType.Success);
                self.postMessage({
                    type: MessageType.NestedWorkerCreated,
                    timestamp: new Date().toISOString()
                });
                break;
            default:
                break;
        }
    }

    // Function to create a nested worker (worker creating another worker)
    createNestedWorker() {
        try {
            SendLog('Creating nested worker');
            this.nestedWorker = new Worker('nested-worker.js', { type: 'module' });
            this.nestedWorker.addEventListener('message', event => this.onNestedWorkerMessage(event));

            this.nestedWorker.addEventListener('error', function (e) {
                console.error('Dedicated Worker: Nested worker error:', e);
                self.postMessage({
                    type: MessageType.NestedWorkerError,
                    data: {
                        message: e.message,
                        filename: e.filename,
                        lineno: e.lineno
                    },
                    timestamp: new Date().toISOString()
                });
            });

        } catch (error) {
            console.error('Dedicated Worker: Failed to create nested worker:', error);
            self.postMessage({
                type: MessageType.NestedWorkerError,
                data: {
                    message: 'Failed to create nested worker: ' + error.message
                },
                timestamp: new Date().toISOString()
            });
        }
    }

    maybeHandleLogForward(message) {
        // Forward log messages from nested worker to main thread
        if (message.type == MessageType.Log) {
            self.postMessage({
                type: MessageType.LogForward,
                originalMessage: message,
                originalTarget: LogTarget.NestedWorker,
                timestamp: new Date().toISOString()
            });
        }
        return message.type === MessageType.Log;
    }

}

(new DedicatedWorkerController()).init();