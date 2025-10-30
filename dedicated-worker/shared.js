export const LogTarget = {
    Main: 'mainOutput',
    DedicatedWorker: 'dedicatedWorkerOutput',
    NestedWorker: 'nestedWorkerOutput',
    IframeWorker: 'iframeWorkerOutput',
    HostApplication: 'hostAppOutput'
};

export const LogType = {
    Info: 'info',
    Success: 'success',
    Error: 'error',
    Received: 'received',
    Native: 'native',
    Iframe: 'iframe'
};

export const MessageType = {
    Log: 'log',
    LogForward: 'log_forward',
    CreateNestedWorker: 'create_nested_worker',
    TerminateNestedWorker: 'terminate_nested_worker',
    NestedWorkerCreated: 'nested_worker_created',
    NestedWorkerTerminated: 'nested_worker_terminated',
    NestedWorkerReady: 'nested_worker_ready',
    NestedWorkerError: 'nested_worker_error',
    SendMessageFromMainWorker: 'send_message_from_main_worker',
    SendMessageFromNestedWorker: 'send_message_from_nested_worker',
    SendMessageFromIframeWorker: 'send_message_from_iframe_worker',
};

export function SendLog(message, logType = 'info') {
    self.postMessage({
        type: MessageType.Log,
        data: message,
        logType: logType,
        timestamp: new Date().toISOString()
    });
}

export function WorkerListenForNativeLogs() {
    if (self.chrome && self.chrome.webview && self.chrome.webview.addEventListener) {
        self.chrome.webview.addEventListener('message', event => {
            const nativeLog = event.data;
            self.postMessage({
                type: MessageType.Log,
                data: `[Native] ${nativeLog}`,
                logType: LogType.Native,
                timestamp: new Date().toISOString()
            });
        });
    }
}