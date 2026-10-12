const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const config = require("../config");

const s3 = new S3Client({
  region: config.attachments.region,
  credentials: {
    accessKeyId: config.attachments.accessKeyId,
    secretAccessKey: config.attachments.secretAccessKey,
  },
});

async function uploadAttachment(employeeId, file) {
  const key = `leave/${employeeId}/${Date.now()}-${file.originalname}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: config.attachments.bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    })
  );
  return key;
}

module.exports = { uploadAttachment };
