export function generateQRCodeURL(url) {
  const baseURL = 'https://api.qrserver.com/v1/create-qr-code/';
  const params = new URLSearchParams({
    size: '300x300',
    data: url,
  });
  return `${baseURL}?${params.toString()}`;
}

export function getCurrentPageURL() {
  return window.location.origin + window.location.pathname;
}
