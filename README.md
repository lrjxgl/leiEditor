# LeiEditor 富文本编辑器

LeiEditor 是一个功能丰富的HTML富文本编辑器，支持图片、音频、视频上传，具有高度可定制性和良好的兼容性，适用于PC端和移动端浏览器。

## 功能特点

- 🎨 **丰富的文本格式化功能**：支持粗体、斜体、下划线、删除线、上标、下标等
- 📐 **文本对齐**：支持左对齐、居中对齐、右对齐、两端对齐
- 📝 **列表功能**：支持有序列表和无序列表
- 🏷️ **标题样式**：支持H1-H6各级标题
- 🎨 **颜色设置**：支持文字颜色和背景颜色
- 📷 **媒体上传**：支持图片、音频、视频上传
- 📄 **文件上传**：支持文档文件（txt、pdf、doc/docx、ppt/pptx、xls/xlsx）和压缩文件（zip、rar、gz、tar、7z）上传
- 🔗 **链接插入**：支持插入超链接
- 📊 **表格插入**：支持插入表格
- 💻 **代码块**：支持插入代码块
- ↩️ **撤销/重做**：支持操作撤销和重做
- 🖥️ **全屏模式**：支持全屏编辑
- 📱 **响应式设计**：完美适配PC和移动端
- 🌙 **主题切换**：支持默认和暗色主题
- 🧩 **模块化设计**：可按需启用/禁用功能模块
- 🔌 **易于集成**：支持Vue、React等框架集成

## 源码编译和开发

### 环境要求
- Node.js 14.0 或更高版本
- npm 6.0 或更高版本

### 安装依赖
```bash
npm install
```

### 构建项目
```bash
# 构建生产版本（生成dist目录）
npm run build
```

构建完成后，会在 `dist/` 目录下生成以下文件：
- `lei-editor.js` - 未压缩的源码
- `lei-editor.min.js` - 压缩后的生产版本
- `lei-editor.css` - 样式文件
- `package.json` - 版本信息

### 启动开发服务器
```bash
# 启动本地开发服务器
npm run serve
```

服务器启动后，可以通过以下地址访问：
- 主页面：http://localhost:3002
- 示例页面：http://localhost:3002/examples
- 上传接口：http://localhost:3002/backend/upload

### 开发模式
```bash
# 启动开发模式（如果存在）
npm run dev
```

## 快速开始

### 1. 引入文件

```html
<link rel="stylesheet" href="src/styles/lei-editor.css">
<script src="src/lei-editor.js"></script>
```

### 2. 创建容器

```html
<div id="editor"></div>
```

### 3. 初始化编辑器

```javascript
const editor = new LeiEditor({
    container: '#editor',
    content: '初始内容',
    uploadUrl: './upload.php'
});
```

## 配置选项

```javascript
const editor = new LeiEditor({
    // 编辑器容器
    container: '#editor',
    
    // 初始内容
    content: '',
    
    // 上传接口地址
    uploadUrl: './upload.php',
    
    // 工具栏配置
    toolbar: {
        // 基础格式化
        basic: ['bold', 'italic', 'underline', 'strikethrough', 'superscript', 'subscript'],
        // 文本对齐
        alignment: ['left', 'center', 'right', 'justify'],
        // 列表
        list: ['ordered', 'unordered'],
        // 标题
        heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
        // 颜色
        color: ['foreColor', 'backColor'],
        // 媒体
        media: ['image', 'video', 'audio', 'file'],
        // 其他
        other: ['link', 'table', 'code', 'undo', 'redo', 'fullscreen']
    },
    
    // 启用的模块
    modules: {
        basic: true,
        alignment: true,
        list: true,
        heading: true,
        color: true,
        media: true,
        other: true
    },
    
    // 媒体上传配置
    media: {
        // 图片上传配置
        image: {
            maxSize: 5 * 1024 * 1024, // 5MB
            allowedTypes: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
            uploadParam: 'image'
        },
        // 视频上传配置
        video: {
            maxSize: 50 * 1024 * 1024, // 50MB
            allowedTypes: ['mp4', 'webm', 'ogg'],
            uploadParam: 'video'
        },
        // 音频上传配置
        audio: {
            maxSize: 10 * 1024 * 1024, // 10MB
            allowedTypes: ['mp3', 'wav', 'ogg'],
            uploadParam: 'audio'
        },
        // 文件上传配置
        file: {
            maxSize: 50 * 1024 * 1024, // 50MB
            allowedTypes: ['txt', 'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'zip', 'rar', 'gz', 'tar', '7z'],
            uploadParam: 'file'
        }
    },
    
    // 占位符文本
    placeholder: '请输入内容...',
    
    // 高度
    height: 'auto',
    
    // 主题
    theme: 'default', // 'default' 或 'dark'
    
    // 语言
    lang: 'zh-CN',
    
    // 是否只读
    readonly: false,
    
    // 回调函数
    onChange: function(content) {
        console.log('内容变化:', content);
    },
    
    onUpload: function(data) {
        console.log('文件上传:', data);
    },
    
    onReady: function() {
        console.log('编辑器就绪');
    }
});
```

## API 方法

### 内容操作

```javascript
// 获取HTML内容
const content = editor.getContent();

// 获取纯文本内容
const text = editor.getTextContent();

// 设置内容
editor.setContent('<p>新内容</p>');

// 追加内容
editor.appendContent('<p>追加的内容</p>');

// 清空内容
editor.clearContent();
```

### 配置操作

```javascript
// 设置主题
editor.setTheme('dark');

// 设置高度
editor.setHeight('300px');

// 启用/禁用编辑器
editor.setReadonly(true);

// 启用/禁用模块
editor.enableModule('media', false);
```

### 其他操作

```javascript
// 销毁编辑器
editor.destroy();
```

## 后端上传接口

LeiEditor 提供了一个Node.js上传接口示例，位于 `backend/upload.js`。该接口支持图片、音频、视频、文档文件和压缩文件上传，并会根据文件类型自动分类存储。 该接口仅供演示，在服务器上使用需删除backend目录或者进行修改。

### 支持的文件类型

- **图片文件**：jpg, jpeg, png, gif, webp
- **音频文件**：mp3, wav, ogg
- **视频文件**：mp4, webm, ogg
- **文档文件**：txt, pdf, doc, docx, ppt, pptx, xls, xlsx
- **压缩文件**：zip, rar, gz, tar, 7z

### 存储目录结构

上传的文件会根据类型自动保存到不同的目录：
- `uploads/images/` - 图片文件
- `uploads/videos/` - 视频文件
- `uploads/audios/` - 音频文件
- `uploads/documents/` - 文档文件
- `uploads/archives/` - 压缩文件

### 接口返回格式

```json
{
    "success": true,
    "message": "文件上传成功",
    "url": "uploads/image/20231201120000_1234567890.jpg",
    "type": "image"
}
```

### 安全特性

- 文件类型验证：严格验证上传文件的MIME类型
- 文件大小限制：不同类型文件有不同的最大大小限制
- 文件名安全处理：自动生成安全的文件名，防止路径遍历攻击
- 压缩文件安全：压缩文件以只读方式存储，需要用户主动解压

## 文件上传功能使用

### 前端配置

在初始化编辑器时，确保文件上传功能已启用：

```javascript
const editor = new LeiEditor({
    container: '#editor',
    uploadUrl: './backend/upload',
    toolbar: {
        media: ['image', 'video', 'audio', 'file'] // 包含文件上传按钮
    },
    modules: {
        media: true // 启用媒体上传模块
    }
});
```

### 文件上传按钮

文件上传按钮位于工具栏的媒体区域，图标为📎。点击该按钮可以上传各种文档和压缩文件。

### 上传后的文件显示

上传的文件会以下载链接的形式插入到编辑器中：
- 文档文件显示为可下载的链接
- 压缩文件显示为可下载的链接，需要用户主动解压
- 所有文件都带有文件类型图标和文件名

### 自定义文件上传

如果需要自定义文件上传逻辑，可以使用 `onUpload` 回调：

```javascript
const editor = new LeiEditor({
    container: '#editor',
    onUpload: function(data) {
        console.log('文件上传完成:', data);
        // data 包含文件类型、URL、响应数据等信息
    }
});
```

## 在Vue中使用

```javascript
// 安装
npm install lei-editor

// 引入
import LeiEditor from 'lei-editor';
import 'lei-editor/dist/lei-editor.css';

// 组件中使用
export default {
    data() {
        return {
            editor: null,
            content: ''
        };
    },
    mounted() {
        this.editor = new LeiEditor({
            container: this.$refs.editor,
            content: this.content,
            onChange: (content) => {
                this.content = content;
                this.$emit('input', content);
            }
        });
    },
    beforeDestroy() {
        if (this.editor) {
            this.editor.destroy();
        }
    }
};
```

## 在React中使用

```javascript
// 安装
npm install lei-editor

// 引入
import LeiEditor from 'lei-editor';
import 'lei-editor/dist/lei-editor.css';

// 组件中使用
import React, { useEffect, useRef } from 'react';

function EditorComponent({ value, onChange }) {
    const editorRef = useRef(null);
    const editorInstance = useRef(null);
    
    useEffect(() => {
        editorInstance.current = new LeiEditor({
            container: editorRef.current,
            content: value,
            onChange: onChange
        });
        
        return () => {
            if (editorInstance.current) {
                editorInstance.current.destroy();
            }
        };
    }, []);
    
    return <div ref={editorRef}></div>;
}
```

## 兼容性说明

### 浏览器兼容性
- Chrome (推荐)
- Firefox
- Safari
- Edge
- IE 11+

### 平台支持
- ✅ PC端浏览器
- ✅ 移动端浏览器
- ❌ 微信小程序（不支持，依赖浏览器DOM API）
- ❌ 其他小程序平台（不支持，依赖浏览器DOM API）

**注意**：LeiEditor基于标准的浏览器DOM API开发，需要浏览器环境支持。微信小程序等封闭环境由于缺乏完整的DOM API支持，无法直接使用本编辑器。

## 许可证

MIT License

## 更新日志

### v1.1.0
- 新增文档和压缩文件上传功能
- 支持txt、pdf、doc/docx、ppt/pptx、xls/xlsx等文档文件
- 支持zip、rar、gz、tar、7z等压缩文件
- 修复文件上传按钮在点击内容框后变为不可用的问题
- 优化文件上传接口，支持更多文件类型
- 添加文件上传安全验证机制

### v1.0.0
- 初始版本发布
- 支持基础文本编辑功能
- 支持图片、音频、视频上传
- 支持响应式设计
- 支持主题切换
- 支持模块化配置

## 贡献

欢迎提交Issue和Pull Request！

## 联系方式

如有问题或建议，请通过以下方式联系：

- 邮箱：example@example.com
- GitHub：https://github.com/username/lei-editor