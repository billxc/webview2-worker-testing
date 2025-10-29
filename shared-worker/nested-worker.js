// nested-worker.js
// This worker is created by other workers (both dedicated and shared workers)

console.log('Nested Worker: Started');

let messageCount = 0;

// Listen for messages from the parent worker
self.addEventListener('message', function(e) {
    messageCount++;
    console.log('Nested Worker: Received message:', e.data);

    const { type, data, id } = e.data;

    switch(type) {
        case 'greeting':
            self.postMessage({
                type: 'response',
                id: id,
                data: `Hello from Nested Worker! I received: "${data}". Message #${messageCount}`,
                timestamp: new Date().toISOString()
            });
            break;

        case 'calculate':
            // Perform some calculation
            const result = performNestedCalculation(data.operation, data.value);
            self.postMessage({
                type: 'calculation_result',
                id: id,
                data: {
                    operation: data.operation,
                    input: data.value,
                    result: result
                },
                timestamp: new Date().toISOString()
            });
            break;

        case 'fibonacci':
            // Calculate fibonacci number
            const fibResult = calculateFibonacci(data.n || 10);
            self.postMessage({
                type: 'fibonacci_result',
                id: id,
                data: {
                    n: data.n || 10,
                    result: fibResult
                },
                timestamp: new Date().toISOString()
            });
            break;

        case 'prime_check':
            // Check if a number is prime
            const isPrime = checkPrime(data.number);
            self.postMessage({
                type: 'prime_check_result',
                id: id,
                data: {
                    number: data.number,
                    isPrime: isPrime
                },
                timestamp: new Date().toISOString()
            });
            break;

        case 'ping':
            self.postMessage({
                type: 'pong',
                id: id,
                data: 'Nested worker is alive',
                timestamp: new Date().toISOString()
            });
            break;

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

// Function to perform calculations
function performNestedCalculation(operation, value) {
    switch(operation) {
        case 'square':
            return value * value;
        case 'cube':
            return value * value * value;
        case 'factorial':
            return calculateFactorial(value);
        case 'double':
            return value * 2;
        case 'sqrt':
            return Math.sqrt(value);
        default:
            throw new Error(`Unknown operation: ${operation}`);
    }
}

// Function to calculate factorial
function calculateFactorial(n) {
    if (n < 0) return null;
    if (n === 0 || n === 1) return 1;

    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// Function to calculate fibonacci number
function calculateFibonacci(n) {
    if (n < 0) return null;
    if (n === 0) return 0;
    if (n === 1) return 1;

    let a = 0, b = 1;
    for (let i = 2; i <= n; i++) {
        let temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}

// Function to check if a number is prime
function checkPrime(num) {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;

    for (let i = 3; i <= Math.sqrt(num); i += 2) {
        if (num % i === 0) return false;
    }
    return true;
}

// Send a ready message when the nested worker is initialized
self.postMessage({
    type: 'ready',
    data: 'Nested Worker is ready',
    timestamp: new Date().toISOString()
});

// Automatically perform some work to demonstrate nested worker capabilities
setTimeout(() => {
    self.postMessage({
        type: 'auto_message',
        data: {
            message: 'Nested worker performing automatic task',
            fibonacci_10: calculateFibonacci(10),
            factorial_5: calculateFactorial(5),
            is_17_prime: checkPrime(17)
        },
        timestamp: new Date().toISOString()
    });
}, 1000);

console.log('Nested Worker: Initialization complete');