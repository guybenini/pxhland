const UPLOAD_URL = '/upload.php';

export const uploadLogo = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('logo', file);
  const res = await fetch(UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(err.error || 'Upload failed');
  }
  const data = await res.json();
  return data.url;
};

export const deleteLogo = async (url: string): Promise<void> => {
  try {
    await fetch(UPLOAD_URL, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: url }),
    });
  } catch {
    // silently ignore
  }
};
