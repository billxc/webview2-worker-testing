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
    Iframe: 'iframe'
};

export const MessageType = {
    Log: 'log',
    LogForward: 'log_forward',
    CreateNestedWorker: 'create_nested_worker',
    TerminateNestedWorker: 'terminate_nested_worker',
    NestedWorkerCreated: 'nested_worker_created',
    NestedWorkerError: 'nested_worker_error'
};