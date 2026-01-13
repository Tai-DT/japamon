
const PayOS = require('@payos/node');
console.log('Type of PayOS:', typeof PayOS);
console.log('PayOS keys:', Object.keys(PayOS));
console.log('Is constructor?', typeof PayOS === 'function' && /^\s*class\s+/.test(PayOS.toString()));
console.log('PayOS.default:', PayOS.default);
