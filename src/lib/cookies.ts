export const getCookie = (name: string) => {
  if (typeof document === 'undefined') {
    return;
  }

  const match = document.cookie.match(new RegExp(`${name}=([^;]+)`));
  if (match) return match[1];
};
