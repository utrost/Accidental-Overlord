const defaultBasePath = (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';

export function resolvePublicAssetPath(assetPath: string, basePath = defaultBasePath): string {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const normalizedAsset = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${normalizedBase}${normalizedAsset}`;
}
