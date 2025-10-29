// Wrapper for sending messages to the host app
function commandHostApp(command, data) {
  chrome.webview.postMessage({ command, data });
}

// Logging function to receive logs from the host app
function logFromHostApp(logging_function) {
  chrome.webview.addEventListener('message', event => {
    const message = event.data;
    if (message && message.type === 'log') {
      logging_function(message.data);
    }
  })
}