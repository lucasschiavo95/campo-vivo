// Only browser-safe values used by the existing maps integration may be exposed.
export function publicAppConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    apiUrl: env.MANUS_API_URL ?? "",
    apiBrowserKey: env.MANUS_API_BROWSER_KEY ?? "",
  };
}

export function publicAppScript(env: NodeJS.ProcessEnv = process.env): string {
  const json = JSON.stringify(publicAppConfig(env)).replaceAll("<", "\\u003c");
  return `window.__CAMPO_VIVO_CONFIG__=${json};`;
}
