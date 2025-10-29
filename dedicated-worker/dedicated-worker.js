// dedicated-worker.js
// This is a dedicated worker that can receive messages and perform calculations

import { LogTarget, LogType, MessageType } from './shared.js';


class DedicatedWorkerController {
    constructor() {

    }

    init() {
        this.nestedWorker = null;

        SendLog('Dedicated Worker: Initialized', 'success');
        console.log('Dedicated Worker: Started');

        // Listen for messages from the main thread
        self.addEventListener('message', function (e) {
            SendLog(`Received message: ${JSON.stringify(e.data)}`, LogType.Received);
            const { type } = e.data;

            switch (type) {
                case MessageType.CreateNestedWorker:
                    // Create another dedicated worker from within this worker
                    createNestedWorker();
                    break;
                case MessageType.TerminateNestedWorker:
                    // Terminate the nested worker if it exists
                    SendLog('Terminating nested worker...', LogType.Info);

                    break;
                default:
                    SendLog(`Unknown message type: ${type}`, LogType.Error);
            }
        });

        // Handle errors
        self.addEventListener('error', function (e) {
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




        // Function to create a nested worker (worker creating another worker)
        function createNestedWorker() {
            try {
                console.log('Dedicated Worker: Creating nested worker');

                const nestedWorker = new Worker('nested-worker.js', { type: 'module' });

                nestedWorker.addEventListener('message', function (event) {
                    const data = event.data;
                    SendLog(`Received message from nested worker: ${JSON.stringify(event.data)}`, LogType.Received);
                    if (maybeHandleLogForward(data)) {
                        // Log message was handled
                        return;
                    }
                    switch (data.type) {
                        case MessageType.NestedWorkerReady:
                            self.postMessage({
                                type: MessageType.NestedWorkerReady,
                                data: data.data,
                                timestamp: new Date().toISOString()
                            });
                            break;
                        default:
                            break;
                    }
                });

                nestedWorker.addEventListener('error', function (e) {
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
                    type: 'nested_worker_error',
                    data: {
                        message: 'Failed to create nested worker: ' + error.message
                    },
                    timestamp: new Date().toISOString()
                });
            }
        }

        function maybeHandleLogForward(message) {
            // Forward log messages to the main thread
            console.log('Maybe handling log forward:', message);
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

        SendLog('Dedicated Worker initialized successfully', LogType.Success);
    }

}


function SendLog(message, logType = 'info') {
    console.log(`Dedicated Worker Log [${logType}]:`, message);
    self.postMessage({
        type: MessageType.Log,
        data: message,
        logType: logType,
        timestamp: new Date().toISOString()
    });
}

(new DedicatedWorkerController()).init();