// 德州扑克GTO翻牌前模拟器主程序

class GTOGame {
    constructor() {
        this.previousActions = [];
        this.selectedHand = null;
        this.initUI();
        this.generateHandGrid();
        this.generateRangeGrid();
    }

    initUI() {
        // 事件监听
        document.getElementById('analyzeBtn').addEventListener('click', () => this.analyze());
        document.getElementById('addActionBtn').addEventListener('click', () => this.addAction());
        document.getElementById('clearActionsBtn').addEventListener('click', () => this.clearActions());
        
        // 手牌显示切换
        document.getElementById('showSuited').addEventListener('change', () => this.updateHandGrid());
        document.getElementById('showOffsuit').addEventListener('change', () => this.updateHandGrid());
        document.getElementById('showPairs').addEventListener('change', () => this.updateHandGrid());
        
        // 卡牌选择器变更时更新手牌网格
        const cardSelectors = ['card1Value', 'card1Suit', 'card2Value', 'card2Suit'];
        cardSelectors.forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.updateHandGridSelection());
        });
        
        // 位置变更时更新范围网格
        document.getElementById('yourPosition').addEventListener('change', () => this.updateRangeGrid());
        document.getElementById('tableSize').addEventListener('change', () => this.updateRangeGrid());
    }

    generateHandGrid() {
        const values = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const grid = document.getElementById('handGrid');
        grid.innerHTML = '';
        
        // 生成对子
        for (let i = 0; i < values.length; i++) {
            const cell = this.createHandCell(values[i] + values[i], 'pair');
            cell.dataset.row = i;
            cell.dataset.col = i;
            cell.dataset.type = 'pair';
            cell.dataset.hand = values[i] + values[i];
            cell.addEventListener('click', () => this.selectHandFromGrid(cell));
            grid.appendChild(cell);
        }
        
        // 生成同花
        for (let i = 0; i < values.length; i++) {
            for (let j = i + 1; j < values.length; j++) {
                const cell = this.createHandCell(values[i] + values[j] + 's', 'suited');
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.dataset.type = 'suited';
                cell.dataset.hand = values[i] + values[j] + 's';
                cell.addEventListener('click', () => this.selectHandFromGrid(cell));
                grid.appendChild(cell);
            }
        }
        
        // 生成不同花色
        for (let i = 0; i < values.length; i++) {
            for (let j = i + 1; j < values.length; j++) {
                const cell = this.createHandCell(values[i] + values[j] + 'o', 'offsuit');
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.dataset.type = 'offsuit';
                cell.dataset.hand = values[i] + values[j] + 'o';
                cell.addEventListener('click', () => this.selectHandFromGrid(cell));
                grid.appendChild(cell);
            }
        }
        
        this.updateHandGrid();
    }

    createHandCell(hand, type) {
        const cell = document.createElement('div');
        cell.className = 'hand-cell';
        cell.textContent = hand;
        cell.dataset.type = type;
        return cell;
    }

    updateHandGrid() {
        const showSuited = document.getElementById('showSuited').checked;
        const showOffsuit = document.getElementById('showOffsuit').checked;
        const showPairs = document.getElementById('showPairs').checked;
        
        const cells = document.querySelectorAll('.hand-cell');
        cells.forEach(cell => {
            const type = cell.dataset.type;
            let visible = false;
            
            if (type === 'pair' && showPairs) visible = true;
            if (type === 'suited' && showSuited) visible = true;
            if (type === 'offsuit' && showOffsuit) visible = true;
            
            cell.style.display = visible ? 'flex' : 'none';
        });
    }

    selectHandFromGrid(cell) {
        const hand = cell.dataset.hand;
        
        // 移除之前的选中状态
        document.querySelectorAll('.hand-cell.selected').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
        
        // 解析手牌
        const value1 = hand.substring(0, 1);
        const value2 = hand.substring(1, 2);
        const suited = hand.endsWith('s');
        
        // 更新选择器
        document.getElementById('card1Value').value = value1;
        document.getElementById('card2Value').value = value2;
        
        if (suited) {
            document.getElementById('card1Suit').value = 's';
            document.getElementById('card2Suit').value = 's';
        } else {
            document.getElementById('card1Suit').value = 's';
            document.getElementById('card2Suit').value = 'h';
        }
        
        // 更新范围网格选中状态
        this.updateRangeGridSelection();
    }

    updateHandGridSelection() {
        const hand = this.getCurrentHand();
        if (!hand) return;
        
        // 移除所有选中状态
        document.querySelectorAll('.hand-cell.selected').forEach(c => c.classList.remove('selected'));
        
        // 找到对应的手牌单元格并选中
        const cells = document.querySelectorAll('.hand-cell');
        cells.forEach(cell => {
            if (cell.dataset.hand === hand) {
                cell.classList.add('selected');
            }
        });
    }

    generateRangeGrid() {
        const values = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const grid = document.getElementById('rangeGrid');
        grid.innerHTML = '';
        
        for (let i = 0; i < values.length; i++) {
            for (let j = 0; j < values.length; j++) {
                const cell = document.createElement('div');
                cell.className = 'range-cell';
                
                if (i === j) {
                    cell.textContent = values[i] + values[j];
                    cell.dataset.hand = values[i] + values[j];
                    cell.dataset.type = 'pair';
                } else if (i < j) {
                    cell.textContent = values[i] + values[j] + 's';
                    cell.dataset.hand = values[i] + values[j] + 's';
                    cell.dataset.type = 'suited';
                } else {
                    cell.textContent = values[j] + values[i] + 'o';
                    cell.dataset.hand = values[j] + values[i] + 'o';
                    cell.dataset.type = 'offsuit';
                }
                
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.dataset.action = 'fold';
                
                // 添加tooltip
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = cell.dataset.hand;
                cell.appendChild(tooltip);
                
                grid.appendChild(cell);
            }
        }
        
        this.updateRangeGrid();
    }

    updateRangeGrid() {
        const position = document.getElementById('yourPosition').value;
        const tableSize = parseInt(document.getElementById('tableSize').value);
        const cells = document.querySelectorAll('.range-cell');
        
        // 重置所有单元格
        cells.forEach(cell => {
            cell.className = 'range-cell';
            cell.dataset.action = 'fold';
        });
        
        // 获取开池范围
        const tableType = tableSize <= 6 ? '6max' : '9max';
        const normalizedPos = this.normalizePosition(position, tableSize);
        
        const rangeData = GTO_STRATEGY.openRanges[tableType];
        if (rangeData && rangeData[normalizedPos]) {
            const raiseRange = rangeData[normalizedPos].raise || [];
            
            cells.forEach(cell => {
                if (raiseRange.includes(cell.dataset.hand)) {
                    cell.classList.add('open-raise');
                    cell.dataset.action = 'raise';
                }
            });
        }
        
        // 更新当前手牌的选中状态
        this.updateRangeGridSelection();
    }

    updateRangeGridSelection() {
        const hand = this.getCurrentHand();
        if (!hand) return;
        
        const cells = document.querySelectorAll('.range-cell');
        cells.forEach(cell => {
            cell.classList.remove('selected');
            if (cell.dataset.hand === hand) {
                cell.classList.add('selected');
            }
        });
    }

    normalizePosition(position, tableSize) {
        if (tableSize == 2) {
            return position === 'BTN' ? 'BTN' : 'BB';
        }
        
        if (tableSize <= 6) {
            const mapping = {
                'UTG': 'UTG',
                'MP': 'MP',
                'CO': 'CO',
                'BTN': 'BTN',
                'SB': 'SB',
                'BB': 'BB'
            };
            return mapping[position] || position;
        }
        
        const mapping = {
            'UTG': 'UTG',
            'UTG+1': 'UTG+1',
            'UTG+2': 'UTG+2',
            'LJ': 'LJ',
            'MP': 'MP',
            'HJ': 'HJ',
            'CO': 'CO',
            'BTN': 'BTN',
            'SB': 'SB',
            'BB': 'BB'
        };
        return mapping[position] || position;
    }

    getCurrentHand() {
        const card1Value = document.getElementById('card1Value').value;
        const card2Value = document.getElementById('card2Value').value;
        const card1Suit = document.getElementById('card1Suit').value;
        const card2Suit = document.getElementById('card2Suit').value;
        
        return formatHand(card1Value, card2Value, card1Suit, card2Suit);
    }

    addAction() {
        const position = document.getElementById('actionPosition').value;
        const type = document.getElementById('actionType').value;
        const bbAmount = parseInt(document.getElementById('actionBB').value) || 0;
        
        this.previousActions.push({
            position,
            type,
            bbAmount,
            timestamp: Date.now()
        });
        
        this.renderPreviousActions();
    }

    renderPreviousActions() {
        const container = document.getElementById('previousActions');
        
        if (this.previousActions.length === 0) {
            container.innerHTML = '<div class="no-actions">暂无前位玩家行动</div>';
            return;
        }
        
        container.innerHTML = this.previousActions.map((action, index) => `
            <div class="action-item">
                <span>${action.position} - ${action.type === 'fold' ? '弃牌' : 
                    action.type === 'call' ? '跟注' : 
                    action.type === 'raise' ? `加注 (${action.bbAmount}BB)` :
                    action.type === '3bet' ? '3-bet' : '4-bet'}</span>
                <button class="remove-btn" onclick="gtoGame.removeAction(${index})">删除</button>
            </div>
        `).join('');
    }

    removeAction(index) {
        this.previousActions.splice(index, 1);
        this.renderPreviousActions();
    }

    clearActions() {
        this.previousActions = [];
        this.renderPreviousActions();
    }

    analyze() {
        const hand = this.getCurrentHand();
        if (!hand) {
            this.showError('请选择完整的手牌');
            return;
        }
        
        const position = document.getElementById('yourPosition').value;
        const tableSize = parseInt(document.getElementById('tableSize').value);
        const yourBB = parseInt(document.getElementById('yourBB').value) || 100;
        
        try {
            const result = analyzeStrategy(hand, position, tableSize, yourBB, this.previousActions);
            this.renderResult(hand, result);
            
            // 显示高级分析
            if (window.uiEnhancements) {
                window.uiEnhancements.showAdvancedAnalysis();
            }
        } catch (error) {
            this.showError('分析出错：' + error.message);
        }
    }

    renderResult(hand, result) {
        const container = document.getElementById('resultContent');
        
        const actionColors = {
            'raise': '#28a745',
            'three-bet': '#ffc107',
            'four-bet': '#fd7e14',
            'call': '#007bff',
            'fold': '#dc3545',
            'shove': '#e83e8c',
            'squeeze': '#20c997'
        };
        
        const actionNames = {
            'raise': '加注',
            'three-bet': '3-bet',
            'four-bet': '4-bet',
            'call': '跟注',
            'fold': '弃牌',
            'shove': '全押',
            'squeeze': '挤压'
        };
        
        const mainActionColor = actionColors[result.action] || '#28a745';
        const mainActionName = actionNames[result.action] || result.action;
        const yourBB = parseInt(document.getElementById('yourBB').value) || 100;
        const stackDepthLevel = this.getStackDepthLevel(yourBB);
        const stackDepthData = GTO_STRATEGY.stackDepthFactors[stackDepthLevel];
        
        // 创建权益计
        const equity = result.equity || 50;
        const equityBarWidth = Math.min(100, Math.max(0, equity));
        
        container.innerHTML = `
            <div class="recommendation">
                <h3>当前手牌：${hand}</h3>
                <div class="main-action ${result.action}" style="color: ${mainActionColor}">
                    ${mainActionName}
                </div>
                ${result.raiseSize ? `<div class="sub-action">建议加注大小：${result.raiseSize}</div>` : ''}
                
                <!-- 权益计 -->
                <div class="equity-meter">
                    <div class="equity-label">
                        <span>手牌权益分析</span>
                        <span>${equity}%</span>
                    </div>
                    <div class="equity-bar">
                        <div class="equity-value">${equity}%</div>
                        <div style="width: ${equityBarWidth}%; height: 100%; background: linear-gradient(90deg, #dc3545 0%, #ffc107 50%, #28a745 100%);"></div>
                    </div>
                </div>
                
                <!-- 筹码深度信息 -->
                <div class="stack-depth-info">
                    <p><strong>筹码深度分析：</strong> ${yourBB}BB (${stackDepthLevel})</p>
                    <p>开池范围调整系数：${stackDepthData.openAdjustment.toFixed(2)}x</p>
                    <p>3-bet范围调整系数：${stackDepthData.threeBetAdjustment.toFixed(2)}x</p>
                    <p>跟注范围调整系数：${stackDepthData.callAdjustment.toFixed(2)}x</p>
                </div>
                
                <div class="strategy-details">
                    <h4>📊 策略分析</h4>
                    <p><strong>原因：</strong>${result.reason}</p>
                    <p><strong>位置：</strong>${document.getElementById('yourPosition').value}</p>
                    <p><strong>桌型：</strong>${document.getElementById('tableSize').value}人桌</p>
                    <p><strong>筹码深度：</strong>${yourBB}BB</p>
                    <p><strong>手牌权益：</strong>${equity}%</p>
                    ${result.note ? `<p><strong>策略说明：</strong>${result.note}</p>` : ''}
                </div>
                
                ${result.note ? `<div class="note-box">${result.note}</div>` : ''}
            </div>
            
            <div class="additional-info">
                <h4>💡 GTO原理与提示</h4>
                ${this.getGTOTips(result.action)}
                <p><strong>高级技巧：</strong>${this.getAdvancedTip(result.action, yourBB)}</p>
            </div>
        `;
    }
    
    getStackDepthLevel(yourBB) {
        for (const [level, data] of Object.entries(GTO_STRATEGY.stackDepthFactors)) {
            const [min, max] = data.range;
            if (yourBB >= min && yourBB < max) {
                return level;
            }
        }
        return 'standard';
    }
    
    getAdvancedTip(action, yourBB) {
        const tips = {
            'raise': {
                'ultra-short': '超短筹码时，开池范围要收紧，优先玩强牌',
                'short': '短筹码时，开池后做好全押准备',
                'standard': '标准筹码，保持平衡的范围，注意位置优势',
                'deep': '深筹码时可以放宽范围，但要考虑翻后技术',
                'ultra-deep': '超深筹码，可以玩更多投机手牌，但要注意隐含赔率',
                'mega-deep': '极深筹码，范围可以很宽，但需要强大的翻后技术'
            },
            'three-bet': {
                'ultra-short': '超短筹码时，3-bet通常等于全押',
                'short': '短筹码时，3-bet主要为了价值',
                'standard': '标准筹码，保持平衡的3-bet范围',
                'deep': '深筹码时，可以增加3-bet诈唬',
                'ultra-deep': '超深筹码，3-bet范围可以更宽，但要考虑后续行动',
                'mega-deep': '极深筹码，要小心被4-bet后陷入困境'
            },
            'four-bet': {
                'ultra-short': '超短筹码时，4-bet几乎总是全押',
                'short': '短筹码时，4-bet范围要很紧',
                'standard': '标准筹码，4-bet主要用于价值',
                'deep': '深筹码时，可以混合一些诈唬',
                'ultra-deep': '超深筹码，4-bet要谨慎，避免套牢',
                'mega-deep': '极深筹码，要考虑5-bet的可能性'
            },
            'call': {
                'ultra-short': '超短筹码时，跟注很危险，容易套牢',
                'short': '短筹码时，跟注范围要很紧',
                'standard': '标准筹码，跟注要考虑隐含赔率',
                'deep': '深筹码时，可以跟注更多投机牌',
                'ultra-deep': '超深筹码，跟注范围可以很宽',
                'mega-deep': '极深筹码，跟注时要考虑牌面结构'
            },
            'fold': {
                'ultra-short': '超短筹码时，弃牌是保存筹码的关键',
                'short': '短筹码时，等待好牌机会',
                'standard': '标准筹码，坚持范围，保持纪律',
                'deep': '深筹码时，不要因为投注大而弃掉好牌',
                'ultra-deep': '超深筹码，要小心诈唬，但也要弃掉边缘牌',
                'mega-deep': '极深筹码，弃牌决策影响巨大'
            },
            'shove': {
                'ultra-short': '超短筹码时，全押是最佳策略',
                'short': '短筹码时，全押范围要平衡',
                'standard': '标准筹码，全押通常不是最佳选择',
                'deep': '深筹码时，全押很少见',
                'ultra-deep': '超深筹码时，几乎不会全押',
                'mega-deep': '极深筹码时，全押几乎不可能'
            }
        };
        
        const level = this.getStackDepthLevel(yourBB);
        const actionTips = tips[action];
        
        if (actionTips && actionTips[level]) {
            return actionTips[level];
        }
        
        return '根据筹码深度和位置调整策略，保持平衡的范围。';
    }

    getGTOTips(action) {
        const tips = {
            'raise': `
                <p>• 开池是获取底池权益和位置优势的重要手段</p>
                <p>• 在前期位置范围要紧，后期位置可以宽松一些</p>
                <p>• 筹码深度越深，可以玩得更松一些</p>
            `,
            'three-bet': `
                <p>• 3-bet 主要是为了价值，同时也有平衡的作用</p>
                <p>• 对手位置越靠后，你的3-bet范围可以越宽</p>
                <p>• 注意不要过度3-bet，否则会被对手反制</p>
            `,
            'four-bet': `
                <p>• 4-bet 通常是用于价值，对付子</p>
                <p>• 偶尔混合一些诈唬牌来平衡范围</p>
                <p>• 注意筹码深度，避免4-bet后套牢</p>
            `,
            'call': `
                <p>• 跟注是为了获取更好的隐含赔率</p>
                <p>• 注意对手的范围和可玩性</p>
                <p>• 位置不佳时尽量选择跟注而不是加注</p>
            `,
            'fold': `
                <p>• 弃牌是GTO中最常见的决策</p>
                <p>• 不要因为"错过"而跟弱牌开池</p>
                <p>• 坚持你的范围，保持纪律性</p>
            `,
            'shove': `
                <p>• 短筹码时全押是最简单有效的策略</p>
                <p>• 通常20BB以下应该考虑全押</p>
                <p>• 全押可以简化决策，避免犯错</p>
            `
        };
        
        return tips[action] || '';
    }

    showError(message) {
        const container = document.getElementById('resultContent');
        container.innerHTML = `
            <div class="recommendation" style="border-color: #dc3545; background: rgba(220, 53, 69, 0.1);">
                <h3 style="color: #dc3545;">错误</h3>
                <p>${message}</p>
            </div>
        `;
    }
}

// 初始化游戏
let gtoGame;
document.addEventListener('DOMContentLoaded', () => {
    gtoGame = new GTOGame();
});
