import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiEndpoints } from "@/constants/endPoints";
import { postApi } from "@/services/ApiService";

type UploadPart = {
  partNumber: number;
  signedUrl: string;
};

type PendingUpload = {
  key: string;
  uploadId: string;
  fileUri: string;
  size: number
  fileType: string;
  parts: UploadPart[];
};

const CHUNK_SIZE = 5 * 1024 * 1024;

const UPLOAD_QUEUE_KEY = "pendingUploads";

export const uploadInParts = async (
  upload: PendingUpload,
) => {
  // const fileInfo = await FileSystem.getInfoAsync(upload.fileUri);
  const fileSize = upload.size
  const fileBlob = await uriToBlob(upload.fileUri);

  const completedParts: { ETag: string; partNumber: number }[] = [];

  for (const part of upload.parts) {

    const { partNumber, signedUrl } = part;

    const start = (partNumber - 1) * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, fileSize);

    const chunk = fileBlob.slice(start, end);

    const res = await fetch(signedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": upload.fileType,
      },
      body: chunk,
    });

    if (!res.ok) throw new Error(`Chunk ${partNumber} failed: ${res.statusText}`);

    const eTag = res.headers.get("etag")?.replace(/"/g, "");
    if (!eTag) throw new Error(`No ETag received for part ${partNumber}`);

    completedParts.push({ partNumber, ETag: eTag });

  }

  await postApi(apiEndpoints.socialPost.uploadComplete, {
    key: upload.key,
    uploadId: upload.uploadId,
    parts: completedParts,
  });

  await removeUploadFromQueue(upload.key);
};

export const addUploadToQueue = async (upload: PendingUpload) => {
  const queue = await getUploadQueue();
  queue.push(upload);
  await AsyncStorage.setItem(UPLOAD_QUEUE_KEY, JSON.stringify(queue));
};

export const getUploadQueue = async (): Promise<PendingUpload[]> => {
  const raw = await AsyncStorage.getItem(UPLOAD_QUEUE_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const removeUploadFromQueue = async (key: string) => {
  const queue = await getUploadQueue();
  const filtered = queue.filter((item) => item.key !== key);
  await AsyncStorage.setItem(UPLOAD_QUEUE_KEY, JSON.stringify(filtered));
};

export const retryPendingUploads = async () => {
  const queue = await getUploadQueue();
  for (const upload of queue) {
    try {
      await uploadInParts(upload);
    } catch (e) {
    }
  }
};
async function uriToBlob(fileUri: string): Promise<Blob> {
  const response = await fetch(fileUri);
  const blob = await response.blob();
  return blob;
}

