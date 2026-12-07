// Neon Object Storage (S3-compatible). Reads AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
// AWS_ENDPOINT_URL_S3 and AWS_REGION from the environment.
import { GetObjectCommand, HeadObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export const BUCKET = 'nmd-uploads'

// Neon requires path-style addressing
const s3 = new S3Client({ forcePathStyle: true })

// a browser upload form for one file, limited to one content type and a byte range, valid for ten minutes
export const uploadForm = (key, contentType, maxBytes) => createPresignedPost(s3, {
    Bucket: BUCKET,
    Key: key,
    Fields: { 'Content-Type': contentType },
    Conditions: [['content-length-range', 1, maxBytes], ['eq', '$Content-Type', contentType]],
    Expires: 600
})

// size and type of an uploaded file, or null if there is none
export const describe = async (key) => {
    try {
        const head = await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }))
        return { size: head.ContentLength, type: head.ContentType }
    } catch (error) {
        if (error.$metadata?.httpStatusCode === 404 || error.name === 'NotFound') return null
        throw error
    }
}

// a link that opens a private file for an hour
export const viewLink = (key) => getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), { expiresIn: 3600 })
