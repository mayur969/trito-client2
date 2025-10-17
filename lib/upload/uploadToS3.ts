
import * as FileSystem from 'expo-file-system';

export interface FileToUpload{
    uri: string;
    signedUrl: string;
    mimeType: string
}

async function uploadFileToS3({ uri, signedUrl, mimeType }: FileToUpload) {
  const fileBlob = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const response = await fetch(signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType,
    },
    body: Buffer.from(fileBlob, 'base64'),
  });

  return response.ok;
}
