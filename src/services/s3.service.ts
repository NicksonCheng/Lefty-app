import { merchantAPI } from '../api/merchant';

interface SelectedImage {
  uri: string;
  type: string;
  name: string;
}

/**
 * Convert image URI to Blob for upload
 */
async function uriToBlob(uri: string): Promise<Blob> {
  console.log('Converting URI to Blob:', uri);
  const response = await fetch(uri);
  const blob = await response.blob();
  console.log('Blob created, size:', blob.size);
  return blob;
}

/**
 * Upload image directly to AWS S3 using presigned URL from backend
 * Returns the S3 public URL (bucket is configured as public)
 */
export async function uploadImageToS3(
  image: SelectedImage,
  merchantId: number,
  mealboxId?: string
): Promise<string> {
  try {
    console.log('Starting S3 upload...', {
      imageName: image.name,
      merchantId,
      mealboxId,
    });

    // Step 1: Request presigned URL for upload from backend
    console.log('Requesting presigned upload URL from backend...');
    const presignedResponse = await merchantAPI.getPresignedUrl(
      merchantId,
      mealboxId || '0',
      image.name
    );

    console.log('Presigned response status:', presignedResponse.status);

    if (!presignedResponse.data?.success) {
      throw new Error('Failed to get presigned URL from backend');
    }

    const { presignedUrl, s3Key } = presignedResponse.data;
    console.log('Presigned URL received for:', s3Key);

    // Step 2: Convert image to Blob
    console.log('Converting image to Blob...');
    const blob = await uriToBlob(image.uri);

    // Step 3: Upload to S3 using presigned URL
    console.log('Uploading to S3...');
    try {
      const uploadResponse = await fetch(presignedUrl, {
        method: 'PUT',
        body: blob,
      });

      console.log('Upload response status:', uploadResponse.status);

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('S3 upload error:', errorText);
        throw new Error(`S3 upload failed: ${uploadResponse.status}`);
      }

      console.log('Upload to S3 successful');
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      throw fetchError;
    }

    // Step 4: Return the public S3 URL
    // Since bucket is public, we can use the base URL without query parameters
    const publicUrl = presignedUrl.split('?')[0];
    console.log('Public S3 URL:', publicUrl);
    return publicUrl;
  } catch (error) {
    console.error('Error uploading image to S3:', error);
    throw error;
  }
}

export default { uploadImageToS3 };
