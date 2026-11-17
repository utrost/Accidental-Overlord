export const buildInfo = __BUILD_INFO__;
export const buildLabel = `Build ${buildInfo.revision.slice(0, 7)}${buildInfo.dirty ? ' (local changes)' : ''}`;
