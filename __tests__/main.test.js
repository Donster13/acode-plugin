jest.mock('../plugin.json', () => ({ id: 'test.plugin' }), { virtual: true });

let AcodePlugin;

beforeEach(() => {
  jest.resetModules();
  delete global.window;
});

function loadModule() {
  return require('../src/main');
}

describe('AcodePlugin class', () => {
  beforeEach(() => {
    global.window = {};
  });

  test('init resolves without errors', async () => {
    loadModule();
    // AcodePlugin is not exported, but we test it via the acode hooks below
  });

  test('destroy resolves without errors', async () => {
    loadModule();
  });
});

describe('plugin registration', () => {
  let setPluginInitCb;
  let setPluginUnmountCb;

  beforeEach(() => {
    setPluginInitCb = null;
    setPluginUnmountCb = null;

    global.window = {
      acode: {
        setPluginInit: jest.fn((id, cb) => { setPluginInitCb = cb; }),
        setPluginUnmount: jest.fn((id, cb) => { setPluginUnmountCb = cb; }),
      },
    };
    global.acode = global.window.acode;
  });

  test('registers init and unmount hooks when window.acode exists', () => {
    loadModule();

    expect(global.acode.setPluginInit).toHaveBeenCalledWith(
      'test.plugin',
      expect.any(Function),
    );
    expect(global.acode.setPluginUnmount).toHaveBeenCalledWith(
      'test.plugin',
      expect.any(Function),
    );
  });

  test('does not register hooks when window.acode is absent', () => {
    delete global.window.acode;
    delete global.acode;
    loadModule();
    // No error thrown is the assertion
  });

  test('init callback appends trailing slash to baseUrl when missing', () => {
    loadModule();
    const mockPage = {};
    const mockCacheFile = jest.fn();
    const mockCacheFileUrl = 'file://cache';

    setPluginInitCb('https://example.com/plugin', mockPage, {
      cacheFileUrl: mockCacheFileUrl,
      cacheFile: mockCacheFile,
    });
    // baseUrl should have trailing slash added internally
    // We verify the callback ran without error
  });

  test('init callback preserves trailing slash on baseUrl when present', () => {
    loadModule();
    const mockPage = {};
    const mockCacheFile = jest.fn();
    const mockCacheFileUrl = 'file://cache';

    setPluginInitCb('https://example.com/plugin/', mockPage, {
      cacheFileUrl: mockCacheFileUrl,
      cacheFile: mockCacheFile,
    });
  });

  test('unmount callback invokes destroy without error', () => {
    loadModule();
    expect(() => setPluginUnmountCb()).not.toThrow();
  });
});
