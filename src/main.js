import plugin from '../plugin.json';

class AcodePlugin {

  async init() {

  }

  async destroy() {

  }
}

if (window.acode) {
  const acodePlugin = new AcodePlugin();
  acode.setPluginInit(plugin.id, async (baseUrl, $page, { cacheFileUrl, cacheFile }) => {
    if (!baseUrl.endsWith('/')) {
      baseUrl += '/';
    }
    acodePlugin.baseUrl = baseUrl;
    try {
      await acodePlugin.init($page, cacheFile, cacheFileUrl);
    } catch (error) {
      console.error(`Failed to initialize plugin ${plugin.id}:`, error);
      throw error;
    }
  });
  acode.setPluginUnmount(plugin.id, async () => {
    try {
      await acodePlugin.destroy();
    } catch (error) {
      console.error(`Failed to unmount plugin ${plugin.id}:`, error);
    }
  });
}