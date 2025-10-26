const express = require('express');
const path = require('path');
const fs = require('fs');
const uploadRouter = require('../backend/upload');

const app = express();
const port = process.env.PORT || 3002;

// 设置静态文件目录
app.use('/dist', express.static(path.join(__dirname, '../dist')));
app.use('/src', express.static(path.join(__dirname, '../src')));
app.use('/examples', express.static(path.join(__dirname, '../examples')));
app.use('/backend', express.static(path.join(__dirname, '../backend')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 解析JSON和URL编码的请求体
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 使用上传路由
app.use('/backend/upload', uploadRouter);

// 主页重定向到示例页面
app.get('/', (req, res) => {
    res.redirect('/examples');
});

// 示例页面路由
app.get('/examples', (req, res) => {
    const indexPath = path.join(__dirname, '../examples/index.html');
    
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send('示例页面不存在');
    }
});

// 启动服务器
app.listen(port, () => {
    console.log(`LeiEditor 开发服务器已启动`);
    console.log(`访问地址: http://localhost:${port}`);
    console.log(`示例页面: http://localhost:${port}/examples`);
    console.log(`上传接口: http://localhost:${port}/backend/upload`);
});

// 错误处理
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('服务器错误');
});