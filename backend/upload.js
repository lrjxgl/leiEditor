const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// 确保上传目录存在
const ensureDirectoryExists = (dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
};

// 安全配置：允许的文件扩展名映射
const allowedExtensions = {
    // 图片类型
    'image/jpeg': '.jpg',
    'image/jpeg': '.jpeg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'image/bmp': '.bmp',
    // 视频类型
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/ogg': '.ogg',
    // 音频类型
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg',
    // 文档类型
    'text/plain': '.txt',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    // 压缩文件类型
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar',
    'application/gzip': '.gz',
    'application/x-tar': '.tar',
    'application/x-7z-compressed': '.7z'
};

// 配置存储
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // 根据文件类型确定存储目录
        let uploadDir = 'uploads/';
        
        if (file.mimetype.startsWith('image/')) {
            uploadDir += 'images/';
        } else if (file.mimetype.startsWith('video/')) {
            uploadDir += 'videos/';
        } else if (file.mimetype.startsWith('audio/')) {
            uploadDir += 'audios/';
        } else if (file.mimetype.startsWith('text/') || 
                   file.mimetype.startsWith('application/pdf') ||
                   file.mimetype.includes('wordprocessingml') ||
                   file.mimetype.includes('presentationml') ||
                   file.mimetype.includes('spreadsheetml') ||
                   file.mimetype.includes('msword') ||
                   file.mimetype.includes('ms-powerpoint') ||
                   file.mimetype.includes('ms-excel')) {
            uploadDir += 'documents/';
        } else if (file.mimetype.includes('zip') || 
                   file.mimetype.includes('rar') ||
                   file.mimetype.includes('gzip') ||
                   file.mimetype.includes('tar') ||
                   file.mimetype.includes('7z') ||
                   file.mimetype.includes('compressed')) {
            uploadDir += 'archives/';
        } else {
            uploadDir += 'others/';
        }
        
        // 确保目录存在
        ensureDirectoryExists(uploadDir);
        
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // 安全文件名生成：使用预定义的扩展名，防止路径遍历
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const safeExt = allowedExtensions[file.mimetype] || '.bin';
        
        // 清理字段名，防止路径遍历
        const safeFieldName = file.fieldname.replace(/[^a-zA-Z0-9_-]/g, '');
        
        cb(null, safeFieldName + '-' + uniqueSuffix + safeExt);
    }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
    // 允许的文件类型（严格验证）
    const allowedTypes = {
        // 图片类型
        'image/jpeg': true,
        'image/png': true,
        'image/gif': true,
        'image/webp': true,
        // 视频类型
        'video/mp4': true,
        'video/webm': true,
        'video/ogg': true,
        // 音频类型
        'audio/mpeg': true,
        'audio/wav': true,
        'audio/ogg': true,
        // 文档类型
        'text/plain': true, // txt
        'application/pdf': true, // pdf
        'application/msword': true, // doc
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': true, // docx
        'application/vnd.ms-powerpoint': true, // ppt
        'application/vnd.openxmlformats-officedocument.presentationml.presentation': true, // pptx
        'application/vnd.ms-excel': true, // xls
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': true, // xlsx
        // 压缩文件类型
        'application/zip': true, // zip
        'application/x-rar-compressed': true, // rar
        'application/gzip': true, // gz
        'application/x-tar': true, // tar
        'application/x-7z-compressed': true // 7z
    };
    
    // 额外的安全验证：检查文件扩展名是否与MIME类型匹配
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const expectedExtension = allowedExtensions[file.mimetype];
    
    if (allowedTypes[file.mimetype] && fileExtension === expectedExtension) {
        cb(null, true);
    } else {
        // 安全考虑：不泄露具体错误信息
        cb(new Error('不支持的文件类型'), false);
    }
};

// 配置multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB
    }
});

// 安全错误处理函数
const handleUploadError = (err, res) => {
    console.error('上传错误:', err);
    
    // 安全考虑：不泄露具体错误信息给客户端
    let errorMessage = '文件上传失败';
    let statusCode = 500;
    
    if (err.code === 'LIMIT_FILE_SIZE') {
        errorMessage = '文件大小超过限制';
        statusCode = 400;
    } else if (err.message === '不支持的文件类型') {
        errorMessage = '不支持的文件类型';
        statusCode = 400;
    }
    
    return res.status(statusCode).json({
        success: false,
        message: errorMessage
    });
};

// 上传接口
router.post('/', (req, res) => {
    // 创建一个不限制字段名的multer实例
    const uploadAny = multer({
        storage: storage,
        fileFilter: fileFilter,
        limits: {
            fileSize: 50 * 1024 * 1024 // 50MB
        }
    }).any();
    
    uploadAny(req, res, (err) => {
        if (err) {
            return handleUploadError(err, res);
        }
        
        try {
            if (!req.file && !req.files) {
                return res.status(400).json({
                    success: false,
                    message: '没有上传文件'
                });
            }
            
            // 获取上传的文件列表
            const files = req.files || [];
            if (req.file && !files.includes(req.file)) {
                files.push(req.file);
            }
            
            if (files.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: '没有上传文件'
                });
            }
            
            const uploadedFiles = files.map(file => {
                // 确定文件类型
                let fileType = 'other';
                if (file.mimetype.startsWith('image/')) {
                    fileType = 'image';
                } else if (file.mimetype.startsWith('video/')) {
                    fileType = 'video';
                } else if (file.mimetype.startsWith('audio/')) {
                    fileType = 'audio';
                } else if (file.mimetype.startsWith('text/') || 
                           file.mimetype.startsWith('application/pdf') ||
                           file.mimetype.includes('wordprocessingml') ||
                           file.mimetype.includes('presentationml') ||
                           file.mimetype.includes('spreadsheetml') ||
                           file.mimetype.includes('msword') ||
                           file.mimetype.includes('ms-powerpoint') ||
                           file.mimetype.includes('ms-excel')) {
                    fileType = 'document';
                } else if (file.mimetype.includes('zip') || 
                           file.mimetype.includes('rar') ||
                           file.mimetype.includes('gzip') ||
                           file.mimetype.includes('tar') ||
                           file.mimetype.includes('7z') ||
                           file.mimetype.includes('compressed')) {
                    fileType = 'archive';
                }
                
                // 构建文件URL
                const fileUrl = `/${file.path.replace(/\\/g, '/')}`;
                
                return {
                    success: true,
                    message: '文件上传成功',
                    field: file.fieldname,
                    file: file.originalname,
                    url: fileUrl,
                    type: fileType,
                    size: file.size
                };
            });
            
            // 如果只有一个文件，直接返回单个文件信息
            if (uploadedFiles.length === 1) {
                return res.json(uploadedFiles[0]);
            }
            
            // 多个文件
            const successCount = uploadedFiles.filter(f => f.success).length;
            
            return res.json({
                success: successCount > 0,
                message: `成功上传 ${successCount} 个文件`,
                files: uploadedFiles,
                uploadedFiles: uploadedFiles.filter(f => f.success).map(f => ({
                    type: f.type,
                    originalName: f.file,
                    fileName: path.basename(f.url),
                    size: f.size,
                    url: f.url
                }))
            });
        } catch (error) {
            console.error('上传错误:', error);
            return res.status(500).json({
                success: false,
                message: '服务器错误: ' + error.message
            });
        }
    });
});

// 单文件上传接口（兼容旧版本和编辑器）
router.post('/single', (req, res) => {
    // 创建一个不限制字段名的multer实例
    const uploadAny = multer({
        storage: storage,
        fileFilter: fileFilter,
        limits: {
            fileSize: 50 * 1024 * 1024 // 50MB
        }
    }).any();
    
    uploadAny(req, res, (err) => {
        if (err) {
            console.error('上传错误:', err);
            return res.status(500).json({
                success: false,
                message: '服务器错误: ' + err.message
            });
        }
        
        try {
            if (!req.file && !req.files) {
                return res.status(400).json({
                    success: false,
                    message: '没有上传文件'
                });
            }
            
            // 获取上传的文件（可能是req.file或req.files[0]）
            const uploadedFile = req.file || (req.files && req.files[0]);
            
            if (!uploadedFile) {
                return res.status(400).json({
                    success: false,
                    message: '没有上传文件'
                });
            }
            
            // 确定文件类型
            let fileType = 'other';
            if (uploadedFile.mimetype.startsWith('image/')) {
                fileType = 'image';
            } else if (uploadedFile.mimetype.startsWith('video/')) {
                fileType = 'video';
            } else if (uploadedFile.mimetype.startsWith('audio/')) {
                fileType = 'audio';
            } else if (uploadedFile.mimetype.startsWith('text/') || 
                       uploadedFile.mimetype.startsWith('application/pdf') ||
                       uploadedFile.mimetype.includes('wordprocessingml') ||
                       uploadedFile.mimetype.includes('presentationml') ||
                       uploadedFile.mimetype.includes('spreadsheetml') ||
                       uploadedFile.mimetype.includes('msword') ||
                       uploadedFile.mimetype.includes('ms-powerpoint') ||
                       uploadedFile.mimetype.includes('ms-excel')) {
                fileType = 'document';
            } else if (uploadedFile.mimetype.includes('zip') || 
                       uploadedFile.mimetype.includes('rar') ||
                       uploadedFile.mimetype.includes('gzip') ||
                       uploadedFile.mimetype.includes('tar') ||
                       uploadedFile.mimetype.includes('7z') ||
                       uploadedFile.mimetype.includes('compressed')) {
                fileType = 'archive';
            }
            
            // 构建文件URL
            const fileUrl = `/${uploadedFile.path.replace(/\\/g, '/')}`;
            
            // 返回文件信息
            return res.json({
                success: true,
                message: '文件上传成功',
                field: uploadedFile.fieldname,
                file: uploadedFile.originalname,
                url: fileUrl,
                type: fileType,
                size: uploadedFile.size
            });
        } catch (error) {
            console.error('上传错误:', error);
            return res.status(500).json({
                success: false,
                message: '服务器错误: ' + error.message
            });
        }
    });
});

module.exports = router;