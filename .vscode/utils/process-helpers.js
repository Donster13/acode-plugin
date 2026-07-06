const { fork } = require('child_process');

/**
 * Fork a child script and attach a standard error handler that logs,
 * kills the child, and exits the current process.
 */
function forkWithErrorHandler(scriptPath, label) {
  const child = fork(scriptPath);
  child.on('error', (err) => {
    console.log(`${label} ERROR`, err);
    child.kill(1);
    process.exit(1);
  });
  return child;
}

/**
 * Pipe a spawned process's stdout/stderr to the console, converting
 * each chunk to a string. Optionally forward stdout via process.send().
 */
function pipeOutput(child, { forward = false } = {}) {
  child.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    console.log(text);
    if (forward && process.send) process.send(text);
  });

  child.stderr.on('data', (chunk) => {
    console.log(chunk.toString());
  });
}

module.exports = { forkWithErrorHandler, pipeOutput };
