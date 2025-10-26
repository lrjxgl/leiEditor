<?php
/**
 * LeiEditor 媒体文件上传接口
 * 支持图片、音频、视频文件上传
 * 按照 upload.js 的功能进行修改
 */

// 安全CORS配置
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');

// 处理OPTIONS预检请求
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 检查请求方法
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => '只支持POST请求'
    ]);
    exit;
}

// 上传目录配置
$uploadDir = 'uploads/';
$baseUrl = 'uploads/';

// 创建上传目录（如果不存在）
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// 安全的文件类型映射（扩展名与MIME类型严格对应）
$safeFileMappings = [
    // 图片类型
    'image/jpeg' => ['ext' => 'jpg', 'type' => 'image'],
    'image/jpeg' => ['ext' => 'jpeg', 'type' => 'image'],
    'image/png' => ['ext' => 'png', 'type' => 'image'],
    'image/gif' => ['ext' => 'gif', 'type' => 'image'],
    'image/webp' => ['ext' => 'webp', 'type' => 'image'],
    'image/bmp' => ['ext' => 'bmp', 'type' => 'image'],
    // 视频类型
    'video/mp4' => ['ext' => 'mp4', 'type' => 'video'],
    'video/webm' => ['ext' => 'webm', 'type' => 'video'],
    'video/ogg' => ['ext' => 'ogg', 'type' => 'video'],
    // 音频类型
    'audio/mpeg' => ['ext' => 'mp3', 'type' => 'audio'],
    'audio/wav' => ['ext' => 'wav', 'type' => 'audio'],
    'audio/ogg' => ['ext' => 'ogg', 'type' => 'audio'],
    // 文档类型
    'text/plain' => ['ext' => 'txt', 'type' => 'file'],
    'application/pdf' => ['ext' => 'pdf', 'type' => 'file'],
    'application/msword' => ['ext' => 'doc', 'type' => 'file'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => ['ext' => 'docx', 'type' => 'file'],
    'application/vnd.ms-powerpoint' => ['ext' => 'ppt', 'type' => 'file'],
    'application/vnd.openxmlformats-officedocument.presentationml.presentation' => ['ext' => 'pptx', 'type' => 'file'],
    'application/vnd.ms-excel' => ['ext' => 'xls', 'type' => 'file'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' => ['ext' => 'xlsx', 'type' => 'file'],
    // 压缩文件类型
    'application/zip' => ['ext' => 'zip', 'type' => 'file'],
    'application/x-rar-compressed' => ['ext' => 'rar', 'type' => 'file'],
    'application/gzip' => ['ext' => 'gz', 'type' => 'file'],
    'application/x-tar' => ['ext' => 'tar', 'type' => 'file']
];

// 文件大小限制（与upload.js保持一致）
$maxFileSize = 50 * 1024 * 1024; // 50MB

// 检查是否有文件上传
if (empty($_FILES)) {
    echo json_encode([
        'success' => false,
        'message' => '没有上传文件'
    ]);
    exit;
}

// 处理上传的文件
$response = [];
$uploadedFiles = [];

foreach ($_FILES as $key => $file) {
    // 检查上传是否成功
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $response[] = [
            'success' => false,
            'message' => '文件上传失败，错误代码: ' . $file['error'],
            'field' => $key
        ];
        continue;
    }
    
    // 获取文件信息
    $fileName = $file['name'];
    $fileSize = $file['size'];
    $fileTmpPath = $file['tmp_name'];
    
    // 使用更准确的MIME类型检测
    $fileType = '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $fileType = finfo_file($finfo, $fileTmpPath);
        finfo_close($finfo);
    } else {
        $fileType = mime_content_type($fileTmpPath);
    }
    
    // 获取文件扩展名
    $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
    
    // 安全验证：检查文件类型是否在允许的映射中
    if (!isset($safeFileMappings[$fileType])) {
        $response[] = [
            'success' => false,
            'message' => '不支持的文件类型', // 安全考虑：不泄露具体MIME类型
            'field' => $key,
            'file' => $fileName
        ];
        continue;
    }
    
    // 安全验证：检查文件扩展名是否与MIME类型匹配
    $expectedExtension = $safeFileMappings[$fileType]['ext'];
    if ($fileExtension !== $expectedExtension) {
        $response[] = [
            'success' => false,
            'message' => '文件类型不匹配',
            'field' => $key,
            'file' => $fileName
        ];
        continue;
    }
    
    // 获取检测到的文件类型
    $detectedType = $safeFileMappings[$fileType]['type'];
    
    // 检查文件大小
    if ($fileSize > $maxFileSize) {
        $response[] = [
            'success' => false,
            'message' => '文件大小超过限制', // 安全考虑：不泄露具体大小
            'field' => $key,
            'file' => $fileName
        ];
        continue;
    }
    
    // 安全文件名生成：使用预定义扩展名，清理原始文件名
    $safeBaseName = preg_replace('/[^a-zA-Z0-9_-]/', '_', pathinfo($fileName, PATHINFO_FILENAME));
    $safeFileName = uniqid() . '_' . substr($safeBaseName, 0, 50) . '.' . $expectedExtension;
    
    // 安全路径构建：防止路径遍历攻击
    $uploadDir = 'uploads/' . $detectedType . '/' . date('Y/m/d') . '/';
    
    // 验证路径安全性
    if (strpos($uploadDir, '..') !== false || strpos($uploadDir, '//') !== false) {
        $response[] = [
            'success' => false,
            'message' => '文件上传失败',
            'field' => $key,
            'file' => $fileName
        ];
        continue;
    }
    
    // 创建目录（如果不存在）
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    // 完整的文件路径
    $targetPath = $uploadDir . $safeFileName;
    
    // 移动上传的文件
    if (move_uploaded_file($fileTmpPath, $targetPath)) {
        // 文件上传成功
        $uploadedFiles[] = [
            'type' => $detectedType,
            'originalName' => $fileName,
            'fileName' => $newFileName,
            'size' => $fileSize,
            'url' => $baseUrl . $detectedType . 's/' . $newFileName
        ];
        
        $response[] = [
            'success' => true,
            'message' => '文件上传成功',
            'field' => $key,
            'file' => $fileName,
            'url' => $baseUrl . $detectedType . 's/' . $newFileName,
            'type' => $detectedType,
            'size' => $fileSize
        ];
    } else {
        // 文件上传失败
        $response[] = [
            'success' => false,
            'message' => '文件保存失败',
            'field' => $key,
            'file' => $fileName
        ];
    }
}

// 响应格式（与upload.js保持一致）
if (count($response) === 1) {
    // 单个文件上传
    echo json_encode($response[0]);
} else {
    // 多个文件上传
    $successCount = count(array_filter($response, function($item) {
        return $item['success'];
    }));
    
    echo json_encode([
        'success' => $successCount > 0,
        'message' => "成功上传 {$successCount} 个文件",
        'files' => $response,
        'uploadedFiles' => array_map(function($file) {
            return [
                'type' => $file['type'],
                'originalName' => $file['originalName'],
                'fileName' => $file['fileName'],
                'size' => $file['size'],
                'url' => $file['url']
            ];
        }, $uploadedFiles)
    ]);
}

// 添加单文件上传接口（与upload.js保持一致）
if (isset($_GET['single']) || (isset($_SERVER['REQUEST_URI']) && strpos($_SERVER['REQUEST_URI'], '/single') !== false)) {
    if (count($response) > 0) {
        // 返回第一个文件的信息
        $firstFile = $response[0];
        if ($firstFile['success']) {
            echo json_encode($firstFile);
        } else {
            echo json_encode([
                'success' => false,
                'message' => '文件上传失败'
            ]);
        }
    } else {
        echo json_encode([
            'success' => false,
            'message' => '没有上传文件'
        ]);
    }
}
?>