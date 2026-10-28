type MaintenanceSettings = {
  enabled: boolean;
  openPaths: string[];
};

function removeTrailingSlash(path: string) {
  return path.endsWith("/") ? path.slice(0, -1) : path;
}

export function getMaintenanceSettings() {
  const configuredPaths = process.env.MAINTENANCE_OPEN_PATHS ?? "";
  const openPaths = configuredPaths.split(",").map((path) => removeTrailingSlash(path.trim()));

  return {
    enabled: process.env.MAINTENANCE_MODE === "true",
    openPaths: openPaths.filter((path) => path.startsWith("/") && !path.startsWith("//")),
  };
}

export function isPageOpen(pathname: string, settings: MaintenanceSettings) {
  // 준비 중 모드가 꺼져 있으면 모든 페이지를 공개한다.
  if (!settings.enabled) return true;

  // 스플래시는 항상 접근할 수 있어야 한다.
  if (pathname === "/") return true;

  const requestedPath = removeTrailingSlash(pathname);
  for (const openPath of settings.openPaths) {
    // /designers/*는 디자이너 상세 페이지들을 공개한다.
    if (openPath.endsWith("/*")) {
      const parentPath = openPath.slice(0, -2);
      if (requestedPath.startsWith(`${parentPath}/`)) return true;
    } else if (requestedPath === openPath) {
      return true;
    }
  }

  return false;
}
