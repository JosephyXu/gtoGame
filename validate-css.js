// CSS验证工具
function validateCSS() {
    console.log('=== CSS验证工具 ===');
    
    // 获取CSS内容
    fetch('gto-styles.css')
        .then(response => response.text())
        .then(cssText => {
            // 统计大括号
            const openBraces = (cssText.match(/{/g) || []).length;
            const closeBraces = (cssText.match(/}/g) || []).length;
            
            console.log(`大括号统计: { = ${openBraces}, } = ${closeBraces}`);
            console.log(`大括号匹配: ${openBraces === closeBraces ? '✓ 匹配' : '✗ 不匹配'}`);
            
            if (openBraces !== closeBraces) {
                console.log(`错误: 大括号数量不匹配，差 ${Math.abs(openBraces - closeBraces)} 个`);
            }
            
            // 检查范围网格定义
            if (cssText.includes('#rangeGrid')) {
                const rangeGridStart = cssText.indexOf('#rangeGrid');
                const rangeGridEnd = cssText.indexOf('}', rangeGridStart);
                const rangeGridRule = cssText.substring(rangeGridStart, rangeGridEnd + 1);
                
                console.log('\n范围网格CSS规则:');
                console.log(rangeGridRule);
                
                // 检查关键属性
                const hasDisplayGrid = rangeGridRule.includes('display: grid');
                const hasGridTemplate = rangeGridRule.includes('grid-template-columns');
                const hasRepeat = rangeGridRule.includes('repeat(13, 1fr)');
                
                console.log(`\n检查关键属性:`);
                console.log(`  display: grid ${hasDisplayGrid ? '✓' : '✗'}`);
                console.log(`  grid-template-columns ${hasGridTemplate ? '✓' : '✗'}`);
                console.log(`  repeat(13, 1fr) ${hasRepeat ? '✓' : '✗'}`);
            } else {
                console.log('\n错误: 找不到 #rangeGrid 选择器');
            }
            
            // 检查范围单元格样式
            if (cssText.includes('.range-cell')) {
                console.log('\n找到 .range-cell 样式定义');
            } else {
                console.log('\n警告: 找不到 .range-cell 样式定义');
            }
        })
        .catch(error => {
            console.error('无法读取CSS文件:', error);
        });
}

// 检查页面上的样式
function checkAppliedStyles() {
    console.log('\n=== 检查应用样式 ===');
    
    const rangeGrid = document.getElementById('rangeGrid');
    if (!rangeGrid) {
        console.log('错误: 找不到 #rangeGrid 元素');
        return;
    }
    
    const computedStyle = window.getComputedStyle(rangeGrid);
    
    console.log('范围网格计算样式:');
    console.log(`  display: ${computedStyle.display}`);
    console.log(`  grid-template-columns: ${computedStyle.gridTemplateColumns}`);
    console.log(`  gap: ${computedStyle.gap}`);
    console.log(`  children count: ${rangeGrid.children.length}`);
    
    // 检查子元素样式
    if (rangeGrid.children.length > 0) {
        const firstChild = rangeGrid.children[0];
        const childStyle = window.getComputedStyle(firstChild);
        
        console.log('\n第一个子元素:');
        console.log(`  tag: ${firstChild.tagName}`);
        console.log(`  className: ${firstChild.className}`);
        console.log(`  textContent: "${firstChild.textContent}"`);
        console.log(`  display: ${childStyle.display}`);
        console.log(`  aspect-ratio: ${childStyle.aspectRatio}`);
    }
}

// 检查HTML结构
function checkHTMLStructure() {
    console.log('\n=== 检查HTML结构 ===');
    
    const rangeGrid = document.getElementById('rangeGrid');
    if (!rangeGrid) {
        console.log('错误: 找不到 #rangeGrid 元素');
        return;
    }
    
    console.log('父元素:', rangeGrid.parentElement?.className);
    console.log('前一个兄弟元素:', rangeGrid.previousElementSibling?.tagName);
    console.log('后一个兄弟元素:', rangeGrid.nextElementSibling?.tagName);
    
    // 检查父元素是否有限制宽高
    const parentStyle = window.getComputedStyle(rangeGrid.parentElement);
    console.log(`父元素宽度: ${parentStyle.width}`);
    console.log(`父元素高度: ${parentStyle.height}`);
}

// 完整诊断
function runFullDiagnosis() {
    console.log('开始CSS和布局诊断...\n');
    validateCSS();
    
    // 等待CSS验证完成
    setTimeout(() => {
        checkAppliedStyles();
        checkHTMLStructure();
        
        console.log('\n=== 诊断建议 ===');
        
        const rangeGrid = document.getElementById('rangeGrid');
        if (rangeGrid) {
            const computedStyle = window.getComputedStyle(rangeGrid);
            
            if (computedStyle.display !== 'grid') {
                console.log('建议: 范围网格的 display 属性不是 grid');
                console.log('修复方法: 确保CSS中 #rangeGrid 有 display: grid;');
            }
            
            if (computedStyle.gridTemplateColumns === 'none') {
                console.log('建议: 范围网格缺少 grid-template-columns 定义');
                console.log('修复方法: 确保CSS中 #rangeGrid 有 grid-template-columns: repeat(13, 1fr);');
            }
            
            if (rangeGrid.children.length === 0) {
                console.log('建议: 范围网格没有子元素');
                console.log('修复方法: 检查JavaScript是否调用了 generateRangeGrid()');
            }
        }
    }, 500);
}

// 添加全局函数
window.validateCSS = validateCSS;
window.checkAppliedStyles = checkAppliedStyles;
window.checkHTMLStructure = checkHTMLStructure;
window.runFullDiagnosis = runFullDiagnosis;

console.log('CSS验证工具已加载。在控制台输入:');
console.log('  runFullDiagnosis() - 运行完整诊断');
console.log('  validateCSS() - 仅验证CSS语法');
console.log('  checkAppliedStyles() - 检查应用样式');
console.log('  checkHTMLStructure() - 检查HTML结构');