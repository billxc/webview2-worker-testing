// shared-worker.js
// This is a shared worker that can be accessed by multiple contexts

console.log('Shared Worker: Started');

// Keep track of connected ports
const connectedPorts = new Set();
let messageCount = 0;
let connectionCount = 0;

// Listen for new connections
self.addEventListener('connect', function(e) {
    connectionCount++;
    const port = e.ports[0];
    connectedPorts.add(port);

    console.log(`Shared Worker: New connection established. Total connections: ${connectedPorts.size}`);

    // Send welcome message to the new connection
    port.postMessage({
        type: 'connection_established',
        data: {
            message: 'Connected to shared worker',
            connectionId: connectionCount,
            totalConnections: connectedPorts.size
        },
        timestamp: new Date().toISOString()
    });

    // Notify all other connected ports about the new connection
    broadcastToOtherPorts(port, {
        type: 'new_connection',
        data: {
            message: 'A new client connected to the shared worker',
            connectionId: connectionCount,
            totalConnections: connectedPorts.size
        },
        timestamp: new Date().toISOString()
    });

    // Listen for messages from this port
    port.addEventListener('message', function(e) {
        messageCount++;
        console.log('Shared Worker: Received message:', e.data);

        const { type, data, id } = e.data;

        switch(type) {
            case 'greeting':
                port.postMessage({
                    type: 'response',
                    id: id,
                    data: `Hello from Shared Worker! Message #${messageCount} from connection #${connectionCount}`,
                    timestamp: new Date().toISOString()
                });
                break;

            case 'broadcast':
                // Broadcast message to all connected ports
                broadcastToAllPorts({
                    type: 'broadcast_message',
                    id: id,
                    data: {
                        message: data.message,
                        sender: `Connection #${connectionCount}`,
                        originalData: data
                    },
                    timestamp: new Date().toISOString()
                });
                break;

            case 'get_status':
                port.postMessage({
                    type: 'status_response',
                    id: id,
                    data: {
                        totalConnections: connectedPorts.size,
                        totalMessages: messageCount,
                        uptime: performance.now(),
                        connections: Array.from(connectedPorts).map((p, index) => ({
                            id: index + 1,
                            isActive: p === port
                        }))
                    },
                    timestamp: new Date().toISOString()
                });
                break;

            case 'calculate_shared':
                // Perform calculation and broadcast result to all ports
                const result = performSharedCalculation(data.operation, data.numbers);
                broadcastToAllPorts({
                    type: 'shared_calculation_result',
                    id: id,
                    data: {
                        operation: data.operation,
                        numbers: data.numbers,
                        result: result,
                        calculatedBy: `Connection #${connectionCount}`
                    },
                    timestamp: new Date().toISOString()
                });
                break;

            case 'shared_counter':
                // Increment a shared counter
                if (!self.sharedCounter) {
                    self.sharedCounter = 0;
                }
                self.sharedCounter += (data.increment || 1);

                broadcastToAllPorts({
                    type: 'shared_counter_update',
                    id: id,
                    data: {
                        counter: self.sharedCounter,
                        increment: data.increment || 1,
                        updatedBy: `Connection #${connectionCount}`
                    },
                    timestamp: new Date().toISOString()
                });
                break;

            case 'create_nested_worker':
                // Create a dedicated worker from within the shared worker
                createNestedWorkerFromShared(port);
                break;

            case 'ping':
                port.postMessage({
                    type: 'pong',
                    id: id,
                    data: {
                        message: 'Shared worker is alive',
                        connectionId: connectionCount,
                        totalConnections: connectedPorts.size
                    },
                    timestamp: new Date().toISOString()
                });
                break;

            default:
                port.postMessage({
                    type: 'error',
                    id: id,
                    data: `Unknown message type: ${type}`,
                    timestamp: new Date().toISOString()
                });
        }
    });

    // Handle port closure
    port.addEventListener('close', function() {
        console.log('Shared Worker: Port closed');
        connectedPorts.delete(port);

        // Notify remaining ports about disconnection
        broadcastToAllPorts({
            type: 'connection_closed',
            data: {
                message: 'A client disconnected from the shared worker',
                totalConnections: connectedPorts.size
            },
            timestamp: new Date().toISOString()
        });
    });

    // Start listening for messages on this port
    port.start();
});

// Handle errors
self.addEventListener('error', function(e) {
    console.error('Shared Worker Error:', e);
    broadcastToAllPorts({
        type: 'worker_error',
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
self.addEventListener('unhandledrejection', function(e) {
    console.error('Shared Worker Unhandled Promise Rejection:', e.reason);
    broadcastToAllPorts({
        type: 'worker_error',
        data: {
            message: 'Unhandled Promise Rejection: ' + e.reason,
            type: 'unhandledrejection'
        },
        timestamp: new Date().toISOString()
    });
});

// Function to broadcast message to all connected ports
function broadcastToAllPorts(message) {
    console.log(`Shared Worker: Broadcasting to ${connectedPorts.size} ports:`, message);

    connectedPorts.forEach(port => {
        try {
            port.postMessage(message);
        } catch (error) {
            console.error('Shared Worker: Error sending message to port:', error);
            connectedPorts.delete(port);
        }
    });
}

// Function to broadcast message to all ports except the sender
function broadcastToOtherPorts(senderPort, message) {
    console.log(`Shared Worker: Broadcasting to ${connectedPorts.size - 1} other ports:`, message);

    connectedPorts.forEach(port => {
        if (port !== senderPort) {
            try {
                port.postMessage(message);
            } catch (error) {
                console.error('Shared Worker: Error sending message to port:', error);
                connectedPorts.delete(port);
            }
        }
    });
}

// Function to perform shared calculations
function performSharedCalculation(operation, numbers) {
    switch(operation) {
        case 'add':
            return numbers.reduce((sum, num) => sum + num, 0);
        case 'multiply':
            return numbers.reduce((product, num) => product * num, 1);
        case 'average':
            return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
        case 'max':
            return Math.max(...numbers);
        case 'min':
            return Math.min(...numbers);
        case 'sum_of_squares':
            return numbers.reduce((sum, num) => sum + (num * num), 0);
        default:
            throw new Error(`Unknown operation: ${operation}`);
    }
}

// Function to create a nested worker from within the shared worker
function createNestedWorkerFromShared(port) {
    try {
        console.log('Shared Worker: Creating nested dedicated worker');

        const nestedWorker = new Worker('nested-worker.js');

        nestedWorker.addEventListener('message', function(e) {
            console.log('Shared Worker: Received message from nested worker:', e.data);

            // Send the nested worker's message to the requesting port
            port.postMessage({
                type: 'nested_worker_message_from_shared',
                data: {
                    source: 'nested_worker_from_shared',
                    originalMessage: e.data
                },
                timestamp: new Date().toISOString()
            });

            // Also broadcast to other ports
            broadcastToOtherPorts(port, {
                type: 'nested_worker_broadcast',
                data: {
                    source: 'nested_worker_from_shared',
                    message: 'Nested worker created by shared worker sent a message',
                    originalMessage: e.data
                },
                timestamp: new Date().toISOString()
            });
        });

        nestedWorker.addEventListener('error', function(e) {
            console.error('Shared Worker: Nested worker error:', e);
            port.postMessage({
                type: 'nested_worker_error_from_shared',
                data: {
                    message: e.message,
                    filename: e.filename,
                    lineno: e.lineno
                },
                timestamp: new Date().toISOString()
            });
        });

        // Send a message to the nested worker
        nestedWorker.postMessage({
            type: 'greeting',
            data: 'Hello from parent shared worker!',
            timestamp: new Date().toISOString()
        });

        port.postMessage({
            type: 'nested_worker_created_from_shared',
            data: 'Nested worker created successfully from shared worker',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Shared Worker: Failed to create nested worker:', error);
        port.postMessage({
            type: 'nested_worker_error_from_shared',
            data: {
                message: 'Failed to create nested worker: ' + error.message
            },
            timestamp: new Date().toISOString()
        });
    }
}

console.log('Shared Worker: Initialization complete');