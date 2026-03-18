// UI增强功能 - 筹码深度可视化、混合策略建议等

class UIEnhancements {
    constructor() {
        this.initStackDepthVisualization();
        this.initGameTypeHandling();
        this.initAdvancedAnalysis();
    }

    // 筹码深度可视化
    initStackDepthVisualization() {
        const bbSlider = document.getElementById('bbSlider');
        const yourBB = document.getElementById('yourBB');
        const bbRangeInfo = document.getElementById('bbRangeInfo');

        if (bbSlider) {
            bbSlider.addEventListener('input', (e) => {
                const bb = parseInt(e.target.value);
                yourBB.value = bb;
                this.updateBBRangeInfo(bb);
            });
        }

        if (yourBB) {
            yourBB.addEventListener('input', (e) => {
                const bb = parseInt(e.target.value) || 0;
                if (bbSlider) bbSlider.value = Math.min(bb, 1000);
                this.updateBBRangeInfo(bb);
            });
        }
    }

    updateBBRangeInfo(bb) {
        const bbRangeInfo = document.getElementById('bbRangeInfo');
        let depthInfo = '';
        let depthClass = '';

        if (bb < 20) {
            depthInfo = '超短筹码 (0-20BB) - 建议全押或紧打';
            depthClass = 'ultra-short';
        } else if (bb < 40) {
            depthInfo = '短筹码 (20-40BB) - 简化策略，少看翻牌';
            depthClass = 'short';
        } else if (bb < 80) {
            depthInfo = '标准筹码 (40-80BB) - 平衡GTO策略';
            depthClass = 'standard';
        } else if (bb < 150) {
            depthInfo = '深筹码 (80-150BB) - 增加翻后可玩性';
            depthClass = 'deep';
        } else if (bb < 300) {
            depthInfo = '超深筹码 (150-300BB) - 高级策略空间';
            depthClass = 'ultra-deep';
        } else {
            depthInfo = '巨额筹码 (300BB+) - 极深策略';
            depthClass = 'mega-deep';
        }

        if (bbRangeInfo) {
            bbRangeInfo.textContent = depthInfo;
            bbRangeInfo.className = depthClass;
        }
    }

    // 游戏类型处理
    initGameTypeHandling() {
        const gameType = document.getElementById('gameType');
        const icmSection = document.getElementById('icmSection');

        if (gameType && icmSection) {
            gameType.addEventListener('change', (e) => {
                const type = e.target.value;
                if (type === 'mtt' || type === 'sng') {
                    icmSection.style.display = 'block';
                } else {
                    icmSection.style.display = 'none';
                }
            });
        }
    }

    // 高级分析
    initAdvancedAnalysis() {
        // 在analyzeStrategy后显示高级分析
        const originalAnalyze = window.gtoGame?.analyze;
        if (originalAnalyze) {
            window.gtoGame.analyze = (...args) => {
                originalAnalyze.apply(window.gtoGame, args);
                this.showAdvancedAnalysis();
            };
        }
    }

    showAdvancedAnalysis() {
        const hand = window.gtoGame?.getCurrentHand();
        const position = document.getElementById('yourPosition').value;
        const tableSize = parseInt(document.getElementById('tableSize').value);
        const yourBB = parseInt(document.getElementById('yourBB').value) || 100;

        if (!hand) return;

        // 显示各类分析
        this.showEquityAnalysis(hand, position, tableSize, yourBB);
        this.showPlayabilityAnalysis(hand, position, yourBB);
        this.showImpliedOddsAnalysis(hand, position, yourBB);
        this.showPositionAnalysis(hand, position, tableSize, yourBB);
        this.showMixedStrategyAnalysis(hand, position, tableSize, yourBB);
    }

    showEquityAnalysis(hand, position, tableSize, yourBB) {
        const equity = calculateHandEquity(hand, position);
        const equityAnalysis = document.getElementById('equityAnalysis');

        if (equityAnalysis) {
            const equityPercent = Math.min(equity, 95);
            const equityColor = equityPercent >= 80 ? '#28a745' : 
                             equityPercent >= 60 ? '#ffc107' : 
                             equityPercent >= 40 ? '#007bff' : '#dc3545';

            equityAnalysis.innerHTML = `
                <div class="equity-bar-container">
                    <div class="equity-bar" style="width: ${equityPercent}%; background: ${equityColor};"></div>
                    <span class="equity-label">${equityPercent}% 相对强度</span>
                </div>
                <p class="equity-description">${this.getEquityDescription(equityPercent, hand)}</p>
            `;
        }
    }

    getEquityDescription(equity, hand) {
        if (equity >= 85) {
            return `${hand} 是超强牌，应该积极构建大底池`;
        } else if (equity >= 70) {
            return `${hand} 是强牌，可以考虑价值下注`;
        } else if (equity >= 55) {
            return `${hand} 是中等偏强牌，需要谨慎处理`;
        } else if (equity >= 45) {
            return `${hand} 是中等牌，依赖于位置和翻牌后发展`;
        } else if (equity >= 35) {
            return `${hand} 是投机牌，适合便宜看翻牌`;
        } else {
            return `${hand} 是弱牌，通常应该弃牌`;
        }
    }

    showPlayabilityAnalysis(hand, position, yourBB) {
        const playability = this.calculatePlayability(hand);
        const playabilityAnalysis = document.getElementById('playabilityAnalysis');

        if (playabilityAnalysis) {
            const playabilityPercent = Math.round(playability * 100);
            const playabilityColor = playability >= 0.7 ? '#28a745' : 
                                  playability >= 0.5 ? '#ffc107' : '#dc3545';

            playabilityAnalysis.innerHTML = `
                <div class="playability-bar-container">
                    <div class="playability-bar" style="width: ${playabilityPercent}%; background: ${playabilityColor};"></div>
                    <span class="playability-label">${playabilityPercent}% 可玩性</span>
                </div>
                <p class="playability-description">${this.getPlayabilityDescription(playability, hand, yourBB)}</p>
            `;
        }
    }

    calculatePlayability(hand) {
        // 根据手牌类型计算可玩性
        const isPair = hand[0] === hand[1];
        const isSuited = hand.endsWith('s');
        const hasA = hand.includes('A');
        const hasK = hand.includes('K');
        const hasQ = hand.includes('Q');
        const hasJ = hand.includes('J');
        const highCards = (hand.includes('A') ? 1 : 0) + 
                        (hand.includes('K') ? 1 : 0) + 
                        (hand.includes('Q') ? 1 : 0) + 
                        (hand.includes('J') ? 1 : 0);

        let playability = 0.5; // 基础分

        // 对子加成
        if (isPair) {
            playability += 0.3;
        }

        // 同花加成
        if (isSuited) {
            playability += 0.15;
        }

        // 高牌加成
        if (hasA) playability += 0.2;
        if (hasK) playability += 0.1;
        if (hasQ || hasJ) playability += 0.05;

        // 连牌加成
        const connected = this.isConnect(hand);
        if (connected) playability += 0.1;

        return Math.min(playability, 1.0);
    }

    isConnect(hand) {
        const values = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const v1 = values.indexOf(hand[0]);
        const v2 = values.indexOf(hand[1]);
        return Math.abs(v1 - v2) <= 2;
    }

    getPlayabilityDescription(playability, hand, yourBB) {
        if (playability >= 0.8) {
            return `${hand} 有极高的翻牌后可玩性，深筹码时价值巨大`;
        } else if (playability >= 0.6) {
            return `${hand} 有良好的可玩性，适合翻牌后决策`;
        } else if (playability >= 0.4) {
            return `${hand} 可玩性一般，需要依赖翻牌面`;
        } else {
            return `${hand} 翻牌后可玩性较低，建议控制底池`;
        }
    }

    showImpliedOddsAnalysis(hand, position, yourBB) {
        const impliedOdds = this.calculateImpliedOdds(hand, position, yourBB);
        const impliedOddsAnalysis = document.getElementById('impliedOddsAnalysis');

        if (impliedOddsAnalysis) {
            const impliedOddsPercent = Math.round(impliedOdds * 100);
            const impliedOddsColor = impliedOdds >= 0.7 ? '#28a745' : 
                                  impliedOdds >= 0.5 ? '#ffc107' : '#dc3545';

            impliedOddsAnalysis.innerHTML = `
                <div class="implied-odds-bar-container">
                    <div class="implied-odds-bar" style="width: ${impliedOddsPercent}%; background: ${impliedOddsColor};"></div>
                    <span class="implied-odds-label">${impliedOddsPercent}% 隐含赔率</span>
                </div>
                <p class="implied-odds-description">${this.getImpliedOddsDescription(impliedOdds, hand, yourBB)}</p>
            `;
        }
    }

    calculateImpliedOdds(hand, position, yourBB) {
        const isPair = hand[0] === hand[1];
        const isSuited = hand.endsWith('s');
        const hasA = hand.includes('A');
        const hasK = hand.includes('K');
        const isLatePosition = position === 'CO' || position === 'BTN' || position === 'SB';

        let impliedOdds = 0.3;

        // 对子和潜在三张的隐含赔率高
        if (isPair) impliedOdds += 0.4;

        // 同花连牌隐含赔率高
        if (isSuited && this.isConnect(hand)) impliedOdds += 0.3;

        // 高牌隐含赔率中等
        if (hasA) impliedOdds += 0.15;
        if (hasK) impliedOdds += 0.1;

        // 位置优势增加隐含赔率
        if (isLatePosition) impliedOdds += 0.1;

        // 深筹码增加隐含赔率
        if (yourBB > 100) impliedOdds += 0.1;

        return Math.min(impliedOdds, 1.0);
    }

    getImpliedOddsDescription(impliedOdds, hand, yourBB) {
        if (impliedOdds >= 0.7) {
            return `${hand} 有很高的隐含赔率，击中坚果时可以赢得大底池`;
        } else if (impliedOdds >= 0.5) {
            return `${hand} 有良好的隐含赔率，适合深筹码游戏`;
        } else if (impliedOdds >= 0.4) {
            return `${hand} 隐含赔率一般，需要谨慎计算`;
        } else {
            return `${hand} 隐含赔率较低，更多依赖于牌力本身`;
        }
    }

    showPositionAnalysis(hand, position, tableSize, yourBB) {
        const positionAnalysis = document.getElementById('positionAnalysis');
        
        if (positionAnalysis) {
            const positionRank = this.getPositionRank(position, tableSize);
            const positionColor = positionRank <= 2 ? '#28a745' : 
                               positionRank <= 4 ? '#ffc107' : '#dc3545';

            positionAnalysis.innerHTML = `
                <div class="position-rank" style="color: ${positionColor};">
                    位置优势: ${positionRank}/10
                </div>
                <p class="position-description">${this.getPositionDescription(hand, position, tableSize, yourBB)}</p>
            `;
        }
    }

    getPositionRank(position, tableSize) {
        const positions = {
            '9max': { 'BB': 10, 'SB': 9, 'BTN': 8, 'CO': 7, 'HJ': 6, 'MP': 5, 'LJ': 4, 'UTG+2': 3, 'UTG+1': 2, 'UTG': 1 },
            '6max': { 'BB': 6, 'SB': 5, 'BTN': 4, 'CO': 3, 'MP': 2, 'UTG': 1 },
            'heads-up': { 'BB': 2, 'BTN': 1 }
        };

        const tableType = tableSize == 2 ? 'heads-up' : (tableSize <= 6 ? '6max' : '9max');
        return positions[tableType][position] || 5;
    }

    getPositionDescription(hand, position, tableSize, yourBB) {
        const isEarly = ['UTG', 'UTG+1', 'UTG+2', 'LJ'].includes(position);
        const isMiddle = ['MP', 'HJ'].includes(position);
        const isLate = ['CO', 'BTN', 'SB'].includes(position);
        const isBlind = ['SB', 'BB'].includes(position);

        const tableType = tableSize <= 6 ? '6人桌' : '9人桌';

        if (isEarly) {
            return `前位是最紧的位置，需要强大的牌力。${tableType}中${position}应该玩更紧的范围。`;
        } else if (isMiddle) {
            return `中位位置适中，可以稍微放宽范围，但仍需谨慎。`;
        } else if (isLate && position !== 'SB') {
            return `后期位置有巨大优势，可以玩更宽的范围，利用信息优势。`;
        } else if (isBlind) {
            if (position === 'SB') {
                return `小盲位置特殊，已投入筹码，但翻牌后无位置优势。`;
            } else {
                return `大盲位置已投入1BB，有最好的底池赔率，应该利用这一点。`;
            }
        }
        return '';
    }

    showMixedStrategyAnalysis(hand, position, tableSize, yourBB) {
        const mixedStrategy = this.calculateMixedStrategy(hand, position, tableSize, yourBB);
        const mixedStrategyAnalysis = document.getElementById('mixedStrategyAnalysis');

        if (mixedStrategyAnalysis) {
            mixedStrategyAnalysis.innerHTML = `
                <div class="mixed-strategy-container">
                    ${mixedStrategy.map(item => `
                        <div class="mixed-strategy-item">
                            <div class="strategy-action" style="color: ${item.color};">
                                ${item.action}
                            </div>
                            <div class="strategy-percent">${item.percent}%</div>
                        </div>
                    `).join('')}
                </div>
                <p class="mixed-strategy-description">${this.getMixedStrategyDescription(mixedStrategy, hand, yourBB)}</p>
            `;
        }
    }

    calculateMixedStrategy(hand, position, tableSize, yourBB) {
        const equity = calculateHandEquity(hand, position);
        const playability = this.calculatePlayability(hand);
        
        // 模拟混合策略
        let raisePercent = 0;
        let callPercent = 0;
        let foldPercent = 0;

        if (equity >= 85) {
            raisePercent = 95;
            callPercent = 5;
        } else if (equity >= 70) {
            raisePercent = 80;
            callPercent = 15;
            foldPercent = 5;
        } else if (equity >= 55) {
            raisePercent = 60;
            callPercent = 30;
            foldPercent = 10;
        } else if (equity >= 45) {
            raisePercent = 30;
            callPercent = 40;
            foldPercent = 30;
        } else if (equity >= 35) {
            raisePercent = 15;
            callPercent = 25;
            foldPercent = 60;
        } else {
            raisePercent = 5;
            callPercent = 10;
            foldPercent = 85;
        }

        // 深筹码调整
        if (yourBB > 100 && playability > 0.6) {
            callPercent += 10;
            raisePercent -= 10;
        }

        // 确保百分比总和为100
        const total = raisePercent + callPercent + foldPercent;
        raisePercent = Math.round(raisePercent / total * 100);
        callPercent = Math.round(callPercent / total * 100);
        foldPercent = 100 - raisePercent - callPercent;

        return [
            { action: 'Raise', percent: raisePercent, color: '#28a745' },
            { action: 'Call', percent: callPercent, color: '#007bff' },
            { action: 'Fold', percent: foldPercent, color: '#dc3545' }
        ];
    }

    getMixedStrategyDescription(mixedStrategy, hand, yourBB) {
        const dominant = mixedStrategy.reduce((a, b) => a.percent > b.percent ? a : b);
        
        if (dominant.percent >= 80) {
            return `${hand} 应该主要${dominant.action === 'Raise' ? '加注' : dominant.action === 'Call' ? '跟注' : '弃牌'} (${dominant.percent}%)，这是一个明确的决策`;
        } else if (dominant.percent >= 60) {
            return `${hand} 倾向于${dominant.action === 'Raise' ? '加注' : dominant.action === 'Call' ? '跟注' : '弃牌'} (${dominant.percent}%)，但根据具体情况可以考虑其他选项`;
        } else {
            return `${hand} 是边缘情况，需要根据对手、位置和筹码情况灵活调整策略`;
        }
    }
}

// 初始化UI增强
document.addEventListener('DOMContentLoaded', () => {
    window.uiEnhancements = new UIEnhancements();
});
