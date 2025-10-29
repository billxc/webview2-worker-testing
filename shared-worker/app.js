// app.js - Shared Worker Sample Application
// Main application script for WebView2 Shared Worker Testing Sample

class SharedWorkerManager {
    constructor() {
        this.sharedWorker = null;
        this.messageId = 0;
        this.connectionId = null;
        this.totalConnections = 0;

        this.initializeEventListeners();
        this.updateStatus();
        this.logInitialMessages();
    }

    // Generate unique message ID
    generateMessageId() {
        return ++this.messageId;
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Shared Worker controls
        document.getElementById('connectSharedWorker').addEventListener('click', () => {
            this.connectSharedWorker();
        });

        document.getElementById('disconnectSharedWorker').addEventListener('click', () => {
            this.disconnectSharedWorker();
        });

        document.getElementById('sendToSharedWorker').addEventListener('click', () => {
            this.sendToSharedWorker();
        });

        document.getElementById('sendSpecialMessage').addEventListener('click', () => {
            this.sendSpecialMessage();
        });

        // Allow Enter key to send message
        document.getElementById('sharedWorkerMessage').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendToSharedWorker();
            }
        });

        // Multi-instance testing
        document.getElementById('openNewWindow').addEventListener('click', () => {
            this.openNewWindow();
        });

        document.getElementById('openNewTab').addEventListener('click', () => {
            this.openNewTab();
        });

        // Shared state management
        document.getElementById('incrementCounter').addEventListener('click', () => {
            this.incrementCounter(1);
        });

        document.getElementById('incrementBy5').addEventListener('click', () => {
            this.incrementCounter(5);
        });

        document.getElementById('getCounter').addEventListener('click', () => {
            this.getCounter();
        });

        // Nested worker from shared worker
        document.getElementById('createNestedFromShared').addEventListener('click', () => {
            this.createNestedFromShared();
        });

        // IFrame controls
        document.getElementById('loadIframe').addEventListener('click', () => {
            this.loadIframe();
        });

        document.getElementById('unloadIframe').addEventListener('click', () => {
            this.unloadIframe();
        });

        // Clear output
        document.getElementById('clearOutput').addEventListener('click', () => {
            document.getElementById('sharedWorkerOutput').innerHTML = '';
        });
    }

    // Log initial messages
    logInitialMessages() {
        setTimeout(() => {
            this.logOutput('sharedWorkerOutput', 'WebView2 Shared Worker Sample Loaded', 'info');
            this.logOutput('sharedWorkerOutput', 'Click "Connect to Shared Worker" to start testing', 'info');
            this.logOutput('sharedWorkerOutput', 'Open multiple windows/tabs to test shared functionality', 'info');
        }, 500);
    }

    // Connect to shared worker
    connectSharedWorker() {
        try {
            this.sharedWorker = new SharedWorker('shared-worker.js');
            this.sharedWorker.port.start();

            this.sharedWorker.port.addEventListener('message', (e) => {
                this.handleSharedWorkerMessage(e.data);
            });

            this.sharedWorker.addEventListener('error', (e) => {
                this.logOutput('sharedWorkerOutput', `❌ ERROR: ${e.message}`, 'error');
                console.error('Shared Worker Error:', e);
            });

            this.logOutput('sharedWorkerOutput', '✅ Connected to Shared Worker', 'success');
            this.logOutput('sharedWorkerOutput', `📍 Worker Script URI: ${window.location.origin}/shared-worker/shared-worker.js`, 'info');
            this.logOutput('sharedWorkerOutput', `🌍 Worker Origin: ${window.location.origin}`, 'info');
            this.logOutput('sharedWorkerOutput', `🏠 Top Level Origin: ${window.location.origin}`, 'info');

            // Enable/disable buttons
            document.getElementById('connectSharedWorker').disabled = true;
            document.getElementById('disconnectSharedWorker').disabled = false;
            document.getElementById('sendToSharedWorker').disabled = false;
            document.getElementById('sendSpecialMessage').disabled = false;
            document.getElementById('incrementCounter').disabled = false;
            document.getElementById('incrementBy5').disabled = false;
            document.getElementById('getCounter').disabled = false;
            document.getElementById('createNestedFromShared').disabled = false;

            this.updateStatus();

            // Send initial test messages
            setTimeout(() => {
                this.sendMessageToSharedWorker('greeting', 'Hello from main thread!');
                this.sendMessageToSharedWorker('get_status', {});
            }, 100);

        } catch (error) {
            this.logOutput('sharedWorkerOutput', `❌ Failed to connect to shared worker: ${error.message}`, 'error');
            console.error('Failed to connect to shared worker:', error);
        }
    }

    // Disconnect from shared worker
    disconnectSharedWorker() {
        if (this.sharedWorker) {
            this.sharedWorker.port.close();
            this.sharedWorker = null;

            this.logOutput('sharedWorkerOutput', '🛑 Disconnected from Shared Worker', 'info');

            // Enable/disable buttons
            document.getElementById('connectSharedWorker').disabled = false;
            document.getElementById('disconnectSharedWorker').disabled = true;
            document.getElementById('sendToSharedWorker').disabled = true;
            document.getElementById('sendSpecialMessage').disabled = true;
            document.getElementById('incrementCounter').disabled = true;
            document.getElementById('incrementBy5').disabled = true;
            document.getElementById('getCounter').disabled = true;
            document.getElementById('createNestedFromShared').disabled = true;

            this.updateStatus();
        }
    }

    // Send message to shared worker
    sendToSharedWorker() {
        const messageInput = document.getElementById('sharedWorkerMessage');
        const message = messageInput.value.trim();

        if (message && this.sharedWorker) {
            this.sendMessageToSharedWorker('broadcast', { message: message });
            messageInput.value = '';
        }
    }

    // Send special message based on dropdown selection
    sendSpecialMessage() {
        const messageType = document.getElementById('messageType').value;

        switch(messageType) {
            case 'greeting':
                this.sendMessageToSharedWorker('greeting', 'Special greeting from UI!');
                break;
            case 'broadcast':
                this.sendMessageToSharedWorker('broadcast', { message: 'Broadcast message from UI!' });
                break;
            case 'get_status':
                this.sendMessageToSharedWorker('get_status', {});
                break;
            case 'shared_counter':
                this.sendMessageToSharedWorker('shared_counter', { increment: 1 });
                break;
            case 'calculate_shared':
                this.sendMessageToSharedWorker('calculate_shared', {
                    operation: 'add',
                    numbers: [10, 20, 30, 40, 50]
                });
                break;
            case 'ping':
                this.sendMessageToSharedWorker('ping', {});
                break;
        }
    }

    // Helper to send structured message to shared worker
    sendMessageToSharedWorker(type, data) {
        if (this.sharedWorker) {
            const messageId = this.generateMessageId();
            this.sharedWorker.port.postMessage({
                type: type,
                data: data,
                id: messageId
            });

            this.logOutput('sharedWorkerOutput', `📤 Sent: ${JSON.stringify({ type, data })}`, 'sent');
        }
    }

    // Handle messages from shared worker
    handleSharedWorkerMessage(message) {
        this.logOutput('sharedWorkerOutput', `📥 Received: ${JSON.stringify(message)}`, 'received');

        // Handle specific message types
        switch (message.type) {
            case 'connection_established':
                this.logOutput('sharedWorkerOutput', `✅ ${message.data.message}`, 'success');
                this.connectionId = message.data.connectionId;
                this.totalConnections = message.data.totalConnections;
                document.getElementById('connectionId').textContent = this.connectionId;
                document.getElementById('totalConnections').textContent = this.totalConnections;
                this.updateWorkerProperties();
                break;

            case 'broadcast_message':
                this.logOutput('sharedWorkerOutput', `📢 Broadcast from ${message.data.sender}: ${message.data.message}`, 'broadcast');
                break;

            case 'status_response':
                this.logOutput('sharedWorkerOutput', `📊 Status: ${message.data.totalConnections} connections, ${message.data.totalMessages} messages`, 'info');
                this.totalConnections = message.data.totalConnections;
                document.getElementById('totalConnections').textContent = this.totalConnections;
                document.getElementById('connectionCount').textContent = this.totalConnections;
                break;

            case 'shared_counter_update':
                this.logOutput('sharedWorkerOutput', `🔢 Shared counter: ${message.data.counter} (updated by ${message.data.updatedBy})`, 'info');
                document.getElementById('counterValue').textContent = message.data.counter;
                document.getElementById('lastUpdatedBy').textContent = message.data.updatedBy;
                break;

            case 'new_connection':
                this.logOutput('sharedWorkerOutput', `🔗 ${message.data.message} (Total: ${message.data.totalConnections})`, 'info');
                this.totalConnections = message.data.totalConnections;
                document.getElementById('totalConnections').textContent = this.totalConnections;
                document.getElementById('connectionCount').textContent = this.totalConnections;
                break;

            case 'connection_closed':
                this.logOutput('sharedWorkerOutput', `❌ ${message.data.message} (Remaining: ${message.data.totalConnections})`, 'info');
                this.totalConnections = message.data.totalConnections;
                document.getElementById('totalConnections').textContent = this.totalConnections;
                document.getElementById('connectionCount').textContent = this.totalConnections;
                break;

            case 'shared_calculation_result':
                this.logOutput('sharedWorkerOutput', `🧮 Shared calculation: ${message.data.operation}(${message.data.numbers.join(', ')}) = ${message.data.result} (by ${message.data.calculatedBy})`, 'success');
                break;

            case 'nested_worker_created_from_shared':
                this.logOutput('nestedWorkerOutput', '✅ ' + message.data, 'success');
                break;

            case 'nested_worker_message_from_shared':
                this.logOutput('nestedWorkerOutput', `📥 From nested worker: ${JSON.stringify(message.data)}`, 'received');
                break;

            case 'nested_worker_broadcast':
                this.logOutput('nestedWorkerOutput', `📢 Broadcast: ${message.data.message}`, 'broadcast');
                break;

            case 'nested_worker_error_from_shared':
                this.logOutput('nestedWorkerOutput', `❌ Nested worker error: ${message.data.message}`, 'error');
                break;

            case 'pong':
                this.logOutput('sharedWorkerOutput', `🏓 Pong received: ${JSON.stringify(message.data)}`, 'success');
                break;

            case 'worker_error':
                this.logOutput('sharedWorkerOutput', `❌ Worker error: ${message.data.message || message.data}`, 'error');
                break;
        }
    }

    // Open new window for multi-instance testing
    openNewWindow() {
        const newWindow = window.open(window.location.href, '_blank', 'width=800,height=600');
        if (newWindow) {
            this.logOutput('sharedWorkerOutput', '🪟 New window opened for multi-instance testing', 'info');
        } else {
            this.logOutput('sharedWorkerOutput', '❌ Failed to open new window (popup blocked?)', 'error');
        }
    }

    // Open new tab for multi-instance testing
    openNewTab() {
        const newTab = window.open(window.location.href, '_blank');
        if (newTab) {
            this.logOutput('sharedWorkerOutput', '📑 New tab opened for multi-instance testing', 'info');
        } else {
            this.logOutput('sharedWorkerOutput', '❌ Failed to open new tab (popup blocked?)', 'error');
        }
    }

    // Increment shared counter
    incrementCounter(amount) {
        if (this.sharedWorker) {
            this.sendMessageToSharedWorker('shared_counter', { increment: amount });
        }
    }

    // Get current counter value
    getCounter() {
        if (this.sharedWorker) {
            this.sendMessageToSharedWorker('get_status', {});
        }
    }

    // Create nested worker from shared worker
    createNestedFromShared() {
        if (this.sharedWorker) {
            this.sendMessageToSharedWorker('create_nested_worker', {});
            this.logOutput('nestedWorkerOutput', '🔄 Requesting shared worker to create nested worker...', 'info');
        }
    }

    // Load iframe with shared worker
    loadIframe() {
        const iframe = document.getElementById('workerIframe');
        iframe.style.display = 'block';

        // Create a simple HTML page with a shared worker for the iframe
        const iframeContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>IFrame Shared Worker Test</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 10px; background-color: #f0f0f0; }
                    .status { margin: 10px 0; padding: 10px; background-color: #e8f4fd; border-radius: 4px; }
                    button { padding: 8px 16px; margin: 5px; background-color: #007acc; color: white; border: none; border-radius: 4px; cursor: pointer; }
                    button:hover { background-color: #005a9e; }
                    #output { margin-top: 10px; padding: 10px; background-color: #2c3e50; color: #ecf0f1; border-radius: 4px; font-family: monospace; font-size: 12px; max-height: 150px; overflow-y: auto; }
                </style>
            </head>
            <body>
                <h3>IFrame Shared Worker Test</h3>
                <div class="status" id="status">Initializing...</div>
                <button id="connectWorker">Connect to Shared Worker</button>
                <button id="sendMessage">Send Message</button>
                <button id="broadcastMessage">Broadcast Message</button>
                <div id="output"></div>

                <script>
                    let iframeSharedWorker = null;

                    function log(message) {
                        const output = document.getElementById('output');
                        const div = document.createElement('div');
                        div.textContent = new Date().toLocaleTimeString() + ': ' + message;
                        output.appendChild(div);
                        output.scrollTop = output.scrollHeight;

                        // Also send message to parent window
                        window.parent.postMessage({
                            type: 'iframe_log',
                            message: message
                        }, '*');
                    }

                    document.getElementById('connectWorker').addEventListener('click', function() {
                        try {
                            iframeSharedWorker = new SharedWorker('../shared-worker.js');
                            iframeSharedWorker.port.start();

                            iframeSharedWorker.port.addEventListener('message', function(e) {
                                log('Worker: ' + (e.data.type || 'message') + ' - ' + JSON.stringify(e.data.data || e.data));
                            });

                            iframeSharedWorker.addEventListener('error', function(e) {
                                log('ERROR: ' + e.message);
                            });

                            document.getElementById('status').textContent = 'Connected to shared worker';
                            log('IFrame connected to shared worker');

                        } catch (error) {
                            document.getElementById('status').textContent = 'Failed to connect: ' + error.message;
                            log('Failed to connect to shared worker: ' + error.message);
                        }
                    });

                    document.getElementById('sendMessage').addEventListener('click', function() {
                        if (iframeSharedWorker) {
                            iframeSharedWorker.port.postMessage({
                                type: 'greeting',
                                data: 'Hello from iframe!',
                                id: Date.now()
                            });
                            log('Sent greeting to shared worker');
                        }
                    });

                    document.getElementById('broadcastMessage').addEventListener('click', function() {
                        if (iframeSharedWorker) {
                            iframeSharedWorker.port.postMessage({
                                type: 'broadcast',
                                data: { message: 'Broadcast from iframe!' },
                                id: Date.now()
                            });
                            log('Sent broadcast message');
                        }
                    });
                </script>
            </body>
            </html>
        `;

        // Create blob URL for iframe content
        const blob = new Blob([iframeContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        iframe.src = url;

        // Listen for messages from iframe
        window.addEventListener('message', (e) => {
            if (e.data && e.data.type === 'iframe_log') {
                this.logOutput('iframeWorkerOutput', `📱 IFrame: ${e.data.message}`, 'iframe');
            }
        });

        this.logOutput('iframeWorkerOutput', '✅ IFrame loaded with shared worker test page', 'success');

        // Enable/disable buttons
        document.getElementById('loadIframe').disabled = true;
        document.getElementById('unloadIframe').disabled = false;
    }

    // Unload iframe
    unloadIframe() {
        const iframe = document.getElementById('workerIframe');
        iframe.src = 'about:blank';
        iframe.style.display = 'none';

        this.logOutput('iframeWorkerOutput', '🛑 IFrame unloaded', 'info');

        // Enable/disable buttons
        document.getElementById('loadIframe').disabled = false;
        document.getElementById('unloadIframe').disabled = true;
    }

    // Update worker properties display
    updateWorkerProperties() {
        document.getElementById('scriptUri').textContent = 'shared-worker.js';
        document.getElementById('workerOrigin').textContent = window.location.origin;
        document.getElementById('topLevelOrigin').textContent = window.location.origin;
    }

    // Update status display
    updateStatus() {
        const sharedStatus = document.getElementById('sharedStatus');

        sharedStatus.textContent = this.sharedWorker ? 'Connected' : 'Not Connected';
        sharedStatus.className = this.sharedWorker ? 'status-active' : 'status-inactive';

        if (!this.sharedWorker) {
            document.getElementById('connectionId').textContent = 'Not Connected';
            document.getElementById('totalConnections').textContent = '0';
            document.getElementById('connectionCount').textContent = '0';
            document.getElementById('scriptUri').textContent = 'N/A';
            document.getElementById('workerOrigin').textContent = 'N/A';
            document.getElementById('topLevelOrigin').textContent = 'N/A';
        }
    }

    // Log output to specified output box
    logOutput(outputId, message, type = 'info') {
        const outputBox = document.getElementById(outputId);
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;

        const timestamp = new Date().toLocaleTimeString();
        messageDiv.innerHTML = `<span class="timestamp">[${timestamp}]</span> ${message}`;

        outputBox.appendChild(messageDiv);
        outputBox.scrollTop = outputBox.scrollHeight;

        console.log(`[${outputId}] ${message}`);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const workerManager = new SharedWorkerManager();
});