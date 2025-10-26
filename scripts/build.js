const fs = require('fs-extra');
const path = require('path');
const UglifyJS = require('uglify-js');

// 创建dist目录
const distDir = path.join(__dirname, '../dist');
fs.ensureDirSync(distDir);

// 复制CSS文件
console.log('复制CSS文件...');
fs.copySync(
    path.join(__dirname, '../src/styles/lei-editor.css'),
    path.join(distDir, 'lei-editor.css')
);

// 压缩JS文件
console.log('压缩JS文件...');
const jsCode = fs.readFileSync(path.join(__dirname, '../src/lei-editor.js'), 'utf8');
const result = UglifyJS.minify(jsCode);

if (result.error) {
    console.error('压缩JS文件出错:', result.error);
    process.exit(1);
}

// 保存压缩后的JS文件
fs.writeFileSync(path.join(distDir, 'lei-editor.min.js'), result.code);

// 保存未压缩的JS文件
fs.copySync(
    path.join(__dirname, '../src/lei-editor.js'),
    path.join(distDir, 'lei-editor.js')
);

// 创建版本信息文件
const packageJson = require('../package.json');
fs.writeJsonSync(
    path.join(distDir, 'package.json'),
    {
        name: packageJson.name,
        version: packageJson.version,
        description: packageJson.description,
        main: packageJson.main,
        author: packageJson.author,
        license: packageJson.license
    },
    { spaces: 2 }
);

console.log('构建完成！');
console.log(`输出目录: ${distDir}`);
console.log('文件列表:');
console.log('- lei-editor.js (未压缩)');
console.log('- lei-editor.min.js (压缩)');
console.log('- lei-editor.css');
console.log('- package.json');