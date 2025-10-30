// app.js - Dedicated Worker Sample Application
// Main application script for WebView2 Dedicated Worker Testing Sample

// import shared.js content
import { LogTarget, LogType, MessageType } from './shared.js';

const IDS = {
    createDedicatedWorker: "createDedicatedWorker",
    terminateDedicatedWorker: "terminateDedicatedWorker",
    createNestedWorker: "createNestedWorker",
    terminateNestedWorker: "terminateNestedWorker",
    loadIframe: "loadIframe",
    unloadIframe: "unloadIframe",
    iframeStatus: "iframeStatus",
    dedicatedStatus: "dedicatedStatus",
    nestedStatus: "nestedStatus",
    sendFromMainWorker: "sendFromMainWorker",
    sendFromNestedWorker: "sendFromNestedWorker",
    sendFromIframeWorker: "sendFromIframeWorker",
    messageInput: "messageInput"
}

class DedicatedWorkerManager {
    constructor() {
        this.dedicatedWorker = null;
        this.nestedWorker = null;
        this.iframeLoaded = false;
        this.initializeEventListeners();
        this.initializeIframeMessageListener();
        this.updateStatus();
        this.logInitialMessages();
        this.initializeNativeLogListening();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        function AddClickListener(id, handler) {
            const element = document.getElementById(id);
            if (element) {
                console.log(`Adding click listener for element and handler`, id);
                element.addEventListener('click', handler);
            } else {
                console.warn(`Element with ID '${id}' not found for adding click listener.`);
            }
        }
        // Dedicated Worker controls
        AddClickListener(IDS.createDedicatedWorker, this.createDedicatedWorker.bind(this));
        AddClickListener(IDS.terminateDedicatedWorker, this.terminateDedicatedWorker.bind(this));

        // Nested Worker controls
        AddClickListener(IDS.createNestedWorker, this.createNestedWorker.bind(this));
        AddClickListener(IDS.terminateNestedWorker, this.terminateNestedWorker.bind(this));

        // IFrame controls
        AddClickListener(IDS.loadIframe, this.loadIframe.bind(this));
        AddClickListener(IDS.unloadIframe, this.unloadIframe.bind(this));

        // Message sending controls
        AddClickListener(IDS.sendFromMainWorker, this.sendFromMainWorker.bind(this));
        AddClickListener(IDS.sendFromNestedWorker, this.sendFromNestedWorker.bind(this));
        AddClickListener(IDS.sendFromIframeWorker, this.sendFromIframeWorker.bind(this));

        // Clear output
        document.querySelectorAll('.clear-btn').forEach(button => {
            const outputId = button.getAttribute('for');
            console.log('Adding clear listener for', outputId);
            button.addEventListener('click', () => {
                console.log('Clearing output for', outputId);
                document.getElementById(outputId).innerHTML = '';
            });
        });
    }

    // Log initial messages
    logInitialMessages() {
        setTimeout(() => {
            this.logOutput(LogTarget.Main, 'WebView2 Dedicated Worker Sample Loaded', LogType.Info);
            this.logOutput(LogTarget.Main, 'Click "Create Dedicated Worker" to start testing', LogType.Info);
        }, 500);
    }

    // Create dedicated worker
    createDedicatedWorker() {
        try {
            this.dedicatedWorker = new Worker('dedicated-worker.js', { type: 'module' });

            this.dedicatedWorker.addEventListener('message', (e) => {
                if (this.maybeHandleLoggingMessages(LogTarget.DedicatedWorker, e.data)) {
                    // Message was handled
                } else {
                    this.handleDedicatedWorkerMessages(e.data);
                }
            });

            this.dedicatedWorker.addEventListener('error', (e) => {
                this.logOutput(LogTarget.DedicatedWorker, `ERROR: ${e.message}`, LogType.Error);
                console.error('Dedicated Worker Error:', e);
            });

            this.logOutput(LogTarget.Main, '✅ Dedicated Worker created successfully', LogType.Success);
            this.logOutput(LogTarget.Main, `📍 Worker Script URI: ${window.location.origin}/dedicated-worker/dedicated-worker.js`, LogType.Info);

            // Enable/disable buttons
            document.getElementById('createDedicatedWorker').disabled = true;
            document.getElementById('terminateDedicatedWorker').disabled = false;
            document.getElementById('createNestedWorker').disabled = false;
            this.updateStatus();

        } catch (error) {
            this.logOutput(LogTarget.DedicatedWorker, `❌ Failed to create dedicated worker: ${error.message}`, LogType.Error);
            console.error('Failed to create dedicated worker:', error);
        }
    }

    // Terminate dedicated worker
    terminateDedicatedWorker() {
        if (this.dedicatedWorker) {
            this.dedicatedWorker.terminate();
            this.dedicatedWorker = null;
            this.logOutput(LogTarget.Main, '🛑 Dedicated Worker terminated', LogType.Info);
            // Enable/disable buttons
            document.getElementById(IDS.createDedicatedWorker).disabled = false;
            document.getElementById(IDS.terminateDedicatedWorker).disabled = true;
            document.getElementById(IDS.createNestedWorker).disabled = true;
            document.getElementById(IDS.terminateNestedWorker).disabled = true;
            this.updateStatus();
        }
    }

    // Handle messages from dedicated worker
    handleDedicatedWorkerMessages(message) {
        // Handle specific message types
        switch (message.type) {
            case MessageType.NestedWorkerCreated:
                this.logOutput(LogTarget.Main, '✅ Nested Worker created successfully', LogType.Success);
                break;
            case MessageType.NestedWorkerTerminated:
                this.logOutput(LogTarget.Main, `🛑 Nested Worker Terminated (Javascript)`, LogType.Info);
                document.getElementById(IDS.terminateNestedWorker).disabled = true;
                document.getElementById(IDS.createNestedWorker).disabled = false;
                break;
            case MessageType.NestedWorkerError:
                this.logOutput(LogTarget.NestedWorker, `❌ Nested Worker Error: ${message.data.message}`, LogType.Error);
                this.updateStatus();
                break;
            default:
                this.logOutput(LogTarget.Main, `📥 Received a message from Dedicated Worker: ${JSON.stringify(message)}`, LogType.Received);
                break;
        }
    }

    // Handle messages from dedicated worker
    maybeHandleLoggingMessages(target, message) {
        // Handle specific message types
        const targetName = target && target.replace('Output', '') || 'Unknown';
        switch (message.type) {
            case MessageType.Log:
                this.logOutput(target, message.data, message.logType || LogType.Info);
                return true;
            case MessageType.LogForward:
                if (this.maybeHandleLoggingMessages(message.originalTarget, message.originalMessage)) {
                    return true;
                } else {
                    this.logOutput(LogTarget.Main, `Handle forward log from ${targetName} failed: ${JSON.stringify(message)}`, LogType.Error);
                    return false;
                }
            default:
                // this.logOutput(LogTarget.Main, `📥 Received From ${targetName}: ${JSON.stringify(message)}`, LogType.Received);
                return false;
        }
    }

    // Create nested worker through dedicated worker
    createNestedWorker() {
        if (this.dedicatedWorker) {
            this.logOutput(LogTarget.Main, '🔄 Requesting dedicated worker to create nested worker...', LogType.Info);
            this.dedicatedWorker.postMessage({ type: MessageType.CreateNestedWorker });
            document.getElementById(IDS.terminateNestedWorker).disabled = false;
            document.getElementById(IDS.createNestedWorker).disabled = true;
            this.updateStatus();
        } else {
            this.logOutput(LogTarget.Main, '❌ Please create a dedicated worker first', LogType.Error);
        }
    }

    // Terminate nested worker
    terminateNestedWorker() {
        this.logOutput(LogTarget.Main, '🔄 Requesting dedicated worker to terminate nested worker...', LogType.Info);
        this.dedicatedWorker.postMessage({ type: MessageType.TerminateNestedWorker });
        this.updateStatus();
    }

    // Load iframe with worker
    loadIframe() {
        const container = document.getElementById('iframeContainer');

        // Create new iframe element
        const iframe = document.createElement('iframe');
        iframe.id = 'workerIframe';
        iframe.style.width = '100%';
        iframe.style.height = '200px';
        iframe.style.border = '1px solid #ccc';

        // Set up onload handler
        iframe.onload = () => {
            this.iframeLoaded = true;
            this.logOutput(LogTarget.Main, '✅ IFrame Content loaded', LogType.Success);
            this.updateStatus();
        };

        // Add iframe to container and set src
        container.appendChild(iframe);
        iframe.src = 'iframe.html';

        // Update button states immediately
        document.getElementById('loadIframe').disabled = true;
        document.getElementById('unloadIframe').disabled = false;
    }

    // Unload iframe
    unloadIframe() {
        const iframe = document.getElementById('workerIframe');
        if (iframe) {
            iframe.remove();
        }
        this.iframeLoaded = false;

        this.logOutput(LogTarget.Main, '🛑 IFrame unloaded', LogType.Info);

        // Enable/disable buttons
        document.getElementById('loadIframe').disabled = false;
        document.getElementById('unloadIframe').disabled = true;

        this.updateStatus();
    }

    // Send message from main page to host app
    sendFromMainWorker() {
        const message = document.getElementById(IDS.messageInput).value;
        this.logOutput(LogTarget.Main, `Start Main Worker Sending message to host app: ${message}`);
        this.dedicatedWorker.postMessage({
            type: MessageType.SendMessageFromMainWorker,
            data: message
        });
    }

    // Send message from dedicated worker to host app
    sendFromNestedWorker() {
        const message = document.getElementById(IDS.messageInput).value;
        this.logOutput(LogTarget.Main, `Start Nested Worker Sending message to host app: ${message}`);
        this.dedicatedWorker.postMessage({
            type: MessageType.SendMessageFromNestedWorker,
            data: message
        });
    }

    // Send message from iframe worker to host app
    sendFromIframeWorker() {
        const message = document.getElementById(IDS.messageInput).value;
        this.logOutput(LogTarget.Main, `Start IFrame Worker Sending message to host app: ${message}`);
        this.dedicatedWorker.postMessage({
            type: MessageType.SendMessageFromIframeWorker,
            data: message
        });
    }

    // Update status display
    updateStatus() {
        const dedicatedStatus = document.getElementById('dedicatedStatus');
        const nestedStatus = document.getElementById('nestedStatus');
        const iframeStatus = document.getElementById('iframeStatus');

        dedicatedStatus.textContent = this.dedicatedWorker ? 'Created and Running' : 'Not Created';
        dedicatedStatus.className = this.dedicatedWorker ? 'status-active' : 'status-inactive';

        nestedStatus.textContent = document.getElementById('terminateNestedWorker').disabled ? 'Not Created' : 'Created';
        nestedStatus.className = document.getElementById('terminateNestedWorker').disabled ? 'status-inactive' : 'status-active';

        // Check if iframe element exists in DOM
        const iframeExists = document.getElementById('workerIframe') !== null;
        iframeStatus.textContent = (iframeExists && this.iframeLoaded) ? 'Loaded with Worker' : 'Not Loaded';
        iframeStatus.className = (iframeExists && this.iframeLoaded) ? 'status-active' : 'status-inactive';
    }

    initializeNativeLogListening() {
        function stringifyIfNeeded(obj) {
            if (typeof obj === 'string') {
                return obj;
            }
            try {
                return JSON.stringify(obj);
            } catch {
                return String(obj);
            }
        }

        if (window.chrome && window.chrome.webview && window.chrome.webview.addEventListener) {
            window.chrome.webview.addEventListener('message', event => {
                const data = event.data;
                if (data && data.log) {
                    this.logOutput(LogTarget.HostApplication, `[Native Log] ${stringifyIfNeeded(data.log)}`, LogType.Native);
                } else {
                    this.logOutput(LogTarget.Main, `[Native Message] ${stringifyIfNeeded(data)}`, LogType.Native);
                }
            });
        }
    }

    initializeIframeMessageListener() {
        // Listen for messages from iframe
        window.addEventListener('message', (e) => {
            if (e.data && e.data.type === 'iframe_log') {
                this.logOutput(LogTarget.IframeWorker, e.data.message, e.data.logType || LogType.Info);
            }
        });
    }


    // Log output to specified output box
    logOutput(outputId, message, type = LogType.Info) {
        console.log(`Logging to ${outputId}: ${message} [${type}]`);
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
    const workerManager = new DedicatedWorkerManager();
});