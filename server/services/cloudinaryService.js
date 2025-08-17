const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload file to Cloudinary
const uploadToCloudinary = async (file, folder = 'general') => {
  try {
    if (!file) {
      throw new Error('No file provided');
    }

    // Convert buffer to base64 if needed
    let fileData = file.buffer;
    if (file.mimetype.startsWith('image/')) {
      fileData = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    }

    const uploadOptions = {
      folder: `rizeos/${folder}`,
      resource_type: 'auto',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    };

    // Add specific transformations for images
    if (file.mimetype.startsWith('image/')) {
      uploadOptions.transformation.push(
        { width: 800, height: 600, crop: 'limit' }
      );
    }

    const result = await cloudinary.uploader.upload(fileData, uploadOptions);

    return {
      public_id: result.public_id,
      secure_url: result.secure_url,
      format: result.format,
      size: result.bytes,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload file');
  }
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete file');
  }
};

// Generate signed upload preset
const generateUploadPreset = (folder = 'general') => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder: `rizeos/${folder}`
      },
      process.env.CLOUDINARY_API_SECRET
    );

    return {
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME
    };
  } catch (error) {
    console.error('Generate upload preset error:', error);
    throw new Error('Failed to generate upload preset');
  }
};

// Optimize image URL
const optimizeImageUrl = (url, options = {}) => {
  try {
    if (!url) return url;

    const defaultOptions = {
      quality: 'auto',
      fetch_format: 'auto',
      width: 800,
      height: 600,
      crop: 'limit'
    };

    const finalOptions = { ...defaultOptions, ...options };
    
    return cloudinary.url(url, {
      transformation: [finalOptions]
    });
  } catch (error) {
    console.error('Optimize image URL error:', error);
    return url; // Return original URL if optimization fails
  }
};

// Get file info from Cloudinary
const getFileInfo = async (publicId) => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return {
      public_id: result.public_id,
      secure_url: result.secure_url,
      format: result.format,
      size: result.bytes,
      width: result.width,
      height: result.height,
      created_at: result.created_at
    };
  } catch (error) {
    console.error('Get file info error:', error);
    throw new Error('Failed to get file info');
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
  generateUploadPreset,
  optimizeImageUrl,
  getFileInfo
};
