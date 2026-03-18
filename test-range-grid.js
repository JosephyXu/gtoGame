// 测试范围网格显示问题
console.log('=== 范围网格诊断工具 ===');

// 检查CSS加载
const rangeGridCSS = document.getElementById('rangeGrid');
console.log('1. 范围网格元素:', rangeGridCSS);

if (rangeGridCSS) {
    console.log('2. 范围网格样式:', window.getComputedStyle(rangeGridCSS).display);
    console.log('3. 网格布局:', window.getComputedStyle(rangeGridCSS).gridTemplateColumns);
    console.log('4. 子元素数量:', rangeGridCSS.children.length);
}

// 检查是否生成了范围网格单元格
const rangeCells = document.querySelectorAll('.range-cell');
console.log('5. 范围单元格数量:', rangeCells.length);

if (rangeCells.length > 0) {
    console.log('6. 第一个单元格内容:', rangeCells[0].textContent);
    console.log('7. 第一个单元格样式:', window.getComputedStyle(rangeCells[0]));
    console.log('8. 第一个单元格类名:', rangeCells[0].className);
}

// 检查JavaScript是否执行
console.log('9. GTOGame实例:', window.gtoGame);

// 手动触发范围网格生成
function testGenerateRangeGrid() {
    console.log('=== 测试手动生成范围网格 ===');
    
    const gtoGame = window.gtoGame;
    if (gtoGame && typeof gtoGame.generateRangeGrid === 'function') {
        console.log('调用 generateRangeGrid()...');
        gtoGame.generateRangeGrid();
        
        // 重新检查
        const newCells = document.querySelectorAll('.range-cell');
        console.log('新生成的单元格数量:', newCells.length);
        
        if (newCells.length > 0) {
            console.log('前5个单元格:');
            for (let i = 0; i < Math.min(5, newCells.length); i++) {
                console.log(`  ${i}: "${newCells[i].textContent}"`);
            }
        }
    } else {
        console.log('错误: 无法访问 gtoGame.generateRangeGrid');
    }
}

// 测试位置更新
function testPositionUpdate() {
    console.log('=== 测试位置更新 ===');
    
    const positionSelect = document.getElementById('yourPosition');
    if (positionSelect) {
        console.log('当前位置:', positionSelect.value);
        
        // 改变位置
        const oldValue = positionSelect.value;
        positionSelect.value = 'UTG';
        console.log('改变位置为: UTG');
        
        // 触发change事件
        positionSelect.dispatchEvent(new Event('change'));
        
        // 恢复原值
        positionSelect.value = oldValue;
        positionSelect.dispatchEvent(new Event('change'));
        
        console.log('位置更新测试完成');
    }
}

// 检查CSS样式表
function checkCSS() {
    console.log('=== 检查CSS样式 ===');
    
    // 检查范围网格CSS
    const styleSheets = document.styleSheets;
    for (let i = 0; i < styleSheets.length; i++) {
        try {
            const sheet = styleSheets[i];
            const rules = sheet.cssRules || sheet.rules;
            for (let j = 0; j < rules.length; j++) {
                if (rules[j].selectorText && rules[j].selectorText.includes('rangeGrid')) {
                    console.log('找到范围网格CSS规则:', rules[j].selectorText, rules[j].cssText);
                }
            }
        } catch (e) {
            // 忽略跨域样式表错误
        }
    }
}

// 运行诊断
function runDiagnostics() {
    console.log('开始诊断范围网格显示问题...\n');
    
    checkCSS();
    console.log('\n---\n');
    
    if (window.gtoGame) {
        testGenerateRangeGrid();
        console.log('\n---\n');
        testPositionUpdate();
    } else {
        console.log('警告: gtoGame 实例未找到，页面可能未完全加载');
        console.log('请在页面加载完成后运行此诊断工具');
    }
    
    console.log('\n=== 诊断完成 ===');
}

// 添加到页面以便在控制台调用
window.diagnoseRangeGrid = runDiagnostics;

// 提供自动修复函数
window.fixRangeGrid = function() {
    console.log('尝试修复范围网格...');
    
    // 重新生成网格
    if (window.gtoGame && typeof window.gtoGame.generateRangeGrid === 'function') {
        window.gtoGame.generateRangeGrid();
        
        // 强制重新应用样式
        const rangeGrid = document.getElementById('rangeGrid');
        if (rangeGrid) {
            rangeGrid.style.display = 'grid';
            rangeGrid.style.gridTemplateColumns = 'repeat(13, 1fr)';
            rangeGrid.style.gap = '2px';
        }
        
        console.log('修复尝试完成，请检查页面');
    } else {
        console.log('无法修复：gtoGame 实例或 generateRangeGrid 方法不存在');
    }
};

console.log('诊断工具已加载。在控制台输入：');
console.log('  diagnoseRangeGrid() - 运行完整诊断');
console.log('  fixRangeGrid() - 尝试自动修复');