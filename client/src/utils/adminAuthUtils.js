export function isAdminRoutePath(pathname = '') {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function shouldCheckAdminSession({ pathname, sessionChecked }) {
  return isAdminRoutePath(pathname) && !sessionChecked;
}

export function getEffectiveAdminAuthLoading({ pathname, sessionChecked }) {
  return isAdminRoutePath(pathname) && !sessionChecked;
}
