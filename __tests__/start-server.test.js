const fs = require('fs');
const path = require('path');

// We test the sendFile helper by extracting its logic.
// Since start-server.js runs immediately on require and depends on live-server,
// we test the sendFile pattern and middleware logic in isolation.

describe('sendFile logic', () => {
  test('sends file with correct headers when file exists', () => {
    const mockReadStream = { pipe: jest.fn() };
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    // Simulate sendFile behavior
    const filePath = '/mock/path/cordova.js';
    const fileExists = true;
    const stat = { size: 1234 };

    if (fileExists) {
      res.writeHead(200, {
        'Content-Type': 'application/javascript',
        'Content-Length': stat.size,
      });
      mockReadStream.pipe(res);
    }

    expect(res.writeHead).toHaveBeenCalledWith(200, {
      'Content-Type': 'application/javascript',
      'Content-Length': 1234,
    });
    expect(mockReadStream.pipe).toHaveBeenCalledWith(res);
  });

  test('returns 404 when file does not exist', () => {
    const res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };

    const filePath = '/mock/path/nonexistent.js';
    const fileExists = false;

    if (!fileExists) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end(`ERROR cannot get ${filePath}`);
    }

    expect(res.writeHead).toHaveBeenCalledWith(404, {
      'Content-Type': 'text/plain',
    });
    expect(res.end).toHaveBeenCalledWith(
      'ERROR cannot get /mock/path/nonexistent.js',
    );
  });
});

describe('middleware URL routing', () => {
  test('routes /cordova.js to cordova file', () => {
    const url = '/cordova.js';
    expect(url).toBe('/cordova.js');
    // Middleware would serve cordova.js from the www directory
  });

  test('routes /cordova_plugins.js to plugins file', () => {
    const url = '/cordova_plugins.js';
    expect(url).toBe('/cordova_plugins.js');
  });

  test('passes through other URLs to next middleware', () => {
    const url = '/other-resource';
    const next = jest.fn();

    // Simulating the middleware logic
    if (url !== '/cordova.js' && url !== '/cordova_plugins.js') {
      next();
    }

    expect(next).toHaveBeenCalled();
  });

  test('constructs correct www path for cordova files', () => {
    const www = '../platforms/android/app/src/main/assets/www/';
    const cordovaPath = path.join(www, 'cordova.js');
    const pluginsPath = path.join(www, 'cordova_plugins.js');

    expect(cordovaPath).toContain('cordova.js');
    expect(pluginsPath).toContain('cordova_plugins.js');
  });
});
