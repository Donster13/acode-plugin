const os = require('os');

jest.mock('os');

const getNet = require('../.vscode/getNet');

describe('getNet', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('returns ip and port from WiFi interface', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv4', address: '192.168.1.42', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('192.168.1.42');
    expect(result.port).toBe('5500');
  });

  test('returns ip from Ethernet when WiFi is absent', async () => {
    os.networkInterfaces.mockReturnValue({
      Ethernet: [
        { family: 'IPv4', address: '10.0.0.5', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('10.0.0.5');
    expect(result.port).toBe('5500');
  });

  test('prefers WiFi over Ethernet when both exist', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv4', address: '192.168.1.10', internal: false },
      ],
      Ethernet: [
        { family: 'IPv4', address: '10.0.0.99', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('192.168.1.10');
  });

  test('skips internal addresses', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv4', address: '127.0.0.1', internal: true },
        { family: 'IPv4', address: '192.168.0.1', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('192.168.0.1');
  });

  test('skips IPv6 addresses (string family)', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv6', address: 'fe80::1', internal: false },
        { family: 'IPv4', address: '192.168.0.50', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('192.168.0.50');
  });

  test('handles numeric family value (Node >= 18)', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 4, address: '192.168.2.1', internal: false },
      ],
    });

    const result = await getNet('dev');

    expect(result.ip).toBe('192.168.2.1');
  });

  test('throws when no WiFi or Ethernet interfaces exist', async () => {
    os.networkInterfaces.mockReturnValue({
      lo: [
        { family: 'IPv4', address: '127.0.0.1', internal: true },
      ],
    });

    await expect(getNet('dev')).rejects.toThrow();
  });

  test('collects multiple addresses per interface', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv4', address: '192.168.1.1', internal: false },
        { family: 'IPv4', address: '192.168.1.2', internal: false },
      ],
    });

    const result = await getNet('dev');
    // First address is used
    expect(result.ip).toBe('192.168.1.1');
  });

  test('defaults mode parameter', async () => {
    os.networkInterfaces.mockReturnValue({
      WiFi: [
        { family: 'IPv4', address: '192.168.0.1', internal: false },
      ],
    });

    const result = await getNet();

    expect(result.ip).toBe('192.168.0.1');
    expect(result.port).toBe('5500');
  });
});
