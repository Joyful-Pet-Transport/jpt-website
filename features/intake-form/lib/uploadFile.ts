export async function uploadFile(uploadUrl: string, file: File): Promise<string> {
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
  
    if (!response.ok) {
      throw new Error(`Upload failed for ${file.name}`);
    }
  
    const { storageId } = await response.json();
    return storageId as string;
  }