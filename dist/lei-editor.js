/**
 * LeiEditor - 富文本编辑器核心类
 * 支持图片、音频、视频上传，可定制模块，兼容PC和移动端
 */
class LeiEditor {
    constructor(options = {}) {
        // 默认配置
        this.options = Object.assign({
            // 编辑器容器
            container: null,
            // 初始内容
            content: '',
            // 上传接口地址
            uploadUrl: './upload.php',
            // 工具栏配置
            toolbar: {
                basic:['source','undo', 'redo','bold', 'italic', 'underline', 'strikethrough'],
                // 文本对齐
                alignment: ['left', 'center', 'right', 'justify',  'superscript', 'subscript'],
                // 列表
                list: ['ordered', 'unordered'],
                // 标题
                heading: ['heading'],
                // 字体大小
                fontSize: ['fontSize'],
                // 颜色
                color: ['foreColor', 'backColor'],
                // 媒体
                media: ['image', 'video', 'audio', 'file'],
                // 其他
                other: ['link', 'table', 'code',  'fullscreen']
            },
            // 启用的模块
            modules: {
                basic: true,
                alignment: true,
                list: true,
                heading: true,
                fontSize: true,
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
                    allowedTypes: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'zip', 'rar'],
                    uploadParam: 'file'
                }
            },
            // 占位符文本
            placeholder: '请输入内容...',
            // 高度
            height: 'auto',
            // 主题
            theme: 'default',
            // 语言
            lang: 'zh-CN',
            // 是否只读
            readonly: false,
            // 回调函数
            onChange: null,
            onUpload: null,
            onReady: null
        }, options);

        // 初始化编辑器
        this.init();
    }

    /**
     * 初始化编辑器
     */
    init() {
        if (!this.options.container) {
            throw new Error('LeiEditor: 容器元素不能为空');
        }

        // 获取容器元素
        this.container = typeof this.options.container === 'string' 
            ? document.querySelector(this.options.container) 
            : this.options.container;

        if (!this.container) {
            throw new Error('LeiEditor: 找不到容器元素');
        }

        // 创建编辑器结构
        this.createEditorStructure();

        // 初始化工具栏
        this.initToolbar();

        // 初始化编辑区域
        this.initEditor();

        // 初始化事件监听
        this.initEvents();

        // 初始化表格编辑功能
        this.initTableEditing();

        // 设置初始内容
        this.setContent(this.options.content);

        // 触发就绪回调
        if (typeof this.options.onReady === 'function') {
            this.options.onReady.call(this);
        }
    }

    /**
     * 创建编辑器结构
     */
    createEditorStructure() {
        // 清空容器
        this.container.innerHTML = '';

        // 添加编辑器类
        this.container.classList.add('lei-editor');

        // 创建工具栏
        this.toolbar = document.createElement('div');
        this.toolbar.className = 'lei-editor-toolbar';

        // 创建编辑区域容器
        this.editorContainer = document.createElement('div');
        this.editorContainer.className = 'lei-editor-container';

        // 创建编辑区域
        this.editor = document.createElement('div');
        this.editor.className = 'lei-editor-content';
        this.editor.contentEditable = !this.options.readonly;
        this.editor.setAttribute('data-placeholder', this.options.placeholder);

        // 创建状态栏
        this.statusbar = document.createElement('div');
        this.statusbar.className = 'lei-editor-statusbar';

        // 组装编辑器
        this.editorContainer.appendChild(this.editor);
        this.container.appendChild(this.toolbar);
        this.container.appendChild(this.editorContainer);
        this.container.appendChild(this.statusbar);

        // 设置主题
        this.setTheme(this.options.theme);

        // 设置高度
        this.setHeight(this.options.height);
    }

    /**
     * 初始化工具栏
     */
    initToolbar() {
        // 创建工具栏按钮组
        const groups = {
            basic: this.createToolbarGroup('basic', '基础格式'),
            alignment: this.createToolbarGroup('alignment', '对齐方式'),
            list: this.createToolbarGroup('list', '列表'),
            heading: this.createToolbarGroup('heading', '标题'),
            fontSize: this.createToolbarGroup('fontSize', '字体大小'),
            color: this.createToolbarGroup('color', '颜色'),
            media: this.createToolbarGroup('media', '媒体'),
            other: this.createToolbarGroup('other', '其他')
        };

        // 根据配置添加按钮组
        Object.keys(groups).forEach(groupName => {
            if (this.options.modules[groupName]) {
                this.toolbar.appendChild(groups[groupName]);
            }
        });
    }

    /**
     * 创建工具栏按钮组
     */
    createToolbarGroup(groupName, title) {
        const group = document.createElement('div');
        group.className = `lei-editor-toolbar-group lei-editor-toolbar-group-${groupName}`;

        // 添加分隔线
        if (groupName !== 'basic') {
            const separator = document.createElement('div');
            separator.className = 'lei-editor-toolbar-separator';
            group.appendChild(separator);
        }

        // 添加按钮
        this.options.toolbar[groupName].forEach(command => {
            const button = this.createToolbarButton(command);
            if (button) {
                group.appendChild(button);
            }
        });

        return group;
    }

    /**
     * 创建工具栏按钮
     */
    createToolbarButton(command) {
        // 标题使用下拉框
        if (command === 'heading') {
            return this.createHeadingDropdown();
        }
        
        // 字体大小使用下拉框
        if (command === 'fontSize') {
            return this.createFontSizeDropdown();
        }
        
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `lei-editor-toolbar-button lei-editor-toolbar-button-${command}`;
        button.setAttribute('data-command', command);
        button.setAttribute('title', this.getCommandTitle(command));

        // 添加图标
        const icon = document.createElement('span');
        icon.className = `lei-editor-icon lei-editor-icon-${command}`;
        button.appendChild(icon);

        // 添加点击事件
        button.addEventListener('click', () => {
            this.executeCommand(command);
        });

        return button;
    }

    /**
     * 创建标题下拉框
     */
    createHeadingDropdown() {
        const container = document.createElement('div');
        container.className = 'lei-editor-toolbar-dropdown lei-editor-toolbar-dropdown-heading';
        
        // 创建下拉框
        const select = document.createElement('select');
        select.className = 'lei-editor-toolbar-select';
        select.setAttribute('title', '标题');
        
        // 添加选项
        const options = [
            { value: '', text: '正文' },
            { value: 'h1', text: '标题 1' },
            { value: 'h2', text: '标题 2' },
            { value: 'h3', text: '标题 3' },
            { value: 'h4', text: '标题 4' },
            { value: 'h5', text: '标题 5' },
            { value: 'h6', text: '标题 6' }
        ];
        
        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.text;
            select.appendChild(optionElement);
        });
        
        // 添加变化事件
        select.addEventListener('change', () => {
            const value = select.value;
            if (value) {
                this.executeCommand(value);
            } else {
                // 如果选择正文，则清除格式
                this.formatBlock('p');
            }
            this.updateToolbarState();
            this.editor.focus();
        });
        
        container.appendChild(select);
        return container;
    }

    /**
     * 创建字体大小下拉框
     */
    createFontSizeDropdown() {
        const container = document.createElement('div');
        container.className = 'lei-editor-toolbar-dropdown lei-editor-toolbar-dropdown-fontSize';
        
        // 创建下拉框
        const select = document.createElement('select');
        select.className = 'lei-editor-toolbar-select';
        select.setAttribute('title', '字体大小');
        
        // 添加选项（直接使用像素值）
        const options = [
            { value: '', text: '默认' },
            { value: '10px', text: '10px' },
            { value: '12px', text: '12px' },
            { value: '14px', text: '14px' },
            { value: '16px', text: '16px' },
            { value: '18px', text: '18px' },
            { value: '20px', text: '20px' },
            { value: '24px', text: '24px' },
            { value: '28px', text: '28px' },
            { value: '32px', text: '32px' }
        ];
        
        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.text;
            select.appendChild(optionElement);
        });
        
        // 添加变化事件
        select.addEventListener('change', () => {
            const value = select.value;
            if (value) {
                this.executeCommand('fontSize', value);
            } else {
                // 如果选择默认，则清除字体大小格式
                this.executeCommand('fontSize', '14px'); // 默认使用14px
            }
            this.updateToolbarState();
            this.editor.focus();
        });
        
        container.appendChild(select);
        return container;
    }

    /**
     * 获取命令标题
     */
    getCommandTitle(command) {
        const titles = {
            bold: '粗体',
            italic: '斜体',
            underline: '下划线',
            strikethrough: '删除线',
            superscript: '上标',
            subscript: '下标',
            left: '左对齐',
            center: '居中对齐',
            right: '右对齐',
            justify: '两端对齐',
            ordered: '有序列表',
            unordered: '无序列表',
            h1: '标题1',
            h2: '标题2',
            h3: '标题3',
            h4: '标题4',
            h5: '标题5',
            h6: '标题6',
            fontSize: '字体大小',
            foreColor: '文字颜色',
            backColor: '背景颜色',
            image: '插入图片',
            video: '插入视频',
            audio: '插入音频',
            link: '插入链接',
            table: '插入表格',
            code: '代码块',
            source: '源码编辑',
            undo: '撤销',
            redo: '重做',
            fullscreen: '全屏'
        };
        return titles[command] || command;
    }

    /**
     * 初始化编辑区域
     */
    initEditor() {
        // 设置编辑区域样式
        this.editor.style.minHeight = '200px';
        this.editor.style.outline = 'none';
        this.editor.style.padding = '10px';
        this.editor.style.overflow = 'auto';

        // 处理粘贴事件
        this.editor.addEventListener('paste', this.handlePaste.bind(this));

        // 处理拖放事件
        this.editor.addEventListener('dragover', this.handleDragOver.bind(this));
        this.editor.addEventListener('drop', this.handleDrop.bind(this));
    }

    /**
     * 初始化事件监听
     */
    initEvents() {
        // 监听内容变化
        this.editor.addEventListener('input', () => {
            if (typeof this.options.onChange === 'function') {
                this.options.onChange.call(this, this.getContent());
            }
            this.updateStatus();
        });

        // 监听选择变化
        document.addEventListener('selectionchange', () => {
            this.updateToolbarState();
        });

        // 监听键盘快捷键
        this.editor.addEventListener('keydown', this.handleKeydown.bind(this));
        
        // 监听图片点击事件
        this.editor.addEventListener('click', this.handleImageClick.bind(this));
    }

    /**
     * 执行命令
     */
    executeCommand(command, value = null) {
        // 处理媒体上传命令
        if (['image', 'video', 'audio', 'file'].includes(command)) {
            this.uploadMedia(command);
            return;
        }

        // 处理颜色命令
        if (['foreColor', 'backColor'].includes(command)) {
            this.showColorPicker(command);
            return;
        }

        // 处理链接命令
        if (command === 'link') {
            this.showLinkDialog();
            return;
        }

        // 处理表格命令
        if (command === 'table') {
            this.showTableDialog();
            return;
        }

        // 处理代码块命令
        if (command === 'code') {
            this.insertCodeBlock();
            return;
        }

        // 处理源码编辑命令
        if (command === 'source') {
            this.showSourceEditor();
            return;
        }

        // 处理全屏命令
        if (command === 'fullscreen') {
            this.toggleFullscreen();
            return;
        }

        // 处理撤销和重做命令
        if (command === 'undo') {
            this.undo();
            this.updateToolbarState();
            this.editor.focus();
            return;
        }
        
        if (command === 'redo') {
            this.redo();
            this.updateToolbarState();
            this.editor.focus();
            return;
        }

        // 处理列表命令
        if (command === 'ordered') {
            this.insertOrderedList();
            this.updateToolbarState();
            this.editor.focus();
            return;
        }
        
        if (command === 'unordered') {
            this.insertUnorderedList();
            this.updateToolbarState();
            this.editor.focus();
            return;
        }

        // 处理标题命令
        if (command.startsWith('h')) {
            this.formatBlock(command);
            this.updateToolbarState();
            this.editor.focus();
            return;
        }

        // 处理字体大小命令
        if (command === 'fontSize') {
            this.setFontSize(value);
            this.updateToolbarState();
            this.editor.focus();
            return;
        }

        // 处理对齐命令
        if (command === 'left') {
            this.setTextAlign('left');
            this.updateToolbarState();
            this.editor.focus();
            return;
        }
        
        if (command === 'center') {
            this.setTextAlign('center');
            this.updateToolbarState();
            this.editor.focus();
            return;
        }
        
        if (command === 'right') {
            this.setTextAlign('right');
            this.updateToolbarState();
            this.editor.focus();
            return;
        }
        
        if (command === 'justify') {
            this.setTextAlign('justify');
            this.updateToolbarState();
            this.editor.focus();
            return;
        }

        // 执行标准命令
        this.executeModernCommand(command, value);
        this.updateToolbarState();
        this.editor.focus();
    }

    /**
     * 上传媒体文件
     */
    uploadMedia(type) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = this.getMediaAccept(type);
        
        input.addEventListener('change', () => {
            if (input.files && input.files[0]) {
                const file = input.files[0];
                
                // 验证文件
                if (!this.validateMediaFile(file, type)) {
                    return;
                }
                
                // 上传文件
                this.uploadFile(file, type);
            }
        });
        
        input.click();
    }

    /**
     * 获取媒体文件接受的类型
     */
    getMediaAccept(type) {
        const mediaConfig = this.options.media[type];
        return mediaConfig.allowedTypes.map(ext => `.${ext}`).join(',');
    }

    /**
     * 验证媒体文件
     */
    validateMediaFile(file, type) {
        const mediaConfig = this.options.media[type];
        
        // 检查文件大小
        if (file.size > mediaConfig.maxSize) {
            alert(`文件大小不能超过 ${mediaConfig.maxSize / 1024 / 1024}MB`);
            return false;
        }
        
        // 检查文件类型
        const ext = file.name.split('.').pop().toLowerCase();
        if (!mediaConfig.allowedTypes.includes(ext)) {
            alert(`不支持的文件类型，仅支持: ${mediaConfig.allowedTypes.join(', ')}`);
            return false;
        }
        
        return true;
    }

    /**
     * 上传文件
     */
    uploadFile(file, type, callback = null) {
        const formData = new FormData();
        formData.append(this.options.media[type].uploadParam, file);
        
        // 显示上传进度
        this.showUploadProgress();
        
        fetch(this.options.uploadUrl, {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            this.hideUploadProgress();
            
            if (data.success) {
                // 如果有回调函数，则调用回调函数
                if (typeof callback === 'function') {
                    callback(data.url);
                } else {
                    // 插入媒体元素
                    if (type === 'file') {
                        // 文件类型需要传递文件名
                        this.insertMediaElement(type, data.url, file.name);
                    } else {
                        this.insertMediaElement(type, data.url);
                    }
                }
                
                // 触发上传成功回调
                if (typeof this.options.onUpload === 'function') {
                    this.options.onUpload.call(this, {
                        type,
                        file,
                        url: data.url,
                        response: data
                    });
                }
            } else {
                alert(data.message || '上传失败');
            }
        })
        .catch(error => {
            this.hideUploadProgress();
            console.error('上传错误:', error);
            alert('上传失败，请检查网络连接');
        });
    }

    /**
     * 插入媒体元素
     */
    insertMediaElement(type, url, fileName = '') {
        let element;
        
        switch (type) {
            case 'image':
                element = `<img src="${url}" alt="图片" style="max-width: 100%;">`;
                break;
            case 'video':
                element = `<video src="${url}" controls style="max-width: 100%;"></video>`;
                break;
            case 'audio':
                element = `<audio src="${url}" controls style="width: 100%;"></audio>`;
                break;
            case 'file':
                // 文件类型插入下载链接
                const displayName = fileName || '下载文件';
                element = `<a href="${url}" download="${fileName}" style="display: inline-block; padding: 8px 16px; background: #f0f0f0; border: 1px solid #ddd; border-radius: 4px; text-decoration: none; color: #333;">📎 ${displayName}</a>`;
                break;
        }
        
        this.insertHTML(element);
    }

    /**
     * 插入HTML
     */
    insertHTML(html) {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            
            const fragment = document.createDocumentFragment();
            const div = document.createElement('div');
            div.innerHTML = html;
            
            while (div.firstChild) {
                fragment.appendChild(div.firstChild);
            }
            
            range.insertNode(fragment);
        } else {
            this.editor.innerHTML += html;
        }
        
        // 触发内容变化事件
        this.editor.dispatchEvent(new Event('input'));
    }

    /**
     * 显示上传进度
     */
    showUploadProgress() {
        if (!this.uploadProgress) {
            this.uploadProgress = document.createElement('div');
            this.uploadProgress.className = 'lei-editor-upload-progress';
            this.uploadProgress.innerHTML = '<div class="lei-editor-upload-progress-bar"></div>';
            this.container.appendChild(this.uploadProgress);
        }
    }

    /**
     * 隐藏上传进度
     */
    hideUploadProgress() {
        if (this.uploadProgress) {
            this.container.removeChild(this.uploadProgress);
            this.uploadProgress = null;
        }
    }

    /**
     * 显示颜色选择器
     */
    showColorPicker(command) {
        // 保存当前编辑器的选区
        const selection = window.getSelection();
        let savedRange = null;
        
        if (selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }
        
        // 获取当前颜色
        const currentColor = document.queryCommandValue(command);
        const currentHexColor = currentColor ? this.rgbToHex(currentColor) : '#000000';
        
        // 创建自定义颜色选择器对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog lei-editor-color-picker-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <h3>${command === 'foreColor' ? '文字颜色' : '背景颜色'}</h3>
                <div class="lei-editor-dialog-form">
                    <div class="lei-editor-color-picker-preview">
                        <div class="lei-editor-color-preview-text" style="color: ${currentHexColor}; background-color: ${command === 'backColor' ? currentHexColor : 'transparent'};">
                            预览文字效果
                        </div>
                    </div>
                    <div class="lei-editor-color-picker-grid">
                        <div class="lei-editor-color-picker-row">
                            <div class="lei-editor-color-option" data-color="#000000" style="background-color: #000000;"></div>
                            <div class="lei-editor-color-option" data-color="#333333" style="background-color: #333333;"></div>
                            <div class="lei-editor-color-option" data-color="#666666" style="background-color: #666666;"></div>
                            <div class="lei-editor-color-option" data-color="#999999" style="background-color: #999999;"></div>
                            <div class="lei-editor-color-option" data-color="#cccccc" style="background-color: #cccccc;"></div>
                            <div class="lei-editor-color-option" data-color="#ffffff" style="background-color: #ffffff; border: 1px solid #ddd;"></div>
                        </div>
                        <div class="lei-editor-color-picker-row">
                            <div class="lei-editor-color-option" data-color="#ff0000" style="background-color: #ff0000;"></div>
                            <div class="lei-editor-color-option" data-color="#ff9900" style="background-color: #ff9900;"></div>
                            <div class="lei-editor-color-option" data-color="#ffff00" style="background-color: #ffff00;"></div>
                            <div class="lei-editor-color-option" data-color="#00ff00" style="background-color: #00ff00;"></div>
                            <div class="lei-editor-color-option" data-color="#00ffff" style="background-color: #00ffff;"></div>
                            <div class="lei-editor-color-option" data-color="#0000ff" style="background-color: #0000ff;"></div>
                        </div>
                        <div class="lei-editor-color-picker-row">
                            <div class="lei-editor-color-option" data-color="#ff00ff" style="background-color: #ff00ff;"></div>
                            <div class="lei-editor-color-option" data-color="#9900ff" style="background-color: #9900ff;"></div>
                            <div class="lei-editor-color-option" data-color="#ff6699" style="background-color: #ff6699;"></div>
                            <div class="lei-editor-color-option" data-color="#ff3366" style="background-color: #ff3366;"></div>
                            <div class="lei-editor-color-option" data-color="#3366ff" style="background-color: #3366ff;"></div>
                            <div class="lei-editor-color-option" data-color="#33cc99" style="background-color: #33cc99;"></div>
                        </div>
                    </div>
                    <div class="lei-editor-color-picker-custom">
                        <label>自定义颜色:</label>
                        <input type="color" class="lei-editor-color-custom-input" value="${currentHexColor}">
                        <span class="lei-editor-color-hex">${currentHexColor}</span>
                    </div>
                </div>
                <div class="lei-editor-dialog-buttons">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取对话框元素
        const previewText = dialog.querySelector('.lei-editor-color-preview-text');
        const colorOptions = dialog.querySelectorAll('.lei-editor-color-option');
        const customColorInput = dialog.querySelector('.lei-editor-color-custom-input');
        const colorHex = dialog.querySelector('.lei-editor-color-hex');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        
        let selectedColor = currentHexColor;
        
        // 更新预览
        const updatePreview = (color) => {
            selectedColor = color;
            if (command === 'foreColor') {
                previewText.style.color = color;
            } else {
                previewText.style.backgroundColor = color;
            }
            colorHex.textContent = color;
            customColorInput.value = color;
        };
        
        // 颜色选项点击事件
        colorOptions.forEach(option => {
            option.addEventListener('click', () => {
                const color = option.getAttribute('data-color');
                updatePreview(color);
                
                // 移除其他选项的选中状态
                colorOptions.forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
            });
        });
        
        // 自定义颜色输入变化事件
        customColorInput.addEventListener('input', () => {
            updatePreview(customColorInput.value);
            
            // 移除预设颜色的选中状态
            colorOptions.forEach(opt => opt.classList.remove('selected'));
        });
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            try {
                // 恢复编辑器选区
                if (savedRange) {
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(savedRange);
                }
                
                // 应用颜色
                this.applyColor(command, selectedColor);
                this.updateToolbarState();
                
                // 设置编辑器焦点
                this.editor.focus();
            } catch (error) {
                console.error('应用颜色时出错:', error);
            } finally {
                // 确保对话框关闭
                if (dialog.parentNode === document.body) {
                    document.body.removeChild(dialog);
                }
            }
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
            }
        });
        
        // 初始化选中状态
        colorOptions.forEach(option => {
            if (option.getAttribute('data-color') === currentHexColor.toLowerCase()) {
                option.classList.add('selected');
            }
        });
    }

    /**
     * RGB转HEX
     */
    rgbToHex(rgb) {
        if (!rgb || rgb.indexOf('rgb') !== 0) {
            return '#000000';
        }
        
        const values = rgb.match(/\d+/g);
        if (!values || values.length < 3) {
            return '#000000';
        }
        
        const r = parseInt(values[0]).toString(16).padStart(2, '0');
        const g = parseInt(values[1]).toString(16).padStart(2, '0');
        const b = parseInt(values[2]).toString(16).padStart(2, '0');
        
        return `#${r}${g}${b}`;
    }

    /**
     * 显示链接对话框
     */
    showLinkDialog() {
        // 保存当前编辑器的选区
        const selection = window.getSelection();
        let savedRange = null;
        
        if (selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }
        
        const selectedText = selection.toString();
        const currentUrl = selection.rangeCount > 0 && selection.getRangeAt(0).commonAncestorContainer.parentNode.tagName === 'A'
            ? selection.getRangeAt(0).commonAncestorContainer.parentNode.href
            : '';
        
        // 创建对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <h3>插入链接</h3>
                <div class="lei-editor-dialog-form">
                    <div class="lei-editor-dialog-form-item">
                        <label>链接文本:</label>
                        <input type="text" class="lei-editor-dialog-input" value="${selectedText}" placeholder="请输入链接文本">
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>链接地址:</label>
                        <input type="url" class="lei-editor-dialog-input" value="${currentUrl}" placeholder="请输入链接地址">
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>打开方式:</label>
                        <select class="lei-editor-dialog-select">
                            <option value="_self">当前窗口</option>
                            <option value="_blank">新窗口</option>
                        </select>
                    </div>
                </div>
                <div class="lei-editor-dialog-buttons">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取表单元素
        const textInput = dialog.querySelector('input[type="text"]');
        const urlInput = dialog.querySelector('input[type="url"]');
        const targetSelect = dialog.querySelector('select');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        
        // 聚焦到URL输入框
        urlInput.focus();
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            try {
                const url = urlInput.value.trim();
                if (!url) {
                    alert('请输入链接地址');
                    return;
                }
                
                const text = textInput.value.trim() || url;
                const target = targetSelect.value;
                
                // 恢复编辑器选区
                if (savedRange) {
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(savedRange);
                }
                
                // 创建链接
                const link = `<a href="${url}" target="${target}">${text}</a>`;
                this.insertHTML(link);
                
                // 设置编辑器焦点
                this.editor.focus();
            } catch (error) {
                console.error('插入链接时出错:', error);
            } finally {
                // 确保对话框关闭
                if (dialog.parentNode === document.body) {
                    document.body.removeChild(dialog);
                }
            }
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
            }
        });
    }

    /**
     * 初始化表格编辑功能
     */
    initTableEditing() {
        // 创建表格编辑工具栏
        this.createTableToolbar();
        
        // 创建表格右键菜单
        this.createTableContextMenu();
        
        // 监听表格点击事件
        this.editor.addEventListener('click', (e) => {
            this.handleTableClick(e);
        });
        
        // 监听表格鼠标按下事件（用于拖拽选择）
        this.editor.addEventListener('mousedown', (e) => {
            this.handleTableMouseDown(e);
        });
        
        // 监听表格鼠标移动事件（用于拖拽选择）
        this.editor.addEventListener('mousemove', (e) => {
            this.handleTableMouseMove(e);
        });
        
        // 监听表格鼠标释放事件（用于拖拽选择）
        this.editor.addEventListener('mouseup', (e) => {
            this.handleTableMouseUp(e);
        });
        
        // 监听表格右键事件
        this.editor.addEventListener('contextmenu', (e) => {
            this.handleTableContextMenu(e);
        });
        
        // 监听键盘事件，支持删除表格等操作
        this.editor.addEventListener('keydown', (e) => {
            this.handleTableKeydown(e);
        });
        
        // 初始化拖拽选择状态
        this.isSelectingCells = false;
        this.selectStartCell = null;
    }
    
    /**
     * 创建表格编辑工具栏
     */
    createTableToolbar() {
        this.tableToolbar = document.createElement('div');
        this.tableToolbar.className = 'lei-editor-table-toolbar';
        this.tableToolbar.innerHTML = `
            <button class="lei-editor-table-toolbar-button" data-action="add-row-above">↑ 添行</button>
            <button class="lei-editor-table-toolbar-button" data-action="add-row-below">↓ 添行</button>
            <button class="lei-editor-table-toolbar-button" data-action="add-col-left">← 添列</button>
            <button class="lei-editor-table-toolbar-button" data-action="add-col-right">→ 添列</button>
            <button class="lei-editor-table-toolbar-button" data-action="delete-row">删行</button>
            <button class="lei-editor-table-toolbar-button" data-action="delete-col">删列</button>
            <button class="lei-editor-table-toolbar-button" data-action="merge-cells">合并</button>
            <button class="lei-editor-table-toolbar-button" data-action="split-cell">拆分</button>
            <button class="lei-editor-table-toolbar-button" data-action="delete-table">删表</button>
        `;
        
        document.body.appendChild(this.tableToolbar);
        
        // 绑定工具栏按钮事件
        this.tableToolbar.addEventListener('click', (e) => {
            if (e.target.classList.contains('lei-editor-table-toolbar-button')) {
                this.handleTableToolbarClick(e.target);
            }
        });
    }
    
    /**
     * 创建表格右键菜单
     */
    createTableContextMenu() {
        this.tableContextMenu = document.createElement('div');
        this.tableContextMenu.className = 'lei-editor-table-context-menu';
        this.tableContextMenu.innerHTML = `
            <div class="lei-editor-table-context-menu-item" data-action="add-row-above">在上方插入行</div>
            <div class="lei-editor-table-context-menu-item" data-action="add-row-below">在下方插入行</div>
            <div class="lei-editor-table-context-menu-item" data-action="add-col-left">在左侧插入列</div>
            <div class="lei-editor-table-context-menu-item" data-action="add-col-right">在右侧插入列</div>
            <div class="lei-editor-table-context-menu-item" data-action="delete-row">删除行</div>
            <div class="lei-editor-table-context-menu-item" data-action="delete-col">删除列</div>
            <div class="lei-editor-table-context-menu-item" data-action="merge-cells">合并单元格</div>
            <div class="lei-editor-table-context-menu-item" data-action="split-cell">拆分单元格</div>
            <div class="lei-editor-table-context-menu-item" data-action="delete-table">删除表格</div>
        `;
        
        document.body.appendChild(this.tableContextMenu);
        
        // 绑定右键菜单事件
        this.tableContextMenu.addEventListener('click', (e) => {
            if (e.target.classList.contains('lei-editor-table-context-menu-item')) {
                this.handleTableContextMenuItemClick(e.target);
            }
        });
    }
    
    /**
     * 处理表格点击事件
     */
    handleTableClick(e) {
        const target = e.target;
        
        // 检查是否点击了表格
        if (target.tagName === 'TD' || target.tagName === 'TH') {
            // 如果是拖拽选择刚刚结束，不要处理点击事件
            if (this.isSelectingCells) {
                return;
            }
            
            // 如果按住Shift键，则进行多选
            if (e.shiftKey && this.currentTableCell) {
                this.selectMultipleCells(target);
            } else {
                // 单选模式 - 只设置选中状态，不显示工具栏
                this.currentTableCell = target;
                this.currentTable = target.closest('table');
                this.clearTableSelection();
                target.classList.add('selected');
            }
        } else if (target.tagName === 'TABLE') {
            // 点击表格时选中第一个单元格
            this.currentTableCell = target.rows[0].cells[0];
            this.currentTable = target;
            this.clearTableSelection();
            target.rows[0].cells[0].classList.add('selected');
        } else {
            // 点击其他地方时清除选中状态
            this.clearTableSelection();
            this.hideTableToolbar();
            this.hideTableContextMenu();
        }
    }
    
    /**
     * 显示表格工具栏
     */
    showTableToolbar(cell) {
        if (!this.tableToolbar) return;
        
        const rect = cell.getBoundingClientRect();
        this.tableToolbar.style.left = rect.left + 'px';
        this.tableToolbar.style.top = (rect.top - 40) + 'px';
        this.tableToolbar.classList.add('show');
        
        // 保存当前选中的单元格
        this.currentTableCell = cell;
        this.currentTable = cell.closest('table');
        
        // 高亮选中的单元格
        this.clearTableSelection();
        cell.classList.add('selected');
    }
    
    /**
     * 隐藏表格工具栏
     */
    hideTableToolbar() {
        if (this.tableToolbar) {
            this.tableToolbar.classList.remove('show');
        }
        this.clearTableSelection();
    }
    
    /**
     * 清除表格选中状态
     */
    clearTableSelection() {
        if (this.currentTable) {
            const cells = this.currentTable.querySelectorAll('td, th');
            cells.forEach(cell => {
                cell.classList.remove('selected', 'selected-multiple');
            });
        }
    }
    
    /**
     * 选择多个单元格
     */
    selectMultipleCells(endCell) {
        if (!this.currentTableCell || !endCell) return;
        
        const startCell = this.currentTableCell;
        const table = this.currentTable;
        
        const startRow = startCell.parentNode.rowIndex;
        const startCol = startCell.cellIndex;
        const endRow = endCell.parentNode.rowIndex;
        const endCol = endCell.cellIndex;
        
        const minRow = Math.min(startRow, endRow);
        const maxRow = Math.max(startRow, endRow);
        const minCol = Math.min(startCol, endCol);
        const maxCol = Math.max(startCol, endCol);
        
        // 清除所有选中状态
        this.clearTableSelection();
        
        // 高亮选中的单元格范围
        for (let i = minRow; i <= maxRow; i++) {
            for (let j = minCol; j <= maxCol; j++) {
                const cell = table.rows[i].cells[j];
                if (cell) {
                    cell.classList.add('selected-multiple');
                }
            }
        }
        
        // 高亮起始单元格
        startCell.classList.add('selected');
    }
    
    /**
     * 处理表格鼠标按下事件
     */
    handleTableMouseDown(e) {
        const target = e.target;
        
        // 检查是否点击了表格单元格
        if (target.tagName === 'TD' || target.tagName === 'TH') {
            // 开始拖拽选择
            this.isSelectingCells = true;
            this.selectStartCell = target;
            this.currentTableCell = target;
            this.currentTable = target.closest('table');
            
            // 清除之前的选中状态
            this.clearTableSelection();
            
            // 高亮起始单元格
            target.classList.add('selected');
        }
    }
    
    /**
     * 处理表格鼠标移动事件
     */
    handleTableMouseMove(e) {
        if (!this.isSelectingCells) return;
        
        const target = e.target;
        
        // 检查是否在表格单元格上移动
        if (target.tagName === 'TD' || target.tagName === 'TH') {
            // 进行拖拽选择
            this.selectMultipleCells(target);
        }
    }
    
    /**
     * 处理表格鼠标释放事件
     */
    handleTableMouseUp(e) {
        if (this.isSelectingCells) {
            // 结束拖拽选择，但保持选中状态
            this.isSelectingCells = false;
            // 注意：不要清除selectStartCell，以便后续操作可以知道选择的起始位置
        }
    }
    
    /**
     * 处理表格工具栏按钮点击
     */
    handleTableToolbarClick(button) {
        const action = button.getAttribute('data-action');
        if (!this.currentTableCell || !action) return;
        
        switch (action) {
            case 'add-row-above':
                this.addTableRow('above');
                break;
            case 'add-row-below':
                this.addTableRow('below');
                break;
            case 'add-col-left':
                this.addTableColumn('left');
                break;
            case 'add-col-right':
                this.addTableColumn('right');
                break;
            case 'delete-row':
                this.deleteTableRow();
                break;
            case 'delete-col':
                this.deleteTableColumn();
                break;
            case 'merge-cells':
                this.mergeTableCells();
                break;
            case 'split-cell':
                this.splitTableCell();
                break;
            case 'delete-table':
                this.deleteTable();
                break;
        }
    }
    
    /**
     * 添加表格行
     */
    addTableRow(position) {
        if (!this.currentTableCell) return;
        
        const row = this.currentTableCell.parentNode;
        const table = this.currentTable;
        const colCount = table.rows[0].cells.length;
        
        const newRow = document.createElement('tr');
        for (let i = 0; i < colCount; i++) {
            const cell = document.createElement('td');
            cell.innerHTML = '&nbsp;';
            cell.style.padding = '5px';
            cell.style.border = '1px solid #ddd';
            newRow.appendChild(cell);
        }
        
        if (position === 'above') {
            table.insertBefore(newRow, row);
        } else {
            table.insertBefore(newRow, row.nextSibling);
        }
    }
    
    /**
     * 添加表格列
     */
    addTableColumn(position) {
        if (!this.currentTableCell) return;
        
        const cellIndex = this.currentTableCell.cellIndex;
        const table = this.currentTable;
        
        for (let i = 0; i < table.rows.length; i++) {
            const row = table.rows[i];
            const newCell = document.createElement(i === 0 ? 'th' : 'td');
            newCell.innerHTML = '&nbsp;';
            newCell.style.padding = '5px';
            newCell.style.border = '1px solid #ddd';
            
            if (position === 'left') {
                row.insertBefore(newCell, row.cells[cellIndex]);
            } else {
                row.insertBefore(newCell, row.cells[cellIndex + 1] || null);
            }
        }
    }
    
    /**
     * 删除表格行
     */
    deleteTableRow() {
        if (!this.currentTableCell) return;
        
        const row = this.currentTableCell.parentNode;
        const table = this.currentTable;
        
        if (table.rows.length <= 1) {
            alert('表格至少需要保留一行');
            return;
        }
        
        table.deleteRow(row.rowIndex);
    }
    
    /**
     * 删除表格列
     */
    deleteTableColumn() {
        if (!this.currentTableCell) return;
        
        const cellIndex = this.currentTableCell.cellIndex;
        const table = this.currentTable;
        
        if (table.rows[0].cells.length <= 1) {
            alert('表格至少需要保留一列');
            return;
        }
        
        for (let i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(cellIndex);
        }
    }
    
    /**
     * 合并单元格
     */
    mergeTableCells() {
        if (!this.currentTableCell) return;
        
        const selection = window.getSelection();
        if (selection.rangeCount === 0) return;
        
        const range = selection.getRangeAt(0);
        const startCell = range.startContainer.closest('td, th');
        const endCell = range.endContainer.closest('td, th');
        
        if (!startCell || !endCell || startCell === endCell) {
            alert('请选择要合并的多个单元格');
            return;
        }
        
        const startRow = startCell.parentNode.rowIndex;
        const startCol = startCell.cellIndex;
        const endRow = endCell.parentNode.rowIndex;
        const endCol = endCell.cellIndex;
        
        const minRow = Math.min(startRow, endRow);
        const maxRow = Math.max(startRow, endRow);
        const minCol = Math.min(startCol, endCol);
        const maxCol = Math.max(startCol, endCol);
        
        const table = this.currentTable;
        const targetCell = table.rows[minRow].cells[minCol];
        
        // 设置合并属性
        targetCell.rowSpan = maxRow - minRow + 1;
        targetCell.colSpan = maxCol - minCol + 1;
        
        // 删除被合并的单元格
        for (let i = minRow; i <= maxRow; i++) {
            for (let j = minCol; j <= maxCol; j++) {
                if (i === minRow && j === minCol) continue;
                table.rows[i].deleteCell(j);
            }
        }
    }
    
    /**
     * 拆分单元格
     */
    splitTableCell() {
        if (!this.currentTableCell) return;
        
        const cell = this.currentTableCell;
        const rowSpan = cell.rowSpan || 1;
        const colSpan = cell.colSpan || 1;
        
        if (rowSpan === 1 && colSpan === 1) {
            alert('该单元格无需拆分');
            return;
        }
        
        const row = cell.parentNode;
        const table = this.currentTable;
        
        // 移除合并属性
        cell.removeAttribute('rowspan');
        cell.removeAttribute('colspan');
        
        // 添加新的单元格
        for (let i = 0; i < rowSpan; i++) {
            for (let j = 0; j < colSpan; j++) {
                if (i === 0 && j === 0) continue;
                
                const newCell = document.createElement(cell.tagName);
                newCell.innerHTML = '&nbsp;';
                newCell.style.padding = '5px';
                newCell.style.border = '1px solid #ddd';
                
                if (i === 0) {
                    row.insertBefore(newCell, row.cells[cell.cellIndex + j] || null);
                } else {
                    const newRow = table.insertRow(row.rowIndex + i);
                    for (let k = 0; k < table.rows[0].cells.length; k++) {
                        const emptyCell = document.createElement('td');
                        emptyCell.innerHTML = '&nbsp;';
                        emptyCell.style.padding = '5px';
                        emptyCell.style.border = '1px solid #ddd';
                        newRow.appendChild(emptyCell);
                    }
                }
            }
        }
    }
    
    /**
     * 删除表格
     */
    deleteTable() {
        if (!this.currentTable) return;
        
        if (confirm('确定要删除这个表格吗？')) {
            this.currentTable.remove();
            this.hideTableToolbar();
        }
    }
    
    /**
     * 处理表格右键菜单
     */
    handleTableContextMenu(e) {
        const target = e.target;
        
        if (target.tagName === 'TD' || target.tagName === 'TH') {
            e.preventDefault();
            this.showTableContextMenu(target, e.clientX, e.clientY);
        }
    }
    
    /**
     * 显示表格右键菜单
     */
    showTableContextMenu(cell, x, y) {
        if (!this.tableContextMenu) return;
        
        this.tableContextMenu.style.left = x + 'px';
        this.tableContextMenu.style.top = y + 'px';
        this.tableContextMenu.classList.add('show');
        
        this.currentTableCell = cell;
        this.currentTable = cell.closest('table');
        
        this.clearTableSelection();
        cell.classList.add('selected');
    }
    
    /**
     * 隐藏表格右键菜单
     */
    hideTableContextMenu() {
        if (this.tableContextMenu) {
            this.tableContextMenu.classList.remove('show');
        }
    }
    
    /**
     * 处理表格右键菜单项点击
     */
    handleTableContextMenuItemClick(item) {
        const action = item.getAttribute('data-action');
        if (!this.currentTableCell || !action) return;
        
        // 调用对应的表格操作方法
        this.handleTableToolbarClick({ getAttribute: () => action });
    }
    
    /**
     * 处理表格键盘事件
     */
    handleTableKeydown(e) {
        if (e.key === 'Delete' && this.currentTable) {
            if (e.ctrlKey) {
                // Ctrl+Delete 删除整个表格
                this.deleteTable();
            }
        }
    }

    /**
     * 显示插入表格对话框
     */
    showTableDialog() {
        // 保存当前编辑器的选区
        const selection = window.getSelection();
        let savedRange = null;
        
        if (selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }
        
        // 创建对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <h3>插入表格</h3>
                <div class="lei-editor-dialog-form">
                    <div class="lei-editor-dialog-form-item">
                        <label>行数:</label>
                        <input type="number" class="lei-editor-dialog-input" value="3" min="1" max="20">
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>列数:</label>
                        <input type="number" class="lei-editor-dialog-input" value="3" min="1" max="20">
                    </div>
                </div>
                <div class="lei-editor-dialog-buttons">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取表单元素
        const rowsInput = dialog.querySelector('input[type="number"]:first-of-type');
        const colsInput = dialog.querySelector('input[type="number"]:last-of-type');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        
        // 聚焦到行数输入框
        rowsInput.focus();
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            try {
                const rows = parseInt(rowsInput.value);
                const cols = parseInt(colsInput.value);
                
                if (rows < 1 || rows > 20 || cols < 1 || cols > 20) {
                    alert('行数和列数必须在1-20之间');
                    return;
                }
                
                // 恢复编辑器选区
                if (savedRange) {
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(savedRange);
                }
                
                // 创建表格
                let table = '<table border="1" style="border-collapse: collapse; width: 100%;">';
                
                // 添加表头
                table += '<thead><tr>';
                for (let i = 0; i < cols; i++) {
                    table += '<th style="padding: 5px; border: 1px solid #ddd;">标题</th>';
                }
                table += '</tr></thead>';
                
                // 添加表体
                table += '<tbody>';
                for (let i = 0; i < rows; i++) {
                    table += '<tr>';
                    for (let j = 0; j < cols; j++) {
                        table += '<td style="padding: 5px; border: 1px solid #ddd;">内容</td>';
                    }
                    table += '</tr>';
                }
                table += '</tbody></table>';
                
                this.insertHTML(table);
                
                // 设置编辑器焦点
                this.editor.focus();
            } catch (error) {
                console.error('插入表格时出错:', error);
            } finally {
                // 确保对话框关闭
                if (dialog.parentNode === document.body) {
                    document.body.removeChild(dialog);
                }
            }
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
            }
        });
    }

    /**
     * 插入代码块
     */
    insertCodeBlock() {
        // 保存当前编辑器的选区
        const selection = window.getSelection();
        let savedRange = null;
        
        if (selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
        }
        
        // 创建对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <h3>插入代码块</h3>
                <div class="lei-editor-dialog-form">
                    <div class="lei-editor-dialog-form-item">
                        <label>语言:</label>
                        <select class="lei-editor-dialog-select">
                            <option value="">纯文本</option>
                            <option value="javascript">JavaScript</option>
                            <option value="html">HTML</option>
                            <option value="css">CSS</option>
                            <option value="php">PHP</option>
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                            <option value="c">C</option>
                            <option value="sql">SQL</option>
                        </select>
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>代码:</label>
                        <textarea class="lei-editor-dialog-textarea" rows="10" placeholder="请输入代码"></textarea>
                    </div>
                </div>
                <div class="lei-editor-dialog-buttons">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取表单元素
        const langSelect = dialog.querySelector('select');
        const codeTextarea = dialog.querySelector('textarea');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        
        // 聚焦到代码输入框
        codeTextarea.focus();
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            try {
                const code = codeTextarea.value.trim();
                if (!code) {
                    alert('请输入代码');
                    return;
                }
                
                const lang = langSelect.value;
                
                // 恢复编辑器选区
                if (savedRange) {
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(savedRange);
                }
                
                // 创建代码块
                const codeBlock = `<pre><code class="language-${lang}">${this.escapeHtml(code)}</code></pre>`;
                this.insertHTML(codeBlock);
                
                // 设置编辑器焦点
                this.editor.focus();
            } catch (error) {
                console.error('插入代码块时出错:', error);
            } finally {
                // 确保对话框关闭
                if (dialog.parentNode === document.body) {
                    document.body.removeChild(dialog);
                }
            }
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
            }
        });
    }

    /**
     * HTML转义
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    /**
     * 切换全屏
     */
    toggleFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen();
            this.container.classList.remove('lei-editor-fullscreen');
        } else {
            this.container.requestFullscreen().catch(err => {
                console.error(`全屏模式错误: ${err.message}`);
            });
            this.container.classList.add('lei-editor-fullscreen');
        }
    }

    /**
     * 处理粘贴事件
     */
    handlePaste(e) {
        // 阻止默认粘贴行为
        e.preventDefault();
        
        // 获取粘贴数据
        const clipboardData = e.clipboardData || window.clipboardData;
        let text = '';
        let html = '';
        
        if (clipboardData) {
            text = clipboardData.getData('text/plain');
            html = clipboardData.getData('text/html');
        }
        
        // 如果有HTML内容，则使用HTML内容
        if (html) {
            // 清理HTML内容
            html = this.cleanHtml(html);
            this.insertHTML(html);
        } else if (text) {
            // 插入纯文本
            this.insertText(text);
        }
    }

    /**
     * 清理HTML内容
     */
    cleanHtml(html) {
        // 创建临时元素
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        // 移除脚本标签
        const scripts = temp.querySelectorAll('script');
        scripts.forEach(script => script.remove());
        
        // 移除危险属性
        const allElements = temp.querySelectorAll('*');
        allElements.forEach(el => {
            // 移除事件属性
            Array.from(el.attributes).forEach(attr => {
                if (attr.name.startsWith('on')) {
                    el.removeAttribute(attr.name);
                }
            });
        });
        
        return temp.innerHTML;
    }

    /**
     * 处理拖放事件
     */
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }

    /**
     * 处理拖放事件
     */
    handleDrop(e) {
        e.preventDefault();
        
        // 获取拖放的文件
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            // 只处理第一个文件
            const file = files[0];
            
            // 根据文件类型确定上传类型
            let type;
            if (file.type.startsWith('image/')) {
                type = 'image';
            } else if (file.type.startsWith('video/')) {
                type = 'video';
            } else if (file.type.startsWith('audio/')) {
                type = 'audio';
            } else {
                alert('不支持的文件类型');
                return;
            }
            
            // 验证文件
            if (!this.validateMediaFile(file, type)) {
                return;
            }
            
            // 上传文件
            this.uploadFile(file, type);
        }
    }

    /**
     * 处理键盘事件
     */
    handleKeydown(e) {
        // 处理快捷键
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'b':
                    e.preventDefault();
                    this.executeCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    this.executeCommand('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    this.executeCommand('underline');
                    break;
                case 'z':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.executeCommand('redo');
                    } else {
                        e.preventDefault();
                        this.executeCommand('undo');
                    }
                    break;
                case 'y':
                    e.preventDefault();
                    this.executeCommand('redo');
                    break;
            }
        }
        
        // 处理Tab键
        if (e.key === 'Tab') {
            e.preventDefault();
            this.insertText('    ');
        }
    }

    /**
     * 更新工具栏状态
     */
    // 检查命令是否支持（现代替代方案）
    isCommandSupported(command) {
        // 支持的命令列表（与工具栏按钮命令匹配）
        const supportedCommands = [
            'bold', 'italic', 'underline', 'strikethrough', 'superscript', 'subscript',
            'left', 'center', 'right', 'justify',
            'ordered', 'unordered', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'foreColor', 'backColor', 'image', 'video', 'audio', 'file',
            'link', 'table', 'code', 'source', 'undo', 'redo', 'fullscreen'
        ];
        return supportedCommands.includes(command);
    }

    // 检查命令是否激活（现代替代方案）
    isCommandActive(command) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return false;
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 获取最近的块级元素
        const blockElement = this.getBlockElement(container);
        
        switch (command) {
            case 'bold':
                return this.isStyleActive(blockElement, 'fontWeight', 'bold');
            case 'italic':
                return this.isStyleActive(blockElement, 'fontStyle', 'italic');
            case 'underline':
                return this.isStyleActive(blockElement, 'textDecoration', 'underline');
            case 'strikethrough':
                return this.isStyleActive(blockElement, 'textDecoration', 'line-through');
            case 'superscript':
                return this.isStyleActive(blockElement, 'verticalAlign', 'super');
            case 'subscript':
                return this.isStyleActive(blockElement, 'verticalAlign', 'sub');
            case 'left':
                return this.isTextAlignActive('left');
            case 'center':
                return this.isTextAlignActive('center');
            case 'right':
                return this.isTextAlignActive('right');
            case 'justify':
                return this.isTextAlignActive('justify');
            default:
                return false;
        }
    }

    // 检查文本对齐是否激活
    isTextAlignActive(align) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return false;
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 检查是否在列表项中
        let targetElement = container;
        while (targetElement && targetElement !== this.editor) {
            if (targetElement.tagName === 'LI') {
                // 如果在列表项中，检查列表项的对齐状态
                const computedStyle = window.getComputedStyle(targetElement);
                const textAlign = computedStyle.textAlign;
                
                switch (align) {
                    case 'left':
                        return textAlign === 'left' || textAlign === 'start';
                    case 'center':
                        return textAlign === 'center';
                    case 'right':
                        return textAlign === 'right' || textAlign === 'end';
                    case 'justify':
                        return textAlign === 'justify';
                    default:
                        return false;
                }
            }
            targetElement = targetElement.parentElement;
        }
        
        // 如果不在列表项中，检查块级元素的对齐状态
        const blockElement = this.getBlockElement(container);
        if (!blockElement) return false;
        
        const computedStyle = window.getComputedStyle(blockElement);
        const textAlign = computedStyle.textAlign;
        
        switch (align) {
            case 'left':
                return textAlign === 'left' || textAlign === 'start';
            case 'center':
                return textAlign === 'center';
            case 'right':
                return textAlign === 'right' || textAlign === 'end';
            case 'justify':
                return textAlign === 'justify';
            default:
                return false;
        }
    }

    // 获取当前格式块
    getCurrentFormatBlock() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return '';
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 检查是否在列表项中
        let targetElement = container;
        while (targetElement && targetElement !== this.editor) {
            if (targetElement.tagName === 'LI') {
                // 如果在列表项中，检查列表项是否为标题元素
                const tagName = targetElement.tagName.toLowerCase();
                if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'blockquote'].includes(tagName)) {
                    return tagName;
                }
                return '';
            }
            targetElement = targetElement.parentElement;
        }
        
        // 如果不在列表项中，检查块级元素
        const blockElement = this.getBlockElement(container);
        if (!blockElement) return '';
        
        const tagName = blockElement.tagName.toLowerCase();
        if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'blockquote'].includes(tagName)) {
            return tagName;
        }
        
        return '';
    }

    // 获取当前选中的字体大小
    getCurrentFontSize() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return null;
        
        const range = selection.getRangeAt(0);
        const commonAncestor = range.commonAncestorContainer;
        
        // 查找包含字体大小样式的元素
        let element = commonAncestor;
        while (element && element.nodeType !== 1) {
            element = element.parentElement;
        }
        
        if (!element) return null;
        
        // 查找包含字体大小样式的元素
        const fontSizeElement = this.findFontSizeElement(element);
        if (fontSizeElement && fontSizeElement.style.fontSize) {
            // 直接返回像素值
            return fontSizeElement.style.fontSize;
        }
        
        return null;
    }

    // 查找包含字体大小样式的元素
    findFontSizeElement(element) {
        let currentElement = element;
        
        while (currentElement && currentElement !== this.editor) {
            if (currentElement.style && currentElement.style.fontSize) {
                return currentElement;
            }
            currentElement = currentElement.parentElement;
        }
        
        return null;
    }

    // 将字体大小值转换为字号数字
    convertFontSizeToNumber(fontSize) {
        // 移除单位，只保留数字
        const sizeValue = parseInt(fontSize);
        
        // 根据像素值映射到字号
        if (sizeValue <= 10) return '1'; // 极小
        if (sizeValue <= 12) return '2'; // 小
        if (sizeValue <= 14) return '3'; // 中
        if (sizeValue <= 16) return '4'; // 大
        if (sizeValue <= 18) return '5'; // 极大
        if (sizeValue <= 20) return '6'; // 特大
        if (sizeValue > 20) return '7';  // 巨大
        
        return '3'; // 默认中等大小
    }

    // 获取块级元素
    getBlockElement(element) {
        let current = element.nodeType === 3 ? element.parentElement : element;
        
        while (current && current !== this.editor) {
            const display = window.getComputedStyle(current).display;
            if (display === 'block' || display === 'flex' || display === 'grid') {
                return current;
            }
            current = current.parentElement;
        }
        
        return this.editor;
    }

    // 检查样式是否激活
    isStyleActive(element, styleProperty, expectedValue) {
        if (!element) return false;
        
        const selection = window.getSelection();
        if (!selection.rangeCount) return false;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText && !range.collapsed) {
            // 如果有选中文本，检查选中文本的样式
            const span = document.createElement('span');
            const fragment = range.cloneContents();
            span.appendChild(fragment);
            
            const computedStyle = window.getComputedStyle(span);
            const actualValue = computedStyle[styleProperty];
            
            return actualValue === expectedValue || 
                   (styleProperty === 'fontWeight' && parseInt(actualValue) >= 700) ||
                   (styleProperty === 'textDecoration' && actualValue.includes(expectedValue));
        } else {
            // 如果没有选中文本，检查块级元素的样式
            const computedStyle = window.getComputedStyle(element);
            const actualValue = computedStyle[styleProperty];
            
            return actualValue === expectedValue || 
                   (styleProperty === 'fontWeight' && parseInt(actualValue) >= 700) ||
                   (styleProperty === 'textDecoration' && actualValue.includes(expectedValue));
        }
    }

    // 现代命令执行方法
    executeModernCommand(command, value = null) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        
        switch (command) {
            case 'bold':
                this.toggleStyle('fontWeight', 'bold', 'normal');
                break;
            case 'italic':
                this.toggleStyle('fontStyle', 'italic', 'normal');
                break;
            case 'underline':
                this.toggleStyle('textDecoration', 'underline', 'none');
                break;
            case 'strikethrough':
                this.toggleStyle('textDecoration', 'line-through', 'none');
                break;
            case 'superscript':
                this.toggleStyle('verticalAlign', 'super', 'baseline');
                break;
            case 'subscript':
                this.toggleStyle('verticalAlign', 'sub', 'baseline');
                break;
            case 'removeFormat':
                this.removeFormat();
                break;
            case 'unlink':
                this.removeLinks();
                break;
            default:
                console.warn(`命令 ${command} 未实现现代替代方案`);
        }
    }

    // 切换样式
    toggleStyle(property, activeValue, inactiveValue) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            // 如果有选中文本，只对选中文本应用样式
            if (range.collapsed) {
                // 如果选区已折叠（没有选中文本），对当前块级元素应用样式
                const container = range.commonAncestorContainer;
                const element = this.getBlockElement(container);
                
                if (this.isStyleActive(element, property, activeValue)) {
                    element.style[property] = inactiveValue;
                } else {
                    element.style[property] = activeValue;
                }
            } else {
                // 对选中文本应用样式
                const span = document.createElement('span');
                span.style[property] = activeValue;
                
                // 提取选中内容
                const fragment = range.extractContents();
                span.appendChild(fragment);
                
                // 插入带样式的span
                range.insertNode(span);
                
                // 设置选区到新插入的span内部
                const newRange = document.createRange();
                newRange.selectNodeContents(span);
                selection.removeAllRanges();
                selection.addRange(newRange);
            }
        } else {
            // 如果没有选中文本，对当前块级元素应用样式
            const container = range.commonAncestorContainer;
            const element = this.getBlockElement(container);
            
            if (this.isStyleActive(element, property, activeValue)) {
                element.style[property] = inactiveValue;
            } else {
                element.style[property] = activeValue;
            }
        }
    }

    // 设置文本对齐
    setTextAlign(align) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 检查是否在列表项中
        let targetElement = container;
        while (targetElement && targetElement !== this.editor) {
            if (targetElement.tagName === 'LI') {
                // 如果在列表项中，只对当前列表项进行对齐
                targetElement.style.textAlign = align;
                return;
            }
            targetElement = targetElement.parentElement;
        }
        
        // 如果不在列表项中，对块级元素进行对齐
        const element = this.getBlockElement(container);
        if (element) {
            element.style.textAlign = align;
        }
    }

    // 格式化块级元素
    formatBlock(tagName) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 检查是否在列表项中
        let targetElement = container;
        while (targetElement && targetElement !== this.editor) {
            if (targetElement.tagName === 'LI') {
                // 如果在列表项中，只对当前列表项进行标题设置
                const newElement = document.createElement(tagName);
                
                // 复制内容和样式
                newElement.innerHTML = targetElement.innerHTML;
                newElement.style.cssText = targetElement.style.cssText;
                
                // 替换列表项
                targetElement.parentNode.replaceChild(newElement, targetElement);
                
                // 设置选区
                const newRange = document.createRange();
                newRange.selectNodeContents(newElement);
                selection.removeAllRanges();
                selection.addRange(newRange);
                return;
            }
            targetElement = targetElement.parentElement;
        }
        
        // 如果不在列表项中，对块级元素进行标题设置
        const element = this.getBlockElement(container);
        if (element && element !== this.editor) {
            // 创建新元素
            const newElement = document.createElement(tagName);
            
            // 复制内容和样式
            newElement.innerHTML = element.innerHTML;
            newElement.style.cssText = element.style.cssText;
            
            // 替换元素
            element.parentNode.replaceChild(newElement, element);
            
            // 设置选区
            const newRange = document.createRange();
            newRange.selectNodeContents(newElement);
            selection.removeAllRanges();
            selection.addRange(newRange);
        }
    }

    // 插入有序列表
    insertOrderedList() {
        this.insertList('ol');
    }

    // 插入无序列表
    insertUnorderedList() {
        this.insertList('ul');
    }

    // 插入列表
    insertList(listType) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            // 创建列表
            const list = document.createElement(listType);
            const lines = selectedText.split('\n');
            
            lines.forEach(line => {
                if (line.trim()) {
                    const li = document.createElement('li');
                    li.textContent = line;
                    list.appendChild(li);
                }
            });
            
            // 删除选区内容并插入列表
            range.deleteContents();
            range.insertNode(list);
        }
    }

    // 应用颜色
    applyColor(command, color) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            // 创建带颜色的span
            const span = document.createElement('span');
            span.style.color = color;
            span.textContent = selectedText;
            
            // 删除选区内容并插入带颜色的文本
            range.deleteContents();
            range.insertNode(span);
        } else {
            // 如果没有选中文本，设置当前元素的颜色
            const container = range.commonAncestorContainer;
            const element = this.getBlockElement(container);
            
            if (element) {
                element.style.color = color;
            }
        }
    }

    // 插入文本
    insertText(text) {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        
        // 删除选区内容
        range.deleteContents();
        
        // 处理换行符：将换行符转换为HTML换行标签
        const lines = text.split('\n');
        
        // 插入处理后的内容
        for (let i = 0; i < lines.length; i++) {
            // 插入文本内容
            if (lines[i]) {
                const textNode = document.createTextNode(lines[i]);
                range.insertNode(textNode);
            }
            
            // 如果不是最后一行，插入换行标签
            if (i < lines.length - 1) {
                const br = document.createElement('br');
                range.insertNode(br);
            }
        }
        
        // 移动光标到插入内容的末尾
        const lastNode = range.endContainer.lastChild || range.endContainer;
        range.setStartAfter(lastNode);
        range.setEndAfter(lastNode);
        selection.removeAllRanges();
        selection.addRange(range);
    }

    // 移除格式
    removeFormat() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            // 创建纯文本节点
            const textNode = document.createTextNode(selectedText);
            
            // 删除选区内容并插入纯文本
            range.deleteContents();
            range.insertNode(textNode);
        }
    }

    // 移除链接
    removeLinks() {
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const container = range.commonAncestorContainer;
        
        // 查找并移除链接
        let current = container;
        while (current && current !== this.editor) {
            if (current.tagName === 'A') {
                // 替换链接为纯文本
                const text = document.createTextNode(current.textContent);
                current.parentNode.replaceChild(text, current);
                break;
            }
            current = current.parentElement;
        }
    }

    updateToolbarState() {
        // 更新按钮状态
        const buttons = this.toolbar.querySelectorAll('.lei-editor-toolbar-button');
        buttons.forEach(button => {
            const command = button.getAttribute('data-command');
            
            // 检查命令是否可用（现代替代方案）
            button.disabled = !this.isCommandSupported(command);
            
            // 检查命令状态（现代替代方案）
            const isActive = this.isCommandActive(command);
            
            if (isActive) {
                button.classList.add('lei-editor-toolbar-button-active');
            } else {
                button.classList.remove('lei-editor-toolbar-button-active');
            }
        });
        
        // 更新标题下拉框状态
        const headingDropdown = this.toolbar.querySelector('.lei-editor-toolbar-dropdown-heading select');
        if (headingDropdown) {
            // 获取当前选中的格式块（现代替代方案）
            const formatBlock = this.getCurrentFormatBlock();
            
            // 设置下拉框的值
            if (formatBlock && ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(formatBlock)) {
                headingDropdown.value = formatBlock;
            } else {
                headingDropdown.value = '';
            }
        }
        
        // 更新字体大小下拉框状态
        const fontSizeDropdown = this.toolbar.querySelector('.lei-editor-toolbar-dropdown-fontSize select');
        if (fontSizeDropdown) {
            // 获取当前选中的字体大小
            const currentFontSize = this.getCurrentFontSize();
            
            // 设置下拉框的值
            if (currentFontSize) {
                fontSizeDropdown.value = currentFontSize;
            } else {
                fontSizeDropdown.value = '';
            }
        }
    }

    /**
     * 更新状态栏
     */
    updateStatus() {
        // 获取字符数
        const text = this.getTextContent();
        const charCount = text.length;
        
        // 获取单词数（仅对英文有效）
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        const wordCount = text.trim() === '' ? 0 : words.length;
        
        // 更新状态栏
        this.statusbar.innerHTML = `字符数: ${charCount} | 单词数: ${wordCount}`;
    }

    /**
     * 获取纯文本内容
     */
    getTextContent() {
        return this.editor.innerText || this.editor.textContent || '';
    }

    /**
     * 获取HTML内容
     */
    getContent() {
        return this.editor.innerHTML;
    }

    /**
     * 设置内容
     */
    setContent(content) {
        this.editor.innerHTML = content;
        this.updateStatus();
    }

    /**
     * 追加内容
     */
    appendContent(content) {
        this.editor.innerHTML += content;
        this.updateStatus();
    }

    /**
     * 清空内容
     */
    clearContent() {
        this.editor.innerHTML = '';
        this.updateStatus();
    }

    /**
     * 设置主题
     */
    setTheme(theme) {
        // 移除所有主题类
        this.container.classList.remove('lei-editor-theme-default', 'lei-editor-theme-dark');
        
        // 添加新主题类
        this.container.classList.add(`lei-editor-theme-${theme}`);
        
        // 更新配置
        this.options.theme = theme;
    }

    /**
     * 设置高度
     */
    setHeight(height) {
        if (typeof height === 'number') {
            height = `${height}px`;
        }
        
        this.editor.style.height = height;
        this.options.height = height;
    }

    /**
     * 启用/禁用编辑器
     */
    setReadonly(readonly) {
        this.editor.contentEditable = !readonly;
        this.options.readonly = readonly;
        
        // 禁用工具栏按钮
        const buttons = this.toolbar.querySelectorAll('.lei-editor-toolbar-button');
        buttons.forEach(button => {
            button.disabled = readonly;
        });
    }

    /**
     * 启用/禁用模块
     */
    enableModule(module, enabled) {
        if (this.options.modules.hasOwnProperty(module)) {
            this.options.modules[module] = enabled;
            
            // 重新初始化工具栏
            this.toolbar.innerHTML = '';
            this.initToolbar();
        }
    }

    /**
     * 处理图片点击事件
     */
    handleImageClick(e) {
        // 检查点击的是否是图片元素
        if (e.target.tagName === 'IMG') {
            // 阻止默认行为和事件冒泡
            e.preventDefault();
            e.stopPropagation();
            
            // 显示图片编辑对话框
            this.showImageEditDialog(e.target);
        }
    }

    /**
     * 显示图片编辑对话框
     */
    showImageEditDialog(img) {
        // 保存当前编辑的图片引用
        this.currentEditingImage = img;
        
        // 获取当前图片的样式属性
        const currentWidth = img.style.width || 'auto';
        const currentHeight = img.style.height || 'auto';
        const currentAlign = img.style.display === 'block' && img.style.marginLeft === 'auto' && img.style.marginRight === 'auto' ? 'center' : 
                           img.style.display === 'block' && img.style.marginLeft === '0' && img.style.marginRight === 'auto' ? 'left' :
                           img.style.display === 'block' && img.style.marginLeft === 'auto' && img.style.marginRight === '0' ? 'right' : 'none';
        const currentBorder = img.style.border || 'none';
        
        // 创建对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog lei-editor-image-edit-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <h3>编辑图片</h3>
                <div class="lei-editor-dialog-form">
                    <div class="lei-editor-dialog-form-item">
                        <label>当前图片:</label>
                        <div class="image-preview-container">
                            <img src="${img.src}" alt="预览" class="image-preview" style="max-width: 100%; max-height: 200px;">
                        </div>
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>替换图片:</label>
                        <div class="file-input-wrapper">
                            <input type="file" id="replace-image-input" accept="image/*">
                            <label for="replace-image-input" class="file-input-label">选择新图片</label>
                        </div>
                    </div>
                    <div class="lei-editor-dialog-form-row">
                        <div class="lei-editor-dialog-form-item half">
                            <label>宽度:</label>
                            <input type="text" class="lei-editor-dialog-input" id="image-width" value="${currentWidth}" placeholder="auto或具体值(如100px, 50%)">
                        </div>
                        <div class="lei-editor-dialog-form-item half">
                            <label>高度:</label>
                            <input type="text" class="lei-editor-dialog-input" id="image-height" value="${currentHeight}" placeholder="auto或具体值(如100px, 50%)">
                        </div>
                    </div>
                    <div class="lei-editor-dialog-form-row">
                        <div class="lei-editor-dialog-form-item half">
                            <label>对齐方式:</label>
                            <select class="lei-editor-dialog-select" id="image-align">
                                <option value="none" ${currentAlign === 'none' ? 'selected' : ''}>默认</option>
                                <option value="left" ${currentAlign === 'left' ? 'selected' : ''}>左对齐</option>
                                <option value="center" ${currentAlign === 'center' ? 'selected' : ''}>居中</option>
                                <option value="right" ${currentAlign === 'right' ? 'selected' : ''}>右对齐</option>
                            </select>
                        </div>
                        <div class="lei-editor-dialog-form-item half">
                            <label>边框:</label>
                            <input type="text" class="lei-editor-dialog-input" id="image-border" value="${currentBorder}" placeholder="例如: 1px solid #ccc">
                        </div>
                    </div>
                    <div class="lei-editor-dialog-form-item">
                        <label>替代文本:</label>
                        <input type="text" class="lei-editor-dialog-input" id="image-alt" value="${img.alt || ''}" placeholder="图片替代文本">
                    </div>
                </div>
                <div class="lei-editor-dialog-buttons">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-delete">删除图片</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取表单元素
        const replaceInput = dialog.querySelector('#replace-image-input');
        const widthInput = dialog.querySelector('#image-width');
        const heightInput = dialog.querySelector('#image-height');
        const alignSelect = dialog.querySelector('#image-align');
        const borderInput = dialog.querySelector('#image-border');
        const altInput = dialog.querySelector('#image-alt');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const deleteBtn = dialog.querySelector('.lei-editor-dialog-button-delete');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        const imagePreview = dialog.querySelector('.image-preview');
        
        // 阻止预览图片的点击事件冒泡，防止触发编辑器的图片点击事件
        imagePreview.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
        });
        
        // 替换图片输入变化事件
        replaceInput.addEventListener('change', () => {
            if (replaceInput.files && replaceInput.files[0]) {
                const file = replaceInput.files[0];
                
                // 验证文件
                if (!this.validateMediaFile(file, 'image')) {
                    return;
                }
                
                // 上传文件
                this.uploadFile(file, 'image', (url) => {
                    // 上传成功后替换图片URL
                    img.src = url;
                    // 同时更新预览图片
                    imagePreview.src = url;
                });
            }
        });
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', (e) => {
            // 阻止事件冒泡和默认行为
            e.preventDefault();
            e.stopPropagation();
            
            // 应用样式更改
            img.style.width = widthInput.value || 'auto';
            img.style.height = heightInput.value || 'auto';
            img.alt = altInput.value;
            
            // 应用对齐方式
            switch (alignSelect.value) {
                case 'left':
                    img.style.display = 'block';
                    img.style.marginLeft = '0';
                    img.style.marginRight = 'auto';
                    break;
                case 'center':
                    img.style.display = 'block';
                    img.style.marginLeft = 'auto';
                    img.style.marginRight = 'auto';
                    break;
                case 'right':
                    img.style.display = 'block';
                    img.style.marginLeft = 'auto';
                    img.style.marginRight = '0';
                    break;
                default:
                    img.style.display = '';
                    img.style.marginLeft = '';
                    img.style.marginRight = '';
            }
            
            // 应用边框
            if (borderInput.value && borderInput.value !== 'none') {
                img.style.border = borderInput.value;
            } else {
                img.style.border = '';
            }
            
            // 触发内容变化事件
            this.editor.dispatchEvent(new Event('input'));
            
            // 关闭对话框
            document.body.removeChild(dialog);
            this.currentEditingImage = null;
        });
        
        // 删除按钮事件
        deleteBtn.addEventListener('click', (e) => {
            // 阻止事件冒泡和默认行为
            e.preventDefault();
            e.stopPropagation();
            
            if (confirm('确定要删除这张图片吗？')) {
                // 删除图片
                img.remove();
                
                // 触发内容变化事件
                this.editor.dispatchEvent(new Event('input'));
                
                // 关闭对话框
                document.body.removeChild(dialog);
                this.currentEditingImage = null;
            }
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', (e) => {
            // 阻止事件冒泡和默认行为
            e.preventDefault();
            e.stopPropagation();
            
            // 关闭对话框
            document.body.removeChild(dialog);
            this.currentEditingImage = null;
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                // 阻止事件冒泡和默认行为
                e.preventDefault();
                e.stopPropagation();
                
                document.body.removeChild(dialog);
                this.currentEditingImage = null;
            }
        });
    }

    /**
     * 插入HTML内容
     */
    insertHTML(html) {
        // 获取当前选区
        const selection = window.getSelection();
        if (!selection.rangeCount) {
            // 如果没有选区，直接在末尾插入
            this.editor.innerHTML += html;
            return;
        }
        
        // 获取当前选区范围
        const range = selection.getRangeAt(0);
        
        // 创建文档片段
        const fragment = document.createDocumentFragment();
        const div = document.createElement('div');
        div.innerHTML = html;
        
        // 将div的子节点移动到文档片段
        while (div.firstChild) {
            fragment.appendChild(div.firstChild);
        }
        
        // 删除选区内容
        range.deleteContents();
        
        // 插入文档片段
        range.insertNode(fragment);
        
        // 移动光标到插入内容之后
        const newRange = document.createRange();
        if (fragment.lastChild) {
            newRange.setStartAfter(fragment.lastChild);
        } else {
            // 如果没有子节点，将光标设置到range的末尾
            newRange.setStart(range.endContainer, range.endOffset);
        }
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
        
        // 触发input事件
        this.editor.dispatchEvent(new Event('input'));
    }

    /**
     * 保存当前选区
     */
    saveSelection() {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            return selection.getRangeAt(0).cloneRange();
        }
        return null;
    }

    /**
     * 格式化HTML代码
     * @param {string} html - 要格式化的HTML代码
     * @returns {string} 格式化后的HTML代码
     */
    formatHTML(html) {
        // 移除多余的空白字符
        html = html.trim();
        
        // 如果HTML为空，直接返回
        if (!html) return html;
        
        let formatted = '';
        let indentLevel = 0;
        let inTag = false;
        let inComment = false;
        let quoteChar = '';
        let i = 0;
        
        while (i < html.length) {
            const char = html[i];
            const nextChar = html[i + 1] || '';
            
            // 处理注释开始
            if (!inComment && !inTag && char === '<' && nextChar === '!' && html.substr(i, 4) === '<!--') {
                inComment = true;
                formatted += char;
                i++;
                continue;
            }
            
            // 处理注释结束
            if (inComment && char === '-' && nextChar === '-' && html[i + 2] === '>') {
                inComment = false;
                formatted += '-->';
                i += 3;
                continue;
            }
            
            // 在注释中直接添加字符
            if (inComment) {
                formatted += char;
                i++;
                continue;
            }
            
            // 处理标签开始
            if (!inTag && char === '<') {
                // 处理结束标签
                if (nextChar === '/') {
                    indentLevel = Math.max(0, indentLevel - 1); // 确保indentLevel不会小于0
                    // 添加换行和缩进（除非是第一个标签）
                    if (formatted !== '') {
                        formatted = formatted.trimEnd() + '\n' + '  '.repeat(indentLevel);
                    }
                } 
                // 处理自闭合标签或开始标签
                else if (char === '<' && html.substr(i).match(/^<[a-zA-Z!]/)) {
                    // 添加换行和缩进（除非是第一个标签）
                    if (formatted !== '') {
                        formatted = formatted.trimEnd() + '\n' + '  '.repeat(indentLevel);
                    }
                }
                
                inTag = true;
                formatted += char;
                i++;
                continue;
            }
            
            // 处理标签结束
            if (inTag && char === '>') {
                inTag = false;
                formatted += char;
                
                // 处理开始标签完成后增加缩进级别
                if (html[i - 1] !== '/' && html[i - 1] !== '-') {  // 不是自闭合标签或注释
                    const tagMatch = html.substring(i - 20, i + 1).match(/<\/?([a-zA-Z][a-zA-Z0-9]*)/);
                    if (tagMatch && tagMatch[1] && !['br', 'hr', 'img', 'input', 'meta', 'link'].includes(tagMatch[1].toLowerCase())) {
                        // 检查这不是一个结束标签
                        const tagContent = html.substring(i - 20, i + 1);
                        if (!tagContent.includes('</' + tagMatch[1])) {
                            indentLevel++;
                        }
                    }
                }
                
                // 如果是结束标签，添加换行
                if (html[i - 1] !== '/' && html[i - 1] !== '-') {
                    const tagMatch = html.substring(i - 20, i + 1).match(/<\/([a-zA-Z][a-zA-Z0-9]*)/);
                    if (tagMatch) {
                        formatted += '\n' + '  '.repeat(Math.max(0, indentLevel));
                    }
                }
                
                i++;
                continue;
            }
            
            // 处理引号
            if (inTag && (char === '"' || char === "'")) {
                if (!quoteChar) {
                    quoteChar = char;
                } else if (quoteChar === char) {
                    quoteChar = '';
                }
                formatted += char;
                i++;
                continue;
            }
            
            // 在引号内保持原样
            if (inTag && quoteChar) {
                formatted += char;
                i++;
                continue;
            }
            
            // 处理文本节点中的多余空白
            if (!inTag) {
                // 将多个连续空白字符替换为单个空格
                if (/\s/.test(char)) {
                    // 只有当formatted末尾不是空格时才添加空格
                    if (formatted.length > 0 && formatted[formatted.length - 1] !== ' ') {
                        formatted += ' ';
                    }
                    // 跳过所有连续的空白字符
                    while (i < html.length && /\s/.test(html[i])) {
                        i++;
                    }
                    continue;
                }
            }
            
            formatted += char;
            i++;
        }
        
        // 最终清理
        formatted = formatted.replace(/\n\s*\n/g, '\n'); // 移除多余的空行
        formatted = formatted.trim();
        
        return formatted;
    }

    /**
     * 显示源码编辑器
     */
    showSourceEditor() {
        // 保存当前选区
        const savedRange = this.saveSelection();
        
        // 获取当前编辑器内容
        const content = this.getContent();
        
        // 格式化HTML内容
        const formattedContent = this.formatHTML(content);
        
        // 创建源码编辑对话框
        const dialog = document.createElement('div');
        dialog.className = 'lei-editor-dialog lei-editor-source-dialog';
        dialog.innerHTML = `
            <div class="lei-editor-dialog-content">
                <div class="lei-editor-dialog-header">
                    <h3>源码编辑</h3>
                    <button type="button" class="lei-editor-dialog-close">&times;</button>
                </div>
                <div class="lei-editor-dialog-body">
                    <div class="source-editor-container">
                        <textarea class="source-editor-textarea" placeholder="在此处编辑HTML源码...">${formattedContent}</textarea>
                    </div>
                </div>
                <div class="lei-editor-dialog-footer">
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-format">格式化</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-cancel">取消</button>
                    <button type="button" class="lei-editor-dialog-button lei-editor-dialog-button-confirm">确定</button>
                </div>
            </div>
        `;
        
        // 添加到页面
        document.body.appendChild(dialog);
        
        // 获取对话框元素
        const textarea = dialog.querySelector('.source-editor-textarea');
        const closeBtn = dialog.querySelector('.lei-editor-dialog-close');
        const cancelBtn = dialog.querySelector('.lei-editor-dialog-button-cancel');
        const confirmBtn = dialog.querySelector('.lei-editor-dialog-button-confirm');
        const formatBtn = dialog.querySelector('.lei-editor-dialog-button-format');
        
        // 设置当前编辑器内容到文本区域
        textarea.value = this.getContent();
        
        // 聚焦到文本区域并选中所有内容
        textarea.focus();
        textarea.select();
        
        // 关闭按钮事件
        closeBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 取消按钮事件
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(dialog);
        });
        
        // 格式化按钮事件
        formatBtn.addEventListener('click', () => {
            try {
                const currentContent = textarea.value;
                const formattedContent = this.formatHTML(currentContent);
                textarea.value = formattedContent;
                textarea.focus();
            } catch (error) {
                console.error('格式化时出错:', error);
                alert('格式化失败，请检查HTML语法是否正确');
            }
        });
        
        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            try {
                const sourceCode = textarea.value.trim();
                
                // 恢复编辑器选区
                if (savedRange) {
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(savedRange);
                }
                
                // 设置新的内容
                this.setContent(sourceCode);
                
                // 设置编辑器焦点
                this.editor.focus();
                
                // 关闭对话框
                document.body.removeChild(dialog);
            } catch (error) {
                console.error('源码编辑时出错:', error);
                alert('源码编辑失败，请检查HTML语法是否正确');
            }
        });
        
        // 点击对话框外部关闭
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                document.body.removeChild(dialog);
            }
        });
        
        // 监听ESC键关闭对话框
        const handleKeydown = (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(dialog);
                document.removeEventListener('keydown', handleKeydown);
            }
        };
        document.addEventListener('keydown', handleKeydown);
        
        // 对话框关闭时移除事件监听
        dialog.addEventListener('close', () => {
            document.removeEventListener('keydown', handleKeydown);
        });
    }

    /**
     * 设置字体大小
     */
    setFontSize(size) {
        if (!size) {
            // 如果未提供大小，则清除字体大小格式
            document.execCommand('fontSize', false, '14px'); // 默认使用14px
            return;
        }
        
        // 直接使用像素值
        const fontSize = size;
        
        try {
            // 使用浏览器的字体大小命令
            document.execCommand('fontSize', false, fontSize);
        } catch (error) {
            console.warn('设置字体大小失败:', error);
            // 如果浏览器不支持，使用自定义实现
            this.customSetFontSize(fontSize);
        }
    }

    /**
     * 自定义设置字体大小实现
     */
    customSetFontSize(size) {
        // 获取当前选区
        const selection = window.getSelection();
        if (!selection.rangeCount) return;
        
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        
        if (selectedText) {
            // 如果有选中文本，创建span元素设置字体大小
            const span = document.createElement('span');
            span.style.fontSize = size; // 直接使用像素值
            span.innerHTML = selectedText;
            
            // 删除原有文本并插入新元素
            range.deleteContents();
            range.insertNode(span);
        } else {
            // 如果没有选中文本，在当前光标位置插入span
            const span = document.createElement('span');
            span.style.fontSize = size; // 直接使用像素值
            span.innerHTML = '&nbsp;';
            
            range.insertNode(span);
            
            // 将光标移动到新插入的元素后面
            const newRange = document.createRange();
            newRange.setStartAfter(span);
            newRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(newRange);
        }
    }

    /**
     * 获取字体大小的实际值
     */
    getFontSizeValue(size) {
        const sizeMap = {
            '1': '10px', // 极小
            '2': '12px', // 小
            '3': '14px', // 中
            '4': '16px', // 大
            '5': '18px', // 极大
            '6': '20px', // 特大
            '7': '24px'  // 巨大
        };
        
        return sizeMap[size] || '14px'; // 默认使用中等大小
    }

    /**
     * 销毁编辑器
     */
    destroy() {
        // 移除事件监听
        this.editor.removeEventListener('paste', this.handlePaste);
        this.editor.removeEventListener('dragover', this.handleDragOver);
        this.editor.removeEventListener('drop', this.handleDrop);
        this.editor.removeEventListener('keydown', this.handleKeydown);
        this.editor.removeEventListener('click', this.handleImageClick);
        
        // 清空容器
        this.container.innerHTML = '';
        
        // 移除类
        this.container.classList.remove('lei-editor');
    }

    /**
     * 撤销操作
     */
    undo() {
        try {
            // 使用浏览器的撤销功能
            document.execCommand('undo');
            
            // 更新工具栏状态
            this.updateToolbarState();
            
            // 触发内容变化事件
            this.editor.dispatchEvent(new Event('input'));
        } catch (error) {
            console.warn('撤销操作失败:', error);
            // 如果浏览器不支持execCommand，尝试使用自定义实现
            this.customUndo();
        }
    }

    /**
     * 重做操作
     */
    redo() {
        try {
            // 使用浏览器的重做功能
            document.execCommand('redo');
            
            // 更新工具栏状态
            this.updateToolbarState();
            
            // 触发内容变化事件
            this.editor.dispatchEvent(new Event('input'));
        } catch (error) {
            console.warn('重做操作失败:', error);
            // 如果浏览器不支持execCommand，尝试使用自定义实现
            this.customRedo();
        }
    }

    /**
     * 自定义撤销实现
     */
    customUndo() {
        // 简单的自定义撤销实现
        // 这里可以扩展为更复杂的撤销栈管理
        console.log('执行自定义撤销操作');
        
        // 更新工具栏状态
        this.updateToolbarState();
        
        // 触发内容变化事件
        this.editor.dispatchEvent(new Event('input'));
    }

    /**
     * 自定义重做实现
     */
    customRedo() {
        // 简单的自定义重做实现
        // 这里可以扩展为更复杂的重做栈管理
        console.log('执行自定义重做操作');
        
        // 更新工具栏状态
        this.updateToolbarState();
        
        // 触发内容变化事件
        this.editor.dispatchEvent(new Event('input'));
    }
}

// 导出编辑器类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LeiEditor;
} else if (typeof define === 'function' && define.amd) {
    define([], function() {
        return LeiEditor;
    });
} else {
    window.LeiEditor = LeiEditor;
}