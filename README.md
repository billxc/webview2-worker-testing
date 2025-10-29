# WebView2 Worker Front End Sample

This repository contains a sample project for testing Microsoft WebView2 API about workers.

There are 3 parts in this sample project:
1. Dedicated Worker
2. Shared Worker
3. Service Worker (Not implemented yet)

## Design
- To make it simple and clear, no external framework is used in this sample.
- To make it easy to control the host app in the web content, we use `webview-rpc.js` to:
  - Send commands from the web content to the host app, and host app receives and executes the commands.
  - Receive logging messages from the host app.

## APIs covered in this sample
### Dedicated Worker
- DedicatedWorkerCreated event, including:
  - Worker is created when the web content creates a dedicated worker.
  - Worker is created when a dedicated worker creates another dedicated worker.
  - Worker is created when the iframe content creates a dedicated worker.
- Worker destoyed event
  - Worker is destroyed
- Dedicated worker properties and methods:
  - ScriptURI:  
    The URL of the script that the worker executes.
  - PostWebMessageAsJson/PostWebMessageAsString:  
    Send a message to the worker.
  - WebMessageReceived event:  
    Receive a message from the worker.

### Shared Worker
- `CoreWebView2SharedWorker`
- SharedWorkerCreated event
  - Worker is created when the web content/iframe/dedicated worker creates a shared worker.
- Worker destroyed event
  - Worker is destroyed
- Shared worker properties and methods:
  - ScriptURI:  
    The URL of the script that the worker executes.
  - Origin:  
    The origin of the shared worker.
  - TopLevelOrigin:  
    The origin of the top-level document that created the shared worker.

### Service Worker
- `CoreWebView2ServiceWorker`

## API Reference
- [CoreWebView2DedicatedWorker](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/winrt/microsoft_web_webview2_core/corewebview2dedicatedworker?view=webview2-winrt-1.0.3415-prerelease)
- [CoreWebView2SharedWorker](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/winrt/microsoft_web_webview2_core/corewebview2sharedworker?view=webview2-winrt-1.0.3415-prerelease)
- [CoreWebView2ServiceWorker](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/winrt/microsoft_web_webview2_core/corewebview2serviceworker?view=webview2-winrt-1.0.3415-prerelease)
