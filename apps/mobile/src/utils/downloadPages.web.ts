/** Saves the booklet's pages as image files, or opens them if the browser won't allow that. */
export async function downloadPages(urls: string[], baseName: string): Promise<void> {
  for (const [index, url] of urls.entries()) {
    try {
      // The images live on another domain, where <a download> alone is ignored.
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const extension = blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${baseName}${urls.length > 1 ? `-${index + 1}` : ''}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch {
      window.location.assign(url);
      return;
    }
  }
}
